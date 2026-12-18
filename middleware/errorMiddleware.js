
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate field value entered";
    }
    if (err.name === "ValidationError") {
        statusCode = 400;

        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format";
    }
    if (
        err.name === "JsonWebTokenError" ||
        err.name === "TokenExpiredError"
    ) {
        statusCode = 401;
        message = "Invalid or expired token";
    }

    console.error(err);

    return res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;