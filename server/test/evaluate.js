
require("dotenv").config();

const { generateAIResponse } = require("../src/services/geminiService");
const pool = require("../src/config/database");
const prompts = require("./prompts.json");

async function runEvaluation() {
  try {
    const result = await pool.query(`
      SELECT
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

    const products = result.rows;

    const keywords = {
      1: ["Acer Nitro V 15", "12.500.000"],
      2: ["15"],
      3: ["Redmi Note 14", "3.200.000"],
      4: ["tidak tersedia"],
      5: ["produk"]
    };

    let passed = 0;

    console.log("\n=== RetailAI Prompt Evaluation ===\n");

    for (const test of prompts) {
      console.log(`Test ${test.id}: ${test.category}`);

      const answer = await generateAIResponse(
        test.question,
        products
      );

      const expectedKeywords = keywords[test.id] || [];

      const normalizedAnswer = answer.toLowerCase();

      const isPassed = expectedKeywords.every((keyword) =>
        normalizedAnswer.includes(keyword.toLowerCase())
      );

      console.log("Question:", test.question);
      console.log("AI Answer:", answer);
      console.log("Expected:", test.expected);
      console.log("Status:", isPassed ? "PASS" : "FAIL");
      console.log("-----------------------------------");

      if (isPassed) passed++;
    }

    console.log("\n=== FINAL RESULT ===");
    console.log(`Passed: ${passed}/${prompts.length}`);
    console.log(`Failed: ${prompts.length - passed}/${prompts.length}`);
    console.log(
      `Accuracy: ${((passed / prompts.length) * 100).toFixed(2)}%`
    );

  } catch (error) {
    console.error("Evaluation Error:", error);
  } finally {
    await pool.end();
  }
}

runEvaluation();
