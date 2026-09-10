const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const axios = require("axios");

const router = express.Router();
const upload = multer();

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    const data = await pdfParse(req.file.buffer);

    const resumeText = data.text;

    const response = await axios.post(
      "http://localhost:5000/questions",
      {
        resumeText,
      }
    );

    res.json({
      questions: response.data.questions,
    });

  } catch (error) {
    console.log(error.message);

    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

module.exports = router;



