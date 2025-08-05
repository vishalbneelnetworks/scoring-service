import { safeLogger } from "../config/logger.js";

function errorHandler(err, req, res, next) {
  if (err instanceof Error) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
  }

  if (
    typeof err.message === "string" &&
    typeof err.code === "number" &&
    /^\d+\s[A-Z_]+: /.test(err.message)
  ) {
    const parts = err.message.split(": ");
    if (parts.length > 1) {
      err.message = `[gRPC] ${parts.slice(1).join(": ")}`;
    }
  }

  safeLogger.error("Global Error", {
    message: err.message,
    statusCode: err.statusCode,
    details: err.details,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  return res.status(500).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
}

export { errorHandler };
