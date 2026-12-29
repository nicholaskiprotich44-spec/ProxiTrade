// backend/utils/priceAlerts.js
// Creates alerts when a price falls or a very cheap listing is posted. Never throws:
// a problem here must never stop a seller from saving or posting an item.
const { Op } = require('sequelize');
const { User, Cart, PriceWatch, PriceAlert, AlertSetting } = require('../models');

const pct = (from, to) => (from > 0 ? Math.round(((from - to) / from) * 1000) / 10 : 0);

// Seller lowered the price of an item. Alerts everyone watching it or holding it in their cart.
async function notifyPriceDrop(item, oldPrice, newPrice) {
  try {
    oldPrice = Number(oldPrice); newPrice = Number(newPrice);
    if (!(newPrice < oldPrice) || item.inStock === false) return 0;
    const dropPercent = pct(oldPrice, newPrice);
    const discountPercent = pct(Number(item.originalPrice), newPrice);

    const ids = new Set();
    (await PriceWatch.findAll({ where: { itemId: item.id }, attributes: ['userId'] })).forEach((w) => ids.add(String(w.userId)));
    try {
      (await Cart.findAll({ where: { itemId: item.id }, attributes: ['userId'] })).forEach((c) => ids.add(String(c.userId)));
    } catch (e) { /* cart table not available: watchers only */ }
    ids.delete(String(item.userId)); // never alert the seller
    if (!ids.size) return 0;

    const settings = await AlertSetting.findAll({ where: { userId: { [Op.in]: [...ids] } } });
    const minBy = {};
    settings.forEach((s) => { minBy[String(s.userId)] = s.minDropPercent; });

    const rows = [...ids]
      .filter((uid) => dropPercent >= (minBy[uid] ?? 5))
      .map((uid) => ({ userId: uid, itemId: item.id, type: 'price_drop', oldPrice, newPrice, dropPercent, discountPercent }));
    if (rows.length) await PriceAlert.bulkCreate(rows);
    return rows.length;
  } catch (err) {
    console.error('notifyPriceDrop failed:', err.message);
    return 0;
  }
}

// A listing priced far below its original price (new, or just cut that far). Only people who opted in
// to deal alerts (and whose "deal" percentage is met) are told.
async function notifyNewDeal(item, previousPrice) {
  try {
    const discountPercent = pct(Number(item.originalPrice), Number(item.resalePrice));
    if (discountPercent <= 0 || item.inStock === false) return 0;
    // When an existing item is cut, only tell people for whom it has just crossed their "deal" line
    const before = previousPrice != null ? pct(Number(item.originalPrice), Number(previousPrice)) : -1;
    const settings = await AlertSetting.findAll({
      where: { dealAlerts: true, dealPercent: { [Op.lte]: discountPercent, [Op.gt]: before }, userId: { [Op.ne]: item.userId } }
    });
    const rows = settings.map((s) => ({
      userId: s.userId, itemId: item.id, type: 'deal', oldPrice: null,
      newPrice: Number(item.resalePrice), dropPercent: null, discountPercent
    }));
    if (rows.length) await PriceAlert.bulkCreate(rows);
    return rows.length;
  } catch (err) {
    console.error('notifyNewDeal failed:', err.message);
    return 0;
  }
}

module.exports = { notifyPriceDrop, notifyNewDeal, pct };
