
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

// Routes
app.use("/api/chat", chatRoutes);
app.use("/api/products", productRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RetailAI API is running!",
    version: "1.0.0",
  });
});

// Export Express app for Vercel
module.exports = app;

// Run local server only during development
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`RetailAI server running on port ${PORT}`);
  });
}
