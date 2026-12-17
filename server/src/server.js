require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const chatRoutes = require("./routes/chatRoutes");
const productRoutes = require("./routes/productRoutes");


// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/chat", chatRoutes);
app.use("/api/products", productRoutes);
// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RetailAI API is running!",
    version: "1.0.0",
  });
});

// Server
app.listen(PORT, () => {
  console.log(`RetailAI server running on http://localhost:${PORT}`);
});

console.log("Server process is active");

setInterval(() => {
  console.log("Server heartbeat");
}, 10000);