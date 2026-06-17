import Order from "../models/Order.js";
import { asyncHandler } from "../middleware/handler.js";
import axios from "axios";

export const createOrder = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const cartRes = await axios.get("http://localhost:5002/api/carts/", {
    headers: { "x-user-id": userId },
  });

  const cart = cartRes.data;
  if (!cart || cart.products.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  const products = await Promise.all(
    cart.products.map(async (item) => {
      const id = item.productId.toString(); // ← convert ObjectId to string
      console.log(
        "Fetching product:",
        `http://localhost:5001/api/products/${id}`,
      );

      const productRes = await axios.get(
        `http://localhost:5001/api/products/${id}`,
      );

      return {
        productId: id,
        quantity: item.quantity,
        productName: productRes.data.name,
        price: item.priceAtAddTime,
      };
    }),
  );

  const totalPrice = products.reduce((acc, p) => acc + p.price * p.quantity, 0);

  const order = new Order({
    userId,
    products,
    totalPrice,
    address: req.body.address,
  });

  await order.save();
  console.log("Order saved, clearing cart...");

  try {
    await axios.post(
      "http://localhost:5002/api/carts/clear",
      {},
      { headers: { "x-user-id": userId } },
    );
    console.log("Cart cleared");
  } catch (err) {
    console.log("Clear cart error:", err.response?.status, err.response?.data);
  }

  res.status(201).json(order);
});

export const getUserOrders = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const orders = await Order.find({ userId });
  res.status(200).json(orders);
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const userRole = req.headers["x-user-role"];
  if (userRole !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }
  const orders = await Order.find();
  res.status(200).json(orders);
});
