import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error & { status?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error(`[Error] ${err.message}`);

  const status = err.status || 500;
  const message = err.message || "An unexpected error occurred";

  // Axios errors from external APIs
  if (err.code === "ERR_BAD_REQUEST" || err.code === "ERR_BAD_RESPONSE") {
    return res.status(502).json({
      error: "External API error",
      message: "Failed to fetch data from weather service",
    });
  }

  res.status(status).json({ error: message });
}
