const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../models/tokenBlacklist');
const userModel = require('../models/user.model');

async function authmiddleware(req, res, next) {
  try {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Token not found"
      });
    }

    const blacklist = await tokenBlacklistModel.findOne({ token });

    if (blacklist) {
      return res.status(401).json({
        message: "Token already logged out"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    const user = await userModel.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.log("Auth error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
}

module.exports = { authmiddleware };