
const express = require("express");
const router = express.Router();

const pool = require("../config/database");
const { generateAIResponse } = require("../services/geminiService");
const faqs = require("../../data/faqs.json");
 
router.post("/", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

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
    `);

    const answer = await generateAIResponse(
      question.trim(),
      result.rows,
      faqs
    );

    res.json({
      success: true,
      question,
      answer,
    });
  } catch (error) {
    console.error("AI Chat Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate AI response",
    });
  }
});

module.exports = router;
