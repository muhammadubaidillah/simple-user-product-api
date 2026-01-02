function errorHandler(err, req, res, next) {
  console.error("Error:", err);

  // Database errors
  if (err.code === "23505") {
    return res.status(409).json({
      code: 409,
      message: "Duplicate entry",
      data: {
        errors: [
          {
            message: "Resource already exists",
          },
        ],
      },
    });
  }

  if (err.code === "23503") {
    return res.status(400).json({
      code: 400,
      message: "Invalid reference",
      data: {
        errors: [
          {
            message: "Referenced resource does not exist",
          },
        ],
      },
    });
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(statusCode).json({
    code: statusCode,
    message,
    data: null,
  });
}

module.exports = errorHandler;
