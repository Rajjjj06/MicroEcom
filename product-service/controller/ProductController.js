import uploadToCloudinary from "../utils/cloudinaryUpload.js";
import Product from "../models/Products.js";
import redisClient from "../config/redis.js";

export const createProduct = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const role = req.headers["x-user-role"];
    if (role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { name, description, price, stock } = req.body;
    if (!name || !description || !price || !stock) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const images = req.files;
    if (!images || images.length === 0) {
      return res.status(400).json({ message: "Image files are required" });
    }
    let imageUrl = [];
    for (const file of images) {
      const result = await uploadToCloudinary(file.buffer);
      imageUrl.push(result.secure_url);
    }
    const newProduct = new Product({
      name,
      description,
      price,
      stock,
      image: imageUrl,
    });
    await newProduct.save();
    const keys = await redisClient.keys("products_page_*");
    if (keys.length > 0) await redisClient.del(keys);
    res.status(201).json(newProduct);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProducts = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1;
    const limit = Number.parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const totalProducts = await Product.countDocuments();
    const totalPages = Math.ceil(totalProducts / limit);
    const cached = await redisClient.get(
      `products_page_${page}_limit_${limit}`,
    );
    if (cached) {
      console.log("Serving from cache");
      return res.status(200).json(JSON.parse(cached));
    }
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    await redisClient.setEx(
      `products_page_${page}_limit_${limit}`,
      3600,
      JSON.stringify({ products, totalPages, currentPage: page }),
    );
    res.status(200).json({ products, totalPages, currentPage: page });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const cached = await redisClient.get(`product_${id}`);
    if (cached) {
      console.log("Serving product from cache");
      return res.status(200).json(JSON.parse(cached));
    }
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    await redisClient.setEx(`product_${id}`, 3600, JSON.stringify(product));
    res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Server error" });
  }
};
