
const validateUser = (req, res, next) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email and password are required"
        });
    }
    if (
        typeof name !== "string" ||
        name.trim().length < 2
    ) {
        return res.status(400).json({
            message: "Name must contain at least 2 characters"
        });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        typeof email !== "string" ||
        !emailRegex.test(email.trim())
    ) {
        return res.status(400).json({
            message: "Invalid email format"
        });
    }
    if (
        typeof password !== "string" ||
        password.length < 8
    ) {
        return res.status(400).json({
            message: "Password must be at least 8 characters long"
        });
    }

    next();
};
module.exports = validateUser;