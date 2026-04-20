const mongoose = require("mongoose")

const connectdb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Mongodb connected succesfully")
    } catch (error) {
        console.log("error while connecting db", error)
    }
}

module.exports = connectdb