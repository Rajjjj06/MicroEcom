import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import dotenv from "dotenv";
import { authMiddleware, isAdmin } from "../middlewares/auth.js";

dotenv.config();

const router = express.Router();

console.log("Auth service URL:", process.env.AUTH_SERVICE);
console.log("CART_SERVICE:", process.env.CART_SERVICE);

const publicHandlers = {
  proxyReq: (proxyReq, req) => {
    if (req.headers.cookie) {
      proxyReq.setHeader("cookie", req.headers.cookie);
    }
  },
  proxyRes: (proxyRes, req, res) => {
    if (proxyRes.headers["set-cookie"]) {
      res.setHeader("set-cookie", proxyRes.headers["set-cookie"]);
    }
  },
  error: (err, req, res) => {
    res.status(500).json({ message: "Proxy error" });
  },
};

const protectedHandlers = {
  proxyReq: (proxyReq, req) => {
    if (req.headers.cookie) {
      proxyReq.setHeader("cookie", req.headers.cookie);
    }
    if (req.user) {
      proxyReq.setHeader("x-user-id", req.user.id);
      proxyReq.setHeader("x-user-role", req.user.role);
    }
  },
  proxyRes: (proxyRes, req, res) => {
    if (proxyRes.headers["set-cookie"]) {
      res.setHeader("set-cookie", proxyRes.headers["set-cookie"]);
    }
  },
  error: (err, req, res) => {
    res.status(500).json({ message: "Proxy error" });
  },
};

// ─── Auth routes ───────────────────────────────────────────
router.use(
  "/auth/profile",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/users/profile",
    on: protectedHandlers,
  }),
);

router.use(
  "/auth/logout",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/users/logout",
    on: protectedHandlers,
  }),
);

router.use(
  "/auth",
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/users${path}`,
    on: publicHandlers,
  }),
);

// ─── Product routes ────────────────────────────────────────
router.use(
  "/products/create",
  authMiddleware,
  isAdmin,
  createProxyMiddleware({
    target: process.env.PRODUCT_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/products",
    on: protectedHandlers,
  }),
);

router.use(
  "/products",
  createProxyMiddleware({
    target: process.env.PRODUCT_SERVICE,
    changeOrigin: true,
    pathRewrite: { "^/products": "/api/products" }, // ✅ keeps suffix: /products/123 → /api/products/123
    on: publicHandlers,
  }),
);

// ─── Cart routes ───────────────────────────────────────────
router.use(
  "/add-to-cart",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CART_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/carts/add", // ✅ added missing ^
    on: protectedHandlers,
  }),
);

router.use(
  "/remove-from-cart",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CART_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/carts/remove",
    on: protectedHandlers,
  }),
);

router.use(
  "/decrease-quantity",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CART_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/carts/decrease",
    on: protectedHandlers,
  }),
);

router.use(
  "/clear-cart",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CART_SERVICE,
    changeOrigin: true,
    pathRewrite: { "^/clear-cart": "/api/carts/clear" },
    on: protectedHandlers,
  }),
);

router.use(
  "/update-quantity",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CART_SERVICE,
    changeOrigin: true,
    pathRewrite: { "^/update-quantity": "/api/carts/update" },
    on: protectedHandlers,
  }),
);

router.use(
  "/get-cart",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CART_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/carts/",
    on: protectedHandlers,
  }),
);

router.use(
  "/orders",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.ORDER_SERVICE,
    changeOrigin: true,
    pathRewrite: () => "/api/orders",
    on: protectedHandlers,
  }),
);

router.use(
  "/admin-orders",
  authMiddleware,
  isAdmin,
  createProxyMiddleware({
    target: process.env.ORDER_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/orders/${path}`,
    on: protectedHandlers,
  }),
);

export default router;
