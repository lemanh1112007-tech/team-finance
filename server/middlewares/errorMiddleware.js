export const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = Array.isArray(err.errors) ? err.errors : [];

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {}).filter((key) => key !== "user");
    const field = fields.length > 0 ? fields.join(", ") : "Field";
    message = `${field} already exists`;
  } else if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    message = "Validation Error";
    errors = Object.values(err.errors).map((item) => item.message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};