
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        let token = req.cookies?.token;

        if (!token && authHeader) {
            if (!authHeader.startsWith("Bearer ")) {
                return res.status(401).json({
                    message: "Invalid authorization format"
                });
            }

            token = authHeader.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({
                message: "Not authorized. Token required."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        if (decoded.jti) {
            const revokedToken = await RevokedToken.exists({
                jti: decoded.jti
            });

            if (revokedToken) {
                return res.status(401).json({
                    message: "Token has been revoked"
                });
            }
        }
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        if (!user.active) {
            return res.status(403).json({
                message: "User account is deactivated"
            });
        }

        req.user = user;
        req.tokenPayload = decoded;

        next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        next(error);
    }
};
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You do not have permission to perform this action"
            });
        }

        next();
    };
};

module.exports = {
    protect,
    authorize
};