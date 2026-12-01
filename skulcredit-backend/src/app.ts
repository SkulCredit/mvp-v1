import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import logger from "./config/logger";
import swaggerSpec from "./config/swagger";
import { register, requestMetricsMiddleware } from "./config/metrics";
import requestTracker from "./middlewares/requestTracker";
import { auditMiddleware } from "./middlewares/auditMiddleware";
import routes from "./routes/index";
import errorHandler from "./middlewares/errorHandler";
import env from "./config/env";
import { connectDB } from "./config/db";

const app = express();

app.set("trust proxy", 1);

app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use(helmet());

const allowedOrigins =
  env.socketio.corsOrigin === "*"
    ? true
    : env.socketio.corsOrigin.split(",").map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
    credentials: true,
  }),
);

app.use(cookieParser());

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    skip: () => env.nodeEnv === "development",
    message:
      "Too many requests from this IP, please try again after 15 minutes",
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(requestTracker);
app.use(auditMiddleware);
app.use(requestMetricsMiddleware);

app.get("/", (_req, res) => {
  res.status(200).json({ status: "healthy", service: "skulcredit-backend-api" });
});

app.get("/metrics", async (req, res) => {
  try {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end((err as Error).message);
  }
});

const swaggerUiOptions = {
  customSiteTitle: "SkulCredit API Docs",
  customCss: ".swagger-ui .topbar { background-color: #7A0E42; }",
  swaggerOptions: { persistAuthorization: true },
};

app.use(
  "/api/v1/docs",
  swaggerUi.serveFiles(swaggerSpec, swaggerUiOptions),
  swaggerUi.setup(swaggerSpec, swaggerUiOptions),
);

app.get("/api/v1/docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

app.use("/api/v1", routes);

const uploadsStaticDir = process.env.VERCEL
  ? path.resolve("/tmp", env.uploads.dir)
  : path.resolve(process.cwd(), env.uploads.dir);

// Serve uploaded files from the local uploads directory
app.use(
  "/uploads",
  express.static(uploadsStaticDir, {
    dotfiles: "deny",
    index: false,
  }),
);

app.use(errorHandler);

export default app;
