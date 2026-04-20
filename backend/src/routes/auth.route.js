const express = require('express')
const { registerUserController, loginUserController, logoutUserController, getmeUserController } = require('../controllers/auth.controller')
const { authmiddleware } = require('../middlewares/auth.middleware')

const router = express.Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
router.post('/register', registerUserController)

/**
 * @route POST /api/auth/login
 * @description login a user
 * @access Public
 */
router.post('/login', loginUserController)


/**
 * @route POST /api/auth/login
 * @description login a user
 * @access Public
 */
router.get('/logout',logoutUserController)

/**
 * @route GET /api/auth/get-me
 * @description get the current logged in user details
 * @access private
 */
router.get('/get-me', authmiddleware ,getmeUserController)

module.exports = router