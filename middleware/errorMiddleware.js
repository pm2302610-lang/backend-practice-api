function errorMiddleware(err, req, res, next) {

  console.log(err);

  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: err.message
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid ID format"
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: "Duplicate value already exists"
    });
  }

  return res.status(500).json({
    message: "Internal server error"
  });

}

module.exports = errorMiddleware;
