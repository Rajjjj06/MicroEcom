import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import userRoutes from "./routes/UserRoutes.js";
import passport from "./config/passport.js";
import cookieParser from "cookie-parser";
connectDB();

const app = express();
app.use(passport.initialize());

dotenv.config();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  console.log(
    req.method,

    req.originalUrl,
  );

  next();
});

app.use("/api/users", userRoutes);

app.use(errorHandler);

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Auth Service is running on port ${PORT}`);
});
