import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
} from "../controller/ProductController.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/", upload.array("images", 5), createProduct);
router.get("/", getProducts);
router.get("/:id", getProductById);

export default router;
