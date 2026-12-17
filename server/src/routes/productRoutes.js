
const express = require("express");
const router = express.Router();
const pool = require("../config/database");

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id,
        p.name,
        p.brand,
        c.name AS category,
        p.price,
        p.stock,
        p.description,
        p.specifications
      FROM products p
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.id
    `);

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Product API Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve products",
    });
  }
});

module.exports = router;
