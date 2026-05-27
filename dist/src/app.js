import express from "express";
import cors from "cors";
import weatherRouter from "./routes/weather.js";
import recordsRouter from "./routes/records.js";
import exportRouter from "./routes/export.js";
import youtubeRouter from "./routes/youtube.js";
import { errorHandler } from "./middleware/errorHandler.js";
const app = express();
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:4173",
    process.env.FRONTEND_URL, // set this in Railway env vars
].filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/weather", weatherRouter);
app.use("/api/records", recordsRouter);
app.use("/api/export", exportRouter);
app.use("/api/youtube", youtubeRouter);
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});
app.use(errorHandler);
export default app;
//# sourceMappingURL=app.js.map