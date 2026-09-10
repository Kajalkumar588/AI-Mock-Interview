require("dotenv").config();

const express = require("express");
const axios = require("axios");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText) {
      return res.status(400).json({
        error: "resumeText is required",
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
Generate exactly 5 technical interview questions based on this resume.

Important:
- Return ONLY the questions.
- No introduction.
- No explanation.
- No rationale.
- No markdown.
- No bold text.
- Number from 1 to 5.

Resume:
${resumeText}

                `,
              },
            ],
          },
        ],
      }
    );

    const text =
      response.data.candidates[0].content.parts[0].text;

    res.json({
      questions: text,
    });

  } catch (error) {
    console.log(error.response?.data || error.message);

    res.status(500).json({
      error: error.response?.data || error.message,
    });
  }
});

module.exports = router;