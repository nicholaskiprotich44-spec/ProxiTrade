// backend/routes/supplierRoutes.js
// Public supplier profile: stats, listings and buyer reviews.
//   GET    /api/suppliers/:id                 profile + stats (listings, deals, GMV, rating, member since)
//   GET    /api/suppliers/:id/items           that supplier's listings   (?status=all|active|sold&page=1&limit=12)
//   GET    /api/suppliers/:id/reviews         buyer reviews              (?page=1&limit=10)
//   POST   /api/suppliers/:id/reviews         add or edit my review      (login required)
//   DELETE /api/suppliers/:id/reviews/mine    remove my review           (login required)
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { Op, fn, col } = require('sequelize');
const { User, Item, Review, Message } = require('../models');
const { protect } = require('../middleware/auth');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Checks the :id in the URL once, so a bad id gives a clean 404 and not a database error
router.param('id', (req, res, next, id) => {
  if (!UUID_RE.test(id)) return res.status(404).json({ message: 'Supplier not found.' });
  next();
});

// Reads the login token if there is one (never fails): lets the profile say "this is your review"
const optionalAuth = async (req, res, next) => {
  req.user = null;
  try {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer')) {
      const token = header.split(' ')[1].replace(/^["'](.+(?=["']$))["']$/, '$1');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findByPk(decoded.id, { attributes: ['id', 'username', 'accountType'] });
    }
  } catch (e) { /* not logged in: fine */ }
  next();
};

const toInt = (v, fallback, min, max) => {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

// Average rating + number of reviews, worked out from the buyers' reviews
const ratingSummary = async (supplierId) => {
  const agg = await Review.findOne({
    where: { supplierId },
    attributes: [[fn('AVG', col('rating')), 'avg'], [fn('COUNT', col('id')), 'count']],
    raw: true
  });
  const count = parseInt(agg?.count, 10) || 0;
  const avg = count ? parseFloat(agg.avg) : 0;
  return { avgRating: count ? Math.round(avg * 10) / 10 : 0, reviewCount: count };
};

// Response rate + typical reply time, worked out from the chat messages.
// A "conversation" = one buyer writing to the supplier about one item.
const responseStats = async (supplierId) => {
  try {
    const msgs = await Message.findAll({
      where: { [Op.or]: [{ senderId: supplierId }, { receiverId: supplierId }] },
      attributes: ['senderId', 'receiverId', 'itemId', 'createdAt'],
      order: [['createdAt', 'ASC']],
      limit: 5000,
      raw: true
    });
    const threads = new Map();
    for (const m of msgs) {
      const buyer = String(m.senderId) === String(supplierId) ? m.receiverId : m.senderId;
      const key = `${m.itemId}:${buyer}`;
      const t = threads.get(key) || { firstIn: null, firstReply: null };
      const at = new Date(m.createdAt).getTime();
      if (String(m.receiverId) === String(supplierId)) {
        if (t.firstIn === null) t.firstIn = at;
      } else if (t.firstIn !== null && t.firstReply === null) {
        t.firstReply = at;
      }
      threads.set(key, t);
    }
    const inbound = [...threads.values()].filter((t) => t.firstIn !== null);
    if (!inbound.length) return { responseRate: null, medianReplyMinutes: null, conversations: 0 };
    const replied = inbound.filter((t) => t.firstReply !== null);
    const mins = replied.map((t) => Math.max(0, (t.firstReply - t.firstIn) / 60000)).sort((a, b) => a - b);
    const median = mins.length ? mins[Math.floor(mins.length / 2)] : null;
    return {
      responseRate: Math.round((replied.length / inbound.length) * 100),
      medianReplyMinutes: median === null ? null : Math.round(median),
      conversations: inbound.length
    };
  } catch (e) {
    console.error(' responseStats failed:', e.message);
    return { responseRate: null, medianReplyMinutes: null, conversations: 0 };
  }
};

// ---------- GET profile + stats ----------
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const supplier = await User.findByPk(id, {
      attributes: ['id', 'username', 'profileImage', 'accountType', 'location', 'createdAt']
    });
    if (!supplier) return res.status(404).json({ message: 'Supplier not found.' });

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalListings, activeListings, dealsClosed, listingsThisMonth, dealsThisMonth, gmv, rating, breakdownRows, response] =
      await Promise.all([
        Item.count({ where: { userId: id } }),
        Item.count({ where: { userId: id, inStock: true } }),
        Item.count({ where: { userId: id, inStock: false } }),
        Item.count({ where: { userId: id, createdAt: { [Op.gte]: monthStart } } }),
        Item.count({ where: { userId: id, inStock: false, soldAt: { [Op.gte]: monthStart } } }),
        // GMV = total value of the items marked out of stock
        Item.sum('resalePrice', { where: { userId: id, inStock: false } }),
        ratingSummary(id),
        Review.findAll({ where: { supplierId: id }, attributes: ['rating', [fn('COUNT', col('id')), 'n']], group: ['rating'], raw: true }),
        responseStats(id)
      ]);

    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    breakdownRows.forEach((r) => { breakdown[r.rating] = parseInt(r.n, 10) || 0; });

    let myReview = null;
    if (req.user && String(req.user.id) !== String(id)) {
      myReview = await Review.findOne({ where: { supplierId: id, reviewerId: req.user.id } });
    }

    const memberSince = supplier.createdAt;
    return res.status(200).json({
      supplier: {
        id: supplier.id,
        username: supplier.username,
        profileImage: supplier.profileImage,
        accountType: supplier.accountType,
        isPro: String(supplier.accountType).toLowerCase() === 'pro',
        location: supplier.location,
        memberSince,
        daysOnPlatform: Math.max(0, Math.floor((now - new Date(memberSince)) / 86400000))
      },
      stats: {
        totalListings,
        activeListings,
        listingsThisMonth,
        dealsClosed,
        dealsThisMonth,
        totalGmv: parseFloat(gmv) || 0,
        avgRating: rating.avgRating,
        reviewCount: rating.reviewCount,
        ratingBreakdown: breakdown,
        responseRate: response.responseRate,
        medianReplyMinutes: response.medianReplyMinutes
      },
      viewer: {
        isOwner: !!req.user && String(req.user.id) === String(id),
        canReview: !!req.user && String(req.user.id) !== String(id),
        myReview
      }
    });
  } catch (error) {
    console.error(' GET /api/suppliers/:id FAILURE:', error.message);
    return res.status(500).json({ message: 'Server error while loading the supplier profile.' });
  }
});

// ---------- GET the supplier's listings ----------
router.get('/:id/items', async (req, res) => {
  try {
    const id = req.params.id;
    const status = ['active', 'sold'].includes(req.query.status) ? req.query.status : 'all';
    const limit = toInt(req.query.limit, 12, 1, 50);
    const page = toInt(req.query.page, 1, 1, 100000);

    const where = { userId: id };
    if (status === 'active') where.inStock = true;
    if (status === 'sold') where.inStock = false;

    const { rows, count } = await Item.findAndCountAll({
      where,
      attributes: ['id', 'name', 'originalPrice', 'resalePrice', 'ageInMonths', 'condition', 'description',
        'images', 'latitude', 'longitude', 'inStock', 'soldAt', 'createdAt', 'userId'],
      order: [['inStock', 'DESC'], ['createdAt', 'DESC']], // in-stock first, then sold
      limit,
      offset: (page - 1) * limit
    });

    return res.status(200).json({
      items: rows,
      total: count,
      page,
      pages: Math.max(1, Math.ceil(count / limit)),
      status
    });
  } catch (error) {
    console.error(' GET /api/suppliers/:id/items FAILURE:', error.message);
    return res.status(500).json({ message: 'Server error while loading the supplier listings.' });
  }
});

// ---------- GET reviews ----------
router.get('/:id/reviews', async (req, res) => {
  try {
    const id = req.params.id;
    const limit = toInt(req.query.limit, 10, 1, 50);
    const page = toInt(req.query.page, 1, 1, 100000);

    const { rows, count } = await Review.findAndCountAll({
      where: { supplierId: id },
      include: [{ model: User, as: 'reviewer', attributes: ['id', 'username', 'profileImage'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit
    });
    const summary = await ratingSummary(id);

    return res.status(200).json({
      reviews: rows,
      total: count,
      page,
      pages: Math.max(1, Math.ceil(count / limit)),
      ...summary
    });
  } catch (error) {
    console.error(' GET /api/suppliers/:id/reviews FAILURE:', error.message);
    return res.status(500).json({ message: 'Server error while loading reviews.' });
  }
});

// ---------- POST (add or edit) my review ----------
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const id = req.params.id;
    const reviewerId = req.user.id;

    if (String(reviewerId) === String(id)) {
      return res.status(403).json({ message: 'You cannot review yourself.' });
    }
    const supplier = await User.findByPk(id, { attributes: ['id'] });
    if (!supplier) return res.status(404).json({ message: 'Supplier not found.' });

    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Please choose a rating from 1 to 5 stars.' });
    }
    const comment = typeof req.body.comment === 'string' ? req.body.comment.trim().slice(0, 1000) : '';

    // "verified" = the reviewer really dealt with this supplier (recorded purchase, or chat history)
    let verified = (await Item.count({ where: { userId: id, buyerId: reviewerId, inStock: false } })) > 0;
    if (!verified) {
      verified = (await Message.count({
        where: { [Op.or]: [{ senderId: reviewerId, receiverId: id }, { senderId: id, receiverId: reviewerId }] }
      })) > 0;
    }

    let review = await Review.findOne({ where: { supplierId: id, reviewerId } });
    const isNew = !review;
    if (review) await review.update({ rating, comment: comment || null, verified });
    else review = await Review.create({ supplierId: id, reviewerId, rating, comment: comment || null, verified });

    const full = await Review.findByPk(review.id, {
      include: [{ model: User, as: 'reviewer', attributes: ['id', 'username', 'profileImage'] }]
    });
    const summary = await ratingSummary(id);

    return res.status(isNew ? 201 : 200).json({
      message: isNew ? 'Thanks! Your review has been posted.' : 'Your review has been updated.',
      review: full,
      ...summary
    });
  } catch (error) {
    console.error(' POST /api/suppliers/:id/reviews FAILURE:', error.message);
    return res.status(500).json({ message: 'Server error while saving your review.' });
  }
});

// ---------- DELETE my review ----------
router.delete('/:id/reviews/mine', protect, async (req, res) => {
  try {
    const id = req.params.id;
    const removed = await Review.destroy({ where: { supplierId: id, reviewerId: req.user.id } });
    if (!removed) return res.status(404).json({ message: 'You have not reviewed this supplier.' });
    const summary = await ratingSummary(id);
    return res.status(200).json({ message: 'Your review has been removed.', ...summary });
  } catch (error) {
    console.error(' DELETE /api/suppliers/:id/reviews/mine FAILURE:', error.message);
    return res.status(500).json({ message: 'Server error while removing your review.' });
  }
});

module.exports = router;
