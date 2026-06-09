export const notFound = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const payload = {
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack })
  };

  if (err.name === "ValidationError") {
    payload.message = Object.values(err.errors).map((item) => item.message).join(", ");
    return res.status(400).json(payload);
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "A record with this value already exists" });
  }

  return res.status(statusCode).json(payload);
};
