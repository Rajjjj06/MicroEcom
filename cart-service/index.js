import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import cartRoutes from "./routes/CartRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use((req, res, next) => {
  console.log("Incoming:", req.method, req.path);
  next();
});
app.use(express.json());
app.use("/api/carts", cartRoutes);

app.use(errorHandler);

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Cart service is running on port ${PORT}`);
});
