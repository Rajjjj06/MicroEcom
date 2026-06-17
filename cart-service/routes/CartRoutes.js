import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
  decreaseQuantity,
  updateQuantity,
  clearCart,
} from "../controller/CartController.js";

const router = express.Router();

router.post("/add", addToCart);
router.get("/", getCart);
router.post("/remove", removeFromCart);
router.post("/decrease", decreaseQuantity);
router.post("/update", updateQuantity);
router.post("/clear", clearCart);

export default router;
