
const authService = require("../services/authService");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000
};

const sendTokenCookie = (res, token) => {
    res.cookie("token", token, cookieOptions);
};

const registerUserController = async (req, res, next) => {
    try {
        const userData = await authService.registerUser(req.body);
        return res.status(201).json(userData);
    } catch (error) {
        next(error);
    }
};

const loginController = async (req, res, next) => {
    try {
        const result = await authService.loginUser(req.body);

        sendTokenCookie(res, result.token);

        return res.status(200).json({
            message: "Login successful",
            user: result.user
        });
    } catch (error) {
        next(error);
    }
};

const logoutController = async (req, res, next) => {
    try {
        await authService.logoutUser(req.user, req.tokenPayload);

        res.clearCookie("token", {
            httpOnly: cookieOptions.httpOnly,
            secure: cookieOptions.secure,
            sameSite: cookieOptions.sameSite
        });

        return res.status(200).json({
            message: "Logout successful"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerUserController,
    loginController,
    logoutController
};
