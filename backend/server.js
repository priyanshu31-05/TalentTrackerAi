require("dotenv").config();
const app = require("./src/app");
const connectdb = require("./src/config/db");
const PORT = process.env.PORT || 5000;



const startServer = async () => {
  try {
    await connectdb();

    
    app.listen(PORT, () => {
      console.log(`server is running on port ${PORT}`);
    });

    

  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();