
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const registerUser = async (userData) => {
    const { name, email, password } = userData;

    if (!name || !email || !password) {
        const err = new Error("Name, email and password are required");
        err.statusCode = 400;
        throw err;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        const err = new Error("Email is already registered");
        err.statusCode = 409;
        throw err;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: "CONTRIBUTOR"
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
};

const loginService = async (userData) => {
    const { email, password } = userData;

    if (!email || !password) {
        const err = new Error("Email and password are required");
        err.statusCode = 400;
        throw err;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
        email: normalizedEmail
    }).select("+passwordHash");

    if (!user) {
        const err = new Error("Invalid email or password");
        err.statusCode = 401;
        throw err;
    }

    const isMatch = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isMatch) {
        const err = new Error("Invalid email or password");
        err.statusCode = 401;
        throw err;
    }

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
};

module.exports = {
    registerUser,
    loginService
};
