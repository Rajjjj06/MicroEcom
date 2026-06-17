import express from "express";
import {
  createOrder,
  getUserOrders,
  getAllOrders,
} from "../controller/OrderController.js";

const router = express.Router();

router.post("/", createOrder);
router.get("/user", getUserOrders);
router.get("/", getAllOrders);

export default router;
