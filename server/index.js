require("dotenv").config();
console.log(
  "API KEY:",
  process.env.GEMINI_API_KEY?.slice(0, 10)
);

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const uploadRoute = require("./upload");
app.use("/upload", uploadRoute);

const questionRoute = require("./questions");
app.use("/questions", questionRoute);

const evaluateRoute = require("./evaluate");
app.use("/evaluate", evaluateRoute);

// Test Route
app.get("/", (req, res) => {
  res.send("Server chal raha hai");
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});