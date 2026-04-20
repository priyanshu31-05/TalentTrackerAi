const userModel = require('../models/user.model')
const jwt = require("jsonwebtoken")
const bcrypt = require('bcryptjs')
const tokenBlacklistModel = require('../models/tokenBlacklist')


/**
* @name registerUserController
* @description register a new user , expect username, email and password
* @access Public 
 */
async function registerUserController(req,res){
    try {
        const { username , email , password} = req.body

        if(!username || !email || !password){
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const isAlreadyExist = await userModel.findOne({
            $or : [{username},{email}]
        })

        if(isAlreadyExist){
            return res.status(400).json({
                 message: "Account already exists with this email address or username"
            })
        }

        const hash = await bcrypt.hash(password,10)

        const user = await userModel.create({
            username,
            email,
            password: hash
        })

        const token = jwt.sign({ id: user._id, username: user.username},process.env.JWT_SECRET_KEY,{
            expiresIn: process.env.JWT_EXPIRES_IN
        })

        res.cookie("token", token , {
            httpOnly: true,
            secure: false,
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(201).json({
            message: "User register successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
            ,token
        })

    } catch (error) {
        console.log("Register error:", error);

        return res.status(500).json({
      success: false,
      message: error.message || "Registration failed"
    });
    }

}


/**
* @name loginUserController
* @description login with email and password
* @access Public 
 */

async function loginUserController(req,res){
    try {
        const { email , password} = req.body

        const user = await userModel.findOne({email})

        if(!user){
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }

        const isValidPassword = await bcrypt.compare(password, user.password)

        if(!isValidPassword){
            return res.status(400).json({
                message: "Invalid password"
            })
        }
        
        const token = jwt.sign({ id: user._id, username: user.username},process.env.JWT_SECRET_KEY,{
            expiresIn: process.env.JWT_EXPIRES_IN
        })

        res.cookie("token", token , {
            httpOnly: true,
            secure: false,
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
        message: "User loggedIn successfully.",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        },
        token
    })

    } catch (error) {
        console.log("Login error:", error);

        return res.status(500).json({
      success: false,
      message: error.message || "Login failed"
    });
    }

}

/**
* @name logoutUserController
* @description logout with token
* @access Public 
 */
async function logoutUserController(req, res) {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(200).json({
        message: "User already logged out"
      });
    }

    await tokenBlacklistModel.create({ token });

    res.clearCookie("token", {
      httpOnly: true,
      secure: false
    });

    res.status(200).json({
      message: "User logged out successfully"
    });

  } catch (error) {
    console.log("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Logout failed"
    });
  }
}

/**
* @name getmeUserController
* @description get a user profile
* @access Public 
 */
async function getmeUserController(req, res) {
  try {
    const user = await userModel.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "This is your profile",
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.log("getme error", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Profile failed"
    });
  }
}



module.exports = {registerUserController , loginUserController, logoutUserController , getmeUserController}