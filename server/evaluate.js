require("dotenv").config();

const express = require("express");
const axios = require("axios");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        error: "Question and Answer are required",
      });
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `
Evaluate this interview answer.

Question:
${question}

Answer:
${answer}

Give:
1. Score out of 10
2. Technical Knowledge Score
3. Communication Score
4. Strengths
5. Improvements

Keep response short and professional.
                `,
              },
            ],
          },
        ],
      }
    );

    const feedback =
      response.data.candidates[0].content.parts[0].text;

    res.json({ feedback });

  } catch (error) {
    console.log(error.response?.data || error.message);

    res.status(500).json({
      error: error.response?.data || error.message,
    });
  }
});

module.exports = router;