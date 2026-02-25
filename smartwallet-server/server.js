import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.post("/analyze-budget", async (req, res) => {
  try {
    const { expenses, budget } = req.body;

    if (!expenses || !budget) {
      return res.status(400).json({ error: "Missing expenses or budget" });
    }

    const totalSpent = expenses.reduce((sum, item) => sum + Number(item.amount), 0);

    const prompt = `
You are a financial advisor.
User budget: ${budget}
Total spent: ${totalSpent}
Expenses: ${JSON.stringify(expenses)}

Analyze spending behavior and give clear advice to improve budgeting.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    const result =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No analysis available.";

    res.json({ analysis: result });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});