const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    username:{
        type: String,
        required: true,
        unique:[true, "username is already exist"]
    },

    email:{
        type: String,
        required: true,
        unique:[true, "email is already exist"]
    },
    password:{
        type: String,
        required: true,
       
    },
},
{
    timestamps: true
})

const userModel = mongoose.model("users", userSchema)

module.exports = userModel