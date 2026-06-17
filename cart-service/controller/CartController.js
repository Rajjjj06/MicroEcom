import { asyncHandler } from "../middleware/handler.js";
import Cart from "../models/Carts.js";
import redisClient from "../config/redis.js";

export const addToCart = async (req, res) => {
  const userId = req.headers["x-user-id"];
  const { productId, quantity } = req.body;

  const qty = Number(quantity);

  const productRes = await fetch(
    `http://localhost:5001/api/products/${productId}`,
  );

  if (!productRes.ok) {
    return res.status(404).json({ error: "Product not found" });
  }

  const product = await productRes.json();
  const price = product.price;

  let cart = await Cart.findOne({ userId });

  if (!cart) {
    cart = new Cart({ userId, products: [] });
  }

  const existing = cart.products.find(
    (p) => p.productId.toString() === productId,
  );

  if (existing) {
    existing.quantity += qty;
  } else {
    cart.products.push({
      productId,
      quantity: qty,
      priceAtAddTime: price,
    });
  }
  const total = cart.products.reduce(
    (sum, item) => sum + item.quantity * item.priceAtAddTime,
    0,
  );
  cart.totalPrice = total;

  await cart.save();
  await redisClient.del(`cart_${userId}`);

  res.json({ message: "Added to cart" });
};

export const getCart = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(400).json({ error: "User ID is required in headers" });
  }
  const cached = await redisClient.get(`cart_${userId}`);
  if (cached) {
    console.log("Serving cart from cache");
    return res.status(200).json(JSON.parse(cached));
  }
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    return res.status(404).json({ error: "Cart not found" });
  }

  await redisClient.setEx(`cart_${userId}`, 3600, JSON.stringify(cart));
  res.json(cart);
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(400).json({ error: "User ID is required in headers" });
  }
  const { productId } = req.body;
  if (!productId) {
    return res.status(400).json({ error: "Product ID is required" });
  }
  const result = await Cart.updateOne(
    { userId },
    { $pull: { products: { productId, quantity: { $lte: 0 } } } },
  );
  await redisClient.del(`cart_${userId}`);
  res.json({ message: "Product removed from cart", result });
});

export const decreaseQuantity = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(400).json({ error: "User ID is required in headers" });
  }
  const { productId, quantity } = req.body;
  const qty = Number(quantity);
  if (!productId || qty <= 0) {
    return res.status(400).json({ error: "Invalid input" });
  }
  const result = await Cart.updateOne(
    { userId, "products.productId": productId },
    { $inc: { "products.$.quantity": -qty } },
  );
  await redisClient.del(`cart_${userId}`);
  if (result.matchedCount === 0) {
    return res.status(404).json({ error: "Product not found in cart" });
  }
  res.json({ message: "Product quantity decreased", result });
});

export const clearCart = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(400).json({ error: "User ID is required in headers" });
  }
  const result = await Cart.updateOne({ userId }, { $set: { products: [] } });
  await redisClient.del(`cart_${userId}`);
  res.json({ message: "Cart cleared", result });
});

export const updateQuantity = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(400).json({ error: "User ID is required in headers" });
  }
  const { productId, quantity } = req.body;
  const qty = Number(quantity);
  if (!productId || qty <= 0) {
    return res.status(400).json({ error: "Invalid input" });
  }
  const result = await Cart.updateOne(
    { userId, "products.productId": productId },
    { $set: { "products.$.quantity": qty } },
  );
  if (result.matchedCount === 0) {
    return res.status(404).json({ error: "Product not found in cart" });
  }
  await redisClient.del(`cart_${userId}`);
  res.json({ message: "Product quantity updated", result });
});
