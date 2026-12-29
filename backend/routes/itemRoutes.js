const express = require('express');
const router = express.Router();
const { Op, literal, fn, col } = require('sequelize'); 
const { Item, User, Message } = require('../models'); 
const { protect } = require('../middleware/auth'); 
const upload = require('../config/cloudinary');
const { notifyPriceDrop, notifyNewDeal } = require('../utils/priceAlerts');
const { CATEGORIES, detectCategory, isCategory } = require('../utils/categorize');


//  GET aggregated marketplace telemetry statistics (Dashboard Integration)

router.get('/market-stats', async (req, res) => {
  try {
    // Run direct count aggregations on your PostgreSQL database
    const activeListingsCount = await Item.count({ where: { inStock: true } }); // sold / out-of-stock items are not "active"
    const verifiedTradersCount = await User.count({ 
  where: { 
    accountType: ['casual', 'pro'] // Matches users where accountType is 'pro' OR 'casual'
  } 
});
    

    // Fallback baseline values for metrics not strictly mapped to table rows yet
    const totalVolume = await Item.sum('resalePrice') || 0; 
    const aggregateGMV = parseFloat(totalVolume);
    
    // SUCCESS RATE (real): of the listings buyers have messaged about, the share that ended in a sale
    // (marked sold by the seller). null until there is at least one inquiry, so the page never shows a made-up number.
    const inquired = await Message.findAll({
      attributes: ['itemId'], where: { itemId: { [Op.ne]: null } }, group: ['itemId'], raw: true
    });
    const inquiredIds = inquired.map((r) => r.itemId);
    const inquiriesCount = inquiredIds.length;
    const dealsClosedCount = inquiriesCount
      ? await Item.count({ where: { id: { [Op.in]: inquiredIds }, inStock: false } })
      : 0;
    const operationalSuccessRate = inquiriesCount
      ? Math.round((dealsClosedCount / inquiriesCount) * 1000) / 10
      : null;

    return res.status(200).json({
      success: true,
      data: {
        activeListings: activeListingsCount,
        verifiedTraders: verifiedTradersCount,
        gmv: aggregateGMV,
        successRate: operationalSuccessRate,
        dealsClosed: dealsClosedCount,
        inquiries: inquiriesCount
      }
    });
  } catch (error) {
    console.error(' Error in GET /market-stats route line:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error processing marketplace data metrics.'
    });
  }
});

//  GET all featured Pro suppliers sorted algorithmically by calculated rating

//  Category helpers (public). These sit above '/:id' so the words below are not mistaken for an item id.
//  GET /api/items/detect-category?name=Dining table  ->  { category: 'Furniture', categories: [...] }
router.get('/detect-category', (req, res) => {
  const name = String(req.query.name || '').slice(0, 200);
  const description = String(req.query.description || '').slice(0, 500);
  return res.json({ category: name.trim() ? detectCategory(name, description) : null, categories: CATEGORIES });
});

//  GET /api/items/categories  ->  [{ name: 'Furniture', count: 12 }, ...]  (items still in stock, empty categories left out)
router.get('/categories', async (req, res) => {
  try {
    const rows = await Item.findAll({ where: { inStock: true }, attributes: ['category', [fn('COUNT', col('id')), 'count']], group: ['category'], raw: true });
    const counts = {};
    rows.forEach((r) => { const k = r.category || 'Other'; counts[k] = (counts[k] || 0) + Number(r.count); });
    return res.json(CATEGORIES.filter((c) => counts[c]).map((name) => ({ name, count: counts[name] })));
  } catch (error) {
    console.error(' GET /api/items/categories ERROR:', error.message);
    return res.status(500).json({ message: 'Could not load categories.' });
  }
});

router.get('/featured-suppliers', async (req, res) => {
  try {
    //  REFACTORED ENGINE: Uses raw database context to count items and weigh variables cleanly
    const [featuredSuppliers] = await Item.sequelize.query(`
      SELECT 
        u.id,
        u.username,
        COALESCE(u.location, 'Nairobi, KE') AS "location",
        COALESCE(u."responseRate", 100) AS "responseRate",
        COALESCE(u."avgRating", 0.0) AS "avgRating",
        COUNT(i.id) AS "totalListings",
        (COUNT(i.id) * 0.4) + (COALESCE(u."responseRate", 0) * 0.6) AS "computedRating"
      FROM "Users" AS u
      LEFT JOIN "Items" AS i ON i."userId" = u.id
      WHERE LOWER(u."accountType") = 'pro'
      GROUP BY u.id
      ORDER BY "computedRating" DESC
      LIMIT 3;
    `);

    // Format fields seamlessly to align with what the React frontend expects
    const formattedSuppliers = featuredSuppliers.map(supplier => ({
      id: supplier.id,
      username: supplier.username,
      role: 'Pro',
      location: supplier.location,
      totalListings: parseInt(supplier.totalListings, 10) || 0,
      responseRate: parseFloat(supplier.responseRate) || 100,
      computedRating: parseFloat(parseFloat(supplier.avgRating || 0).toFixed(1)) 
    }));

    return res.status(200).json(formattedSuppliers);
  } catch (error) {
    console.error(" GET /api/items/featured-suppliers CRITICAL DATABASE FAILURE:", error.message);
    return res.status(500).json({ 
      message: 'Server error encountered during algorithmic supplier indexing.' 
    });
  }
});


//  Create a new marketplace item with images (PROTECTED + ROLE LIMITS)
// 💡 CRITICAL: upload.array('images', 5) parses the form-data text fields so req.body is no longer undefined!
router.post('/', protect, upload.array('images', 5), async (req, res) => {
  try {
    // 1. Recover the fully-populated User instance directly from the protect middleware
    const user = req.user; 
    
    if (!user) {
      return res.status(401).json({ message: 'User authentication context missing.' });
    }

    // Safely extract the primitive ID property from the user context object
    const targetUserId = typeof user === 'object' ? (user.id || user._id) : user;

    if (!targetUserId) {
      return res.status(400).json({ message: 'Invalid identity block: User ID could not be parsed.' });
    }

    // Count how many items this specific user already has in the database
    // Only items still in stock count toward the limit (sold items free up a slot)
    const itemCount = await Item.count({ where: { userId: targetUserId, inStock: true } });

    // Business Logic: Define limits based on accountType
    const limits = {
      casual: 5,
      pro: 30
    };

    const userAccountType = user.accountType || 'casual';
    const userLimit = limits[userAccountType] || 5;

    if (itemCount >= userLimit) {
      //  OPTIMIZED: Added error code hook so the frontend can trigger the upgrade module UI state instantly
      return res.status(403).json({ 
        error: "LIMIT_REACHED",
        message: `Upload limit reached for your ${userAccountType} account.`,
        currentCount: itemCount,
        limit: userLimit,
        suggestion: userAccountType === 'casual' ? "Upgrade to Pro to list up to 30 items!" : "Please remove old items to add new ones."
      });
    }

    // 2. Extraction and Sanitization
    const { name, originalPrice, resalePrice, ageInMonths, condition, description, latitude, longitude, category } = req.body;
    
    if (!name || !resalePrice) {
      return res.status(400).json({ message: 'Validation failed: Please provide at least an item name and resale price.' });
    }

    const parsedResalePrice = parseFloat(resalePrice);
    const parsedOriginalPrice = originalPrice ? parseFloat(originalPrice) : null;
    const parsedAge = ageInMonths ? parseInt(ageInMonths, 10) : null;
    const parsedLatitude = latitude ? parseFloat(latitude) : null;
    const parsedLongitude = longitude ? parseFloat(longitude) : null;

    if (isNaN(parsedResalePrice)) {
      return res.status(400).json({ message: 'Validation failed: Resale price must be a valid number.' });
    }

    // 3. Map Cloudinary File Paths (populated via req.files from your upload middleware)
    const imageUrls = req.files ? req.files.map(file => file.path) : [];

    // 4. Save to PostgreSQL
    const newItem = await Item.create({
      name: name.trim(),
      originalPrice: parsedOriginalPrice,
      resalePrice: parsedResalePrice,
      ageInMonths: parsedAge,
      condition: condition ? condition.trim() : null,
      description: description ? description.trim() : null,
      images: imageUrls,
      userId: targetUserId,  
      latitude: parsedLatitude,
      longitude: parsedLongitude,
      // The seller's own choice if they picked one, otherwise worked out from the name ("table" -> Furniture)
      category: isCategory(category) ? category : detectCategory(name, description)
    });
    
    console.log(` [${userAccountType.toUpperCase()}] Item "${name}" created.`);

    // Tell buyers who asked for deal alerts (runs in the background, never blocks the seller)
    notifyNewDeal(newItem);

    //  DYNAMIC WS COUPLING: Safely pull io out of req.app
    try {
      const updatedTotalCount = await Item.count({ where: { inStock: true } });
      const io = req.app.get('io'); //  Grabs the instance without requiring files
      
      if (io) {
        io.emit('metrics_broadcast', { activeListings: updatedTotalCount });
      }
    } catch (wsError) {
      console.error(" Failed to broadcast metrics after item creation:", wsError.message);
    }

    return res.status(201).json(newItem);
  } catch (error) {
    //  REINFORCED ERROR TRACKING DIALECT
    console.error("\n======  POST /api/items CRITICAL DATABASE BREAKDOWN  ======");
    console.error("Message:", error.message);
    
    if (error.parent) {
      console.error("Postgres Error Code:", error.parent.code);
      console.error("Postgres Deep Message:", error.parent.message);
      console.error("Postgres Structural Hint:", error.parent.hint || "No database hints provided.");
      console.error("Exact Failing Generated SQL Query:", error.parent.sql);
    }
    
    if (error.errors) {
      error.errors.forEach((err, i) => {
        console.error(`Sequelize Validation Error [${i}]: ${err.message} on field: ${err.path}`);
      });
    }
    console.error("==================================================================\n");
    
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        message: 'Database validation error.', 
        details: error.errors.map(e => e.message) 
      });
    }

    return res.status(500).json({ 
      message: 'Internal server error while creating item.',
      error: error.message,
      dbDetail: error.parent ? error.parent.message : null
    });
  }
});


//  GET all marketplace items with Search, Multi-Filter, and Geospatial Sync
router.get('/', async (req, res) => {
  try {
    const { search, minPrice, maxPrice, maxAge, condition, lat, lng, maxDistance } = req.query;

    let whereConditions = {};

    // Out-of-stock (sold) items stay hidden from the marketplace unless asked for
    if (req.query.includeSold !== 'true') {
      whereConditions.inStock = true;
    }

    // 1. Text Query Search (Checks listing name case-insensitively)
    if (search) {
      whereConditions.name = { [Op.iLike]: `%${search}%` };
    }

    // 2. Resale Price Range Filter Bounds
    if (minPrice || maxPrice) {
      whereConditions.resalePrice = {};
      if (minPrice) whereConditions.resalePrice[Op.gte] = parseFloat(minPrice);
      if (maxPrice) whereConditions.resalePrice[Op.lte] = parseFloat(maxPrice);
    }

    // 3. Maximum Lifespan Filter
    if (maxAge) {
      whereConditions.ageInMonths = { [Op.lte]: parseInt(maxAge, 10) };
    }

    // 3b. Category filter, e.g. ?category=Furniture or ?category=Furniture,Electronics
    if (req.query.category) {
      const wanted = String(req.query.category).split(',').map((c) => c.trim()).filter(isCategory);
      if (wanted.length) whereConditions.category = { [Op.in]: wanted };
    }

    // 4. Multi-Condition Category Selection
    if (condition) {
      const conditionsArray = condition.split(',');
      whereConditions.condition = { [Op.in]: conditionsArray };
    }

    let orderClause = [['createdAt', 'DESC']];
    
    // Explicit selection structure to safely handle the raw distance injection alongside standard fields
    let selectAttributes = ['id', 'name', 'originalPrice', 'resalePrice', 'ageInMonths', 'condition', 'description', 'images', 'userId', 'latitude', 'longitude', 'createdAt', 'inStock', 'soldAt', 'category'];

    // 5. Geospatial Haversine Evaluation Engine
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);

      if (!isNaN(userLat) && !isNaN(userLng)) {
        // Precise raw mathematical spherical computing sequence yielding kilometer metric units
        const haversineFormulaSql = `(
          6371 * acos(
            cos(radians(${userLat})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${userLng})) + 
            sin(radians(${userLat})) * sin(radians(latitude))
          )
        )`;

        // Push distance calculation into attribute matrix safely
        selectAttributes.push([literal(haversineFormulaSql), 'distance']);

        // Truncate query results if buyers pass a specific neighborhood distance filter (e.g., 2km away)
        if (maxDistance) {
          const parsedDistance = parseFloat(maxDistance);
          if (!isNaN(parsedDistance)) {
            whereConditions[Op.and] = literal(`${haversineFormulaSql} <= ${parsedDistance}`);
          }
        }

        // Override default chronological display patterns to prioritize nearest products
        orderClause = [[literal('distance'), 'ASC']];
      }
    }

    // Dispatch the composite query through the Sequelize model pipeline
    const items = await Item.findAll({
      where: whereConditions,
      attributes: selectAttributes,
      include: [{ 
        model: User, 
        attributes: ['username', 'email', 'accountType']
      }],
      order: orderClause
    });

    // Make response fields compatible with React Component tracking fields
    const formattedItems = items.map(item => {
      const plainItem = item.get({ plain: true });
      return {
        ...plainItem,
        name: plainItem.name 
      };
    });

    return res.status(200).json(formattedItems);
  } catch (error) {
    console.error(" GET /api/items FILTER ENGINE CRITICAL FAILURE:", error.message);
    return res.status(500).json({ 
      message: 'Server error occurred while executing marketplace query sorting matrix.',
      error: error.message 
    });
  }
});


//  GET personal dashboard items created by logged-in user context
//  FIXED ORDER: Placed ABOVE /:id so it isn't parsed as an item primary key identifier!
router.get('/user/me', protect, async (req, res) => {
  try {
    const targetUserId = req.user?.id || req.user;

    if (!targetUserId) {
      return res.status(401).json({ message: 'Identity missing: Invalid authentication token block.' });
    }

    const items = await Item.findAll({
      where: { userId: targetUserId },
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json(items);
  } catch (error) {
    console.error(" GET /api/items/user/me CRITICAL SERVER FAILURE:", error.message);
    return res.status(500).json({ message: 'Server error pulling your personal database item matrix.' });
  }
});

//  GET a single item by its database ID
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id, {
      include: [{ 
        model: User, 
        attributes: ['username', 'email', 'accountType'] 
      }]
    });
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found in Proxitrade.' });
    }

    const plainItem = item.get({ plain: true });
    
    return res.status(200).json({
      ...plainItem,
      name: plainItem.name
    });
  } catch (error) {
    console.error(` GET /api/items/${req.params.id} ERROR:`, error.message);
    return res.status(500).json({ message: 'Server error: Check if the item ID format is valid.' });
  }
});

//  Update an existing item details (PROTECTED + OWNER ONLY)
router.put('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });

    // Standardized extraction with explicit String casting verification
    const targetUserId = req.user?.id || req.user;
    if (String(item.userId) !== String(targetUserId)) {
      return res.status(403).json({ message: 'Access denied: User not authorized to update this item.' });
    }

    // Only these fields may be edited here (stops owners changing userId, soldAt, etc.)
    const editable = ['name', 'originalPrice', 'resalePrice', 'ageInMonths', 'condition', 'description', 'images', 'latitude', 'longitude', 'category'];
    const changes = {};
    editable.forEach((key) => { if (req.body[key] !== undefined) changes[key] = req.body[key]; });

    // Category: keep the seller's pick if it is valid; if they renamed the item without picking one, work it out again
    if (changes.category !== undefined && !isCategory(changes.category)) delete changes.category;
    if (changes.category === undefined && changes.name !== undefined && String(changes.name).trim() !== item.name) {
      changes.category = detectCategory(changes.name, changes.description ?? item.description);
    }

    const oldPrice = Number(item.resalePrice);

    // Remember the price before a cut (for the Home "Price drops" section); a later rise clears it
    if (changes.resalePrice !== undefined && Number(changes.resalePrice) !== oldPrice) {
      if (Number(changes.resalePrice) < oldPrice) { changes.previousPrice = oldPrice; changes.priceDroppedAt = new Date(); }
      else { changes.previousPrice = null; changes.priceDroppedAt = null; }
    }
    const updatedItem = await item.update(changes);

    // Price went down: alert watchers and cart holders, and anyone whose "deal" line it just crossed
    if (Number(updatedItem.resalePrice) < oldPrice) {
      notifyPriceDrop(updatedItem, oldPrice, updatedItem.resalePrice);
      notifyNewDeal(updatedItem, oldPrice);
    }
    return res.status(200).json(updatedItem);
  } catch (error) {
    console.error(` PUT /api/items/${req.params.id} ERROR:`, error.stack || error.message);
    return res.status(400).json({ message: 'Error updating item values.' });
  }
});

//  Mark an item OUT OF STOCK (deal closed) or put it back in stock (PROTECTED + OWNER ONLY)
//  Body: { inStock: false, buyerId?: <uuid of the buyer> }
//  PUT is used (not PATCH) because the server CORS settings only allow GET/POST/PUT/DELETE.
router.put('/:id/stock', protect, async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });

    const targetUserId = req.user?.id || req.user;
    if (String(item.userId) !== String(targetUserId)) {
      return res.status(403).json({ message: 'Access denied: only the seller can change stock status.' });
    }

    const inStock = req.body.inStock === true || req.body.inStock === 'true';
    let buyerId = null;

    if (!inStock && req.body.buyerId) {
      if (String(req.body.buyerId) === String(targetUserId)) {
        return res.status(400).json({ message: 'You cannot be the buyer of your own item.' });
      }
      const buyer = await User.findByPk(req.body.buyerId, { attributes: ['id'] });
      if (!buyer) return res.status(400).json({ message: 'That buyer does not exist.' });
      buyerId = buyer.id;
    }

    // restocking a pro/casual user's item must respect their listing limit
    if (inStock && !item.inStock) {
      const limits = { casual: 5, pro: 30 };
      const limit = limits[req.user.accountType || 'casual'] || 5;
      const active = await Item.count({ where: { userId: targetUserId, inStock: true } });
      if (active >= limit) {
        return res.status(403).json({
          error: 'LIMIT_REACHED',
          message: `You already have ${limit} items in stock on your ${req.user.accountType || 'casual'} account.`
        });
      }
    }

    await item.update({
      inStock,
      soldAt: inStock ? null : new Date(),
      buyerId: inStock ? null : buyerId
    });

    try {
      const io = req.app.get('io');
      if (io) io.emit('metrics_broadcast', { activeListings: await Item.count({ where: { inStock: true } }) });
    } catch (wsError) {
      console.error(' Failed to broadcast metrics after stock change:', wsError.message);
    }

    return res.status(200).json(item);
  } catch (error) {
    console.error(` PUT /api/items/${req.params.id}/stock ERROR:`, error.stack || error.message);
    return res.status(500).json({ message: 'Server error while changing stock status.' });
  }
});

//  Remove an item listing (PROTECTED + OWNER ONLY)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });

    // Standardized extraction with explicit String casting verification
    const targetUserId = req.user?.id || req.user;
    if (String(item.userId) !== String(targetUserId)) {
      return res.status(403).json({ message: 'Access denied: User not authorized to delete this item.' });
    }

    await item.destroy();

    //  LIVE METRICS SYNC: Safely pull io out of req.app to broadcast live reduction drop
    try {
      const updatedTotalCount = await Item.count({ where: { inStock: true } });
      const io = req.app.get('io'); 
      if (io) {
        io.emit('metrics_broadcast', { activeListings: updatedTotalCount });
      }
    } catch (wsError) {
      console.error(" Failed to broadcast metrics after item deletion:", wsError.message);
    }

    return res.status(200).json({ message: 'Item listing deleted successfully from Proxitrade.' });
  } catch (error) {
    console.error(` DELETE /api/items/${req.params.id} ERROR:`, error.stack || error.message);
    return res.status(500).json({ message: 'Server error encountered during deletion.' });
  }
});

module.exports = router;