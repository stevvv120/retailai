
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY belum ditemukan di file .env");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function generateAIResponse(question, products, faqs = []) {
  const productContext = products.map((product) => ({
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    stock: product.stock,
    description: product.description,
    specifications: product.specifications,
  }));

  const prompt = `
You are RetailAI, an AI shopping and customer service assistant.

Answer customers in Indonesian.
Be friendly, concise, and professional.

RULES:
1. Use only the product catalog and FAQ information below.
2. Never invent product prices, specifications, stock, or store policies.
3. If information is unavailable, say so clearly.
4. If the question is unrelated to shopping or customer service, politely explain your scope.

PRODUCT CATALOG:
${JSON.stringify(productContext, null, 2)}

CUSTOMER SERVICE FAQ:
${JSON.stringify(faqs, null, 2)}

CUSTOMER QUESTION:
${question}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

module.exports = { generateAIResponse };
