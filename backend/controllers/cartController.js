// backend/controllers/cartController.js
const { Cart, Item } = require('../models'); // 🎯 Imports models from index.js to use the active associations

// 1. ADD AN ITEM TO THE SHOPPING CART
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.body;

    if (!itemId) {
      return res.status(400).json({ success: false, message: "itemId parameter is missing." });
    }

    // Check if user already added this item to prevent duplicate rows
    const existingItem = await Cart.findOne({ where: { userId, itemId } });
    if (existingItem) {
      return res.status(400).json({ success: false, message: "Item is already in your cart." });
    }

    const newCartItem = await Cart.create({ userId, itemId });
    return res.status(201).json({ success: true, data: newCartItem });
  } catch (error) {
    console.error(" Error in addToCart:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error adding to cart." });
  }
};

// 2. FETCH ALL CART ITEMS FOR WORKSPACE HYDRATION (WITH RELATIONAL SQL JOIN)
exports.getMyCart = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log(` Fetching active cart matrix entries for user signature: ${userId}`);

    // Eager loading: Pulls cart records and stitches the item metadata onto them natively
    const myCartItems = await Cart.findAll({
      where: { userId },
      include: [
        {
          model: Item,
          as: 'item', //  Matches the 'as: item' alias defined in backend/models/index.js exactly!
          attributes: ['id', 'name', 'resalePrice', 'images'] // Product properties required by your frontend view cards
        }
      ]
    });

    // Logging data footprint to backend terminal to verify database output integrity
    console.log(` Database joined tables and extracted ${myCartItems.length} cart entries successfully.`);

    // Explicitly return a raw JSON payload array ensuring your frontend Workspace can loop over it directly
    return res.status(200).json(myCartItems);
  } catch (error) {
    console.error(" Error in getMyCart pipeline:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error fetching cart records." });
  }
};

// 3. REMOVE AN ITEM FROM THE CART
exports.deleteCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const cartRecordId = req.params.id; // Reads the ID directly from the URL path parameter

    const cartItem = await Cart.findOne({ where: { id: cartRecordId, userId } });

    if (!cartItem) {
      return res.status(404).json({ success: false, message: "Cart registry record entry not found." });
    }

    await cartItem.destroy(); // Deletes the row relationship from PostgreSQL
    return res.status(200).json({ success: true, message: "Item successfully dropped from cart context matrix." });
  } catch (error) {
    console.error(" Error in deleteCartItem:", error.message);
    return res.status(500).json({ success: false, message: "Internal server error removing cart row." });
  }
};