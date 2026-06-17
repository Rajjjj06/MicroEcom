import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import gatewayRoutes from "./routes/gatewayRoutes.js";

dotenv.config();

const app = express();

app.use(cors());

app.use(helmet());

app.use(cookieParser());

app.use("/api", gatewayRoutes);

app.listen(process.env.PORT, () => {
  console.log(`API Gateway running on ${process.env.PORT}`);
});
