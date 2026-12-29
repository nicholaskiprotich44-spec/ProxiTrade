// middleware/limitMiddleware.js
const { Item } = require('../models');

const checkUploadLimit = async (req, res, next) => {
  try {
    // req.user.id must be provided by your authentication middleware
    const userId = req.user.id;
    const accountType = req.user.accountType;

    // Count how many items this specific user has uploaded
    const itemCount = await Item.count({ where: { userId } });

    // Define the business rules
    const limits = {
      casual: 5,
      pro: 30
    };

    const userLimit = limits[accountType] || 5;

    if (itemCount >= userLimit) {
      return res.status(403).json({
        message: `Limit reached! ${accountType} sellers are restricted to ${userLimit} items.`,
        currentCount: itemCount,
        limit: userLimit
      });
    }

    next(); // Proceed to the controller if under the limit
  } catch (error) {
    res.status(500).json({ error: "Internal server error during limit check" });
  }
};

module.exports = { checkUploadLimit };