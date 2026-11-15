const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const redis = require("../config/cache");
const blacklistModel = require("../models/blacklist.model");

async function registerUser(req, res) { 
    const { username, email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const conditions = [];
    if (email) conditions.push({ email });
    if (username) conditions.push({ username });

    if (conditions.length > 0) {
        const isAlreadyRegistered = await userModel.findOne({
            $or: conditions
        });
        if (isAlreadyRegistered) {
            return res.status(400).json({
                message: "User with the same email or username already exists"
            });
        }
    }

    const hash = await bcrypt.hash(password, 10);
    
    const user = await userModel.create({
        username: username || email.split("@")[0],
        email,
        password: hash
    });

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username,
        }, 
        process.env.JWT_SECRET,
        {
            expiresIn: "3d"
        }
    );

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax"
    });

    return res.status(201).json({
        message: "user registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
}

async function loginUser(req, res) {
    const { email, password, username } = req.body;

    const conditions = [];
    if (email) conditions.push({ email });
    if (username) conditions.push({ username });

    if (conditions.length === 0) {
        return res.status(400).json({
            message: "Email or username is required"
        });
    }

    const user = await userModel.findOne({ 
        $or: conditions
    }).select("+password");

    if (!user) {
        return res.status(400).json({
            message: "Invalid credentials"
        });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid credentials"
        });
    }

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username,
        }, 
        process.env.JWT_SECRET,
        {
            expiresIn: "3d"
        }
    );

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax"
    });

    return res.status(200).json({
        message: "user logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
}

async function getMe(req, res) {
    const user = await userModel.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        message: "user fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
}

async function logoutUser(req, res) {
    const token = req.cookies && req.cookies.token;

    res.clearCookie("token");

    if (token) {
        try {
            await redis.set(token, Date.now().toString(), "EX", 60 * 60);
        } catch (err) {
            console.error("Redis error on logout:", err);
        }
    }
    
    res.status(200).json({
        message: "user logged out successfully"
    });
}

module.exports = { registerUser, loginUser, getMe, logoutUser };
