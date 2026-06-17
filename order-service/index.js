import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import orderRoutes from "./routes/OrderRoutes.js";

dotenv.config();

connectDB();

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log("Order service hit:", req.method, req.path);
  console.log("x-user-id:", req.headers["x-user-id"]);
  console.log("body:", req.body);
  next();
});

app.use("/api/orders", orderRoutes);

app.use(errorHandler);
const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Order service is running on port ${PORT}`);
});
