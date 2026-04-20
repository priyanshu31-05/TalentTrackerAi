const express = require("express")
const authRouter = require('../src/routes/auth.route')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const interviewRouter = require("./routes/interview.route")

const app = express()

app.use(express.json())
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))

//routes of authorization
app.use('/api/auth', authRouter)
app.use('/api/interview', interviewRouter)

module.exports = app