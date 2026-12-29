// backend/routes/alertRoutes.js
// Price drop alerts (the "Price drop alerts" link in the footer).
//   GET    /api/alerts                 my alerts, newest first      (?page&limit&unread=true)
//   GET    /api/alerts/unread-count    number of unseen alerts
//   POST   /api/alerts/read            mark alerts seen             body { ids?: [] }  (no ids = all)
//   DELETE /api/alerts/:id             remove one alert
//   GET    /api/alerts/recent-drops    newest price cuts for the Home page (public)
//   GET    /api/alerts/trending        what buyers are watching / asking about this week (public)
//   GET    /api/alerts/deals           in-stock listings at least X% below original price (?min=40&page&limit)
//   GET    /api/alerts/settings        my preferences
//   PUT    /api/alerts/settings        { minDropPercent, dealPercent, dealAlerts }
//   GET    /api/alerts/watch           items I watch (with current price)
//   GET    /api/alerts/watch/ids       just the ids (cheap, for the watch buttons)
//   POST   /api/alerts/watch/:itemId   start watching an item
//   DELETE /api/alerts/watch/:itemId   stop watching
const express = require('express');
const router = express.Router();
const { Op, literal } = require('sequelize');
const { Item, PriceWatch, PriceAlert, AlertSetting, User, Message } = require('../models');
const { protect } = require('../middleware/auth');
const { pct } = require('../utils/priceAlerts');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ITEM_ATTRS = ['id', 'name', 'images', 'condition', 'originalPrice', 'resalePrice', 'inStock', 'userId'];
const uid = (req) => String(req.user?.id || req.user);
const clampInt = (v, lo, hi, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

const getSettings = async (userId) => {
  const [row] = await AlertSetting.findOrCreate({ where: { userId }, defaults: { userId } });
  return row;
};

// ---- settings ----
router.get('/settings', protect, async (req, res) => {
  try {
    const s = await getSettings(uid(req));
    res.json({ minDropPercent: s.minDropPercent, dealPercent: s.dealPercent, dealAlerts: s.dealAlerts });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load your alert settings.' }); }
});

router.put('/settings', protect, async (req, res) => {
  try {
    const s = await getSettings(uid(req));
    const changes = {};
    if (req.body.minDropPercent !== undefined) changes.minDropPercent = clampInt(req.body.minDropPercent, 1, 90, s.minDropPercent);
    if (req.body.dealPercent !== undefined) changes.dealPercent = clampInt(req.body.dealPercent, 10, 90, s.dealPercent);
    if (req.body.dealAlerts !== undefined) changes.dealAlerts = req.body.dealAlerts === true || req.body.dealAlerts === 'true';
    await s.update(changes);
    res.json({ minDropPercent: s.minDropPercent, dealPercent: s.dealPercent, dealAlerts: s.dealAlerts, message: 'Alert settings saved.' });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not save your alert settings.' }); }
});

// ---- watchlist ----
router.get('/watch/ids', protect, async (req, res) => {
  try {
    const rows = await PriceWatch.findAll({ where: { userId: uid(req) }, attributes: ['itemId'] });
    res.json({ ids: rows.map((r) => r.itemId) });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load your watchlist.' }); }
});

router.get('/watch', protect, async (req, res) => {
  try {
    const rows = await PriceWatch.findAll({
      where: { userId: uid(req) },
      include: [{ model: Item, as: 'item', attributes: ITEM_ATTRS }],
      order: [['createdAt', 'DESC']]
    });
    res.json({
      watching: rows.filter((r) => r.item).map((r) => ({
        id: r.id, itemId: r.itemId, priceWhenWatched: r.priceWhenWatched, createdAt: r.createdAt,
        item: r.item,
        changePercent: r.priceWhenWatched ? pct(r.priceWhenWatched, r.item.resalePrice) : 0, // positive = cheaper than when watched
        discountPercent: pct(Number(r.item.originalPrice), Number(r.item.resalePrice))
      }))
    });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load your watchlist.' }); }
});

router.post('/watch/:itemId', protect, async (req, res) => {
  try {
    if (!UUID_RE.test(req.params.itemId)) return res.status(404).json({ message: 'Item not found.' });
    const item = await Item.findByPk(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    if (String(item.userId) === uid(req)) return res.status(400).json({ message: 'You cannot watch your own listing.' });
    await PriceWatch.findOrCreate({
      where: { userId: uid(req), itemId: item.id },
      defaults: { userId: uid(req), itemId: item.id, priceWhenWatched: item.resalePrice }
    });
    res.status(201).json({ watching: true, message: `Watching "${item.name}". We will alert you if the price drops.` });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not start watching this item.' }); }
});

router.delete('/watch/:itemId', protect, async (req, res) => {
  try {
    if (!UUID_RE.test(req.params.itemId)) return res.status(404).json({ message: 'Item not found.' });
    await PriceWatch.destroy({ where: { userId: uid(req), itemId: req.params.itemId } });
    res.json({ watching: false, message: 'Stopped watching this item.' });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not stop watching this item.' }); }
});

// ---- recent price cuts, for the Home page (public) ----
router.get('/recent-drops', async (req, res) => {
  try {
    const limit = clampInt(req.query.limit, 1, 12, 5);
    const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const ratio = literal('("Item"."resalePrice" * 1.0 / "Item"."previousPrice")');
    const rows = await Item.findAll({
      where: {
        inStock: true,
        previousPrice: { [Op.gt]: 0 },
        priceDroppedAt: { [Op.gte]: since },
        resalePrice: { [Op.lt]: literal('"Item"."previousPrice"') }
      },
      attributes: [...ITEM_ATTRS, 'previousPrice', 'priceDroppedAt'],
      order: [[ratio, 'ASC'], ['priceDroppedAt', 'DESC']],
      limit
    });

    let mode = 'drops';
    let items = rows.map((i) => {
      const was = Number(i.previousPrice), now = Number(i.resalePrice);
      return {
        ...i.toJSON(), dropPercent: pct(was, now), saveAmount: Math.round(was - now),
        discountPercent: pct(Number(i.originalPrice), now), droppedAt: i.priceDroppedAt
      };
    });

    // Quiet week: show the best deals instead, so the section is never empty
    if (!items.length) {
      mode = 'deals';
      const deals = await Item.findAll({
        where: {
          inStock: true, originalPrice: { [Op.gt]: 0 },
          resalePrice: { [Op.lte]: literal('"Item"."originalPrice" * 0.8') }
        },
        attributes: ITEM_ATTRS,
        order: [[literal('("Item"."resalePrice" * 1.0 / "Item"."originalPrice")'), 'ASC']],
        limit
      });
      items = deals.map((i) => ({
        ...i.toJSON(), previousPrice: Number(i.originalPrice), dropPercent: pct(Number(i.originalPrice), Number(i.resalePrice)),
        saveAmount: Math.round(Number(i.originalPrice) - Number(i.resalePrice)),
        discountPercent: pct(Number(i.originalPrice), Number(i.resalePrice)), droppedAt: null
      }));
    }

    if (items.length) {
      items[0].watchers = await PriceWatch.count({ where: { itemId: items[0].id } });
    }
    const pcts = items.map((i) => i.dropPercent);
    res.json({
      mode, items,
      stats: {
        count: items.length,
        biggest: pcts.length ? Math.max(...pcts) : 0,
        average: pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0
      }
    });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load price drops.' }); }
});

// ---- deals: cheap listings by % below original price ----
router.get('/deals', async (req, res) => {
  try {
    const min = clampInt(req.query.min, 5, 95, 40);
    const page = clampInt(req.query.page, 1, 1000, 1);
    const limit = clampInt(req.query.limit, 1, 48, 12);
    // resale <= original * (1 - min/100)  ->  at least `min`% off
    const where = {
      inStock: true,
      originalPrice: { [Op.gt]: 0 },
      resalePrice: { [Op.lte]: literal(`"Item"."originalPrice" * ${(100 - min) / 100}`) }
    };
    const { rows, count } = await Item.findAndCountAll({
      where,
      attributes: [...ITEM_ATTRS, 'description', 'createdAt'],
      order: [[literal('("Item"."resalePrice" * 1.0 / "Item"."originalPrice")'), 'ASC'], ['createdAt', 'DESC']],
      limit, offset: (page - 1) * limit
    });
    res.json({
      min, total: count, page, pages: Math.max(1, Math.ceil(count / limit)),
      items: rows.map((i) => ({ ...i.toJSON(), discountPercent: pct(Number(i.originalPrice), Number(i.resalePrice)) }))
    });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load deals.' }); }
});

// ---- trending this week (the "Trending this week" link in the footer) ----
// score = 3 x new watchers + 2 x buyers who messaged about it, over the last 7 days.
// A quiet week falls back to the newest listings so the page is never empty.
router.get('/trending', async (req, res) => {
  try {
    const limit = clampInt(req.query.limit, 1, 24, 12);
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [watches, msgs] = await Promise.all([
      PriceWatch.findAll({ where: { createdAt: { [Op.gte]: since } }, attributes: ['itemId', 'userId'], raw: true }),
      Message.findAll({ where: { createdAt: { [Op.gte]: since } }, attributes: ['itemId', 'senderId'], raw: true })
    ]);
    const stat = new Map();
    const bump = (id) => { const k = String(id); if (!stat.has(k)) stat.set(k, { watchers: new Set(), askers: new Set() }); return stat.get(k); };
    watches.forEach((w) => bump(w.itemId).watchers.add(String(w.userId)));
    msgs.forEach((m) => { if (m.itemId) bump(m.itemId).askers.add(String(m.senderId)); });

    const ranked = [...stat.entries()]
      .map(([id, s]) => ({ id, watchers: s.watchers.size, inquiries: s.askers.size, score: s.watchers.size * 3 + s.askers.size * 2 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 60);

    const where = { inStock: true };
    let rows = ranked.length
      ? await Item.findAll({ where: { ...where, id: ranked.map((r) => r.id) }, attributes: [...ITEM_ATTRS, 'createdAt'] })
      : [];
    const byId = new Map(rows.map((i) => [String(i.id), i]));
    let items = ranked.filter((r) => byId.has(r.id)).slice(0, limit).map((r) => ({ ...byId.get(r.id).toJSON(), watchers: r.watchers, inquiries: r.inquiries, score: r.score }));

    let mode = 'trending';
    if (items.length < Math.min(limit, 4)) {
      mode = items.length ? 'mixed' : 'new';
      const have = new Set(items.map((i) => String(i.id)));
      const fresh = await Item.findAll({ where, attributes: [...ITEM_ATTRS, 'createdAt'], order: [['createdAt', 'DESC']], limit });
      fresh.filter((i) => !have.has(String(i.id))).slice(0, limit - items.length)
        .forEach((i) => items.push({ ...i.toJSON(), watchers: 0, inquiries: 0, score: 0 }));
    }

    const sellers = await User.findAll({ where: { id: [...new Set(items.map((i) => i.userId))] }, attributes: ['id', 'username', 'location'], raw: true });
    const sMap = new Map(sellers.map((u) => [String(u.id), u]));
    items = items.map((i) => ({
      ...i,
      discountPercent: Number(i.originalPrice) > 0 ? pct(Number(i.originalPrice), Number(i.resalePrice)) : 0,
      seller: sMap.get(String(i.userId)) || null
    }));
    res.json({ mode, since, items });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load trending listings.' }); }
});

// ---- my alerts ----
router.get('/unread-count', protect, async (req, res) => {
  try { res.json({ unread: await PriceAlert.count({ where: { userId: uid(req), seen: false } }) }); }
  catch (e) { console.error(e); res.status(500).json({ message: 'Could not load alerts.' }); }
});

router.get('/', protect, async (req, res) => {
  try {
    const page = clampInt(req.query.page, 1, 1000, 1);
    const limit = clampInt(req.query.limit, 1, 50, 20);
    const where = { userId: uid(req) };
    if (req.query.unread === 'true') where.seen = false;
    const [{ rows, count }, unread] = await Promise.all([
      PriceAlert.findAndCountAll({
        where, order: [['createdAt', 'DESC']], limit, offset: (page - 1) * limit,
        include: [{ model: Item, as: 'item', attributes: ITEM_ATTRS }]
      }),
      PriceAlert.count({ where: { userId: uid(req), seen: false } })
    ]);
    res.json({
      alerts: rows.map((a) => ({ ...a.toJSON(), stillAvailable: !!(a.item && a.item.inStock) })),
      total: count, unread, page, pages: Math.max(1, Math.ceil(count / limit))
    });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not load your alerts.' }); }
});

router.post('/read', protect, async (req, res) => {
  try {
    const where = { userId: uid(req), seen: false };
    if (Array.isArray(req.body.ids) && req.body.ids.length) where.id = { [Op.in]: req.body.ids.filter((i) => UUID_RE.test(i)) };
    const [n] = await PriceAlert.update({ seen: true }, { where });
    res.json({ marked: n });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not update your alerts.' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    if (!UUID_RE.test(req.params.id)) return res.status(404).json({ message: 'Alert not found.' });
    const n = await PriceAlert.destroy({ where: { id: req.params.id, userId: uid(req) } });
    if (!n) return res.status(404).json({ message: 'Alert not found.' });
    res.json({ message: 'Alert removed.' });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Could not remove the alert.' }); }
});

module.exports = router;
