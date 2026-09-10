import { useState } from "react";
import axios from "axios";


function App() {
const [questions, setQuestions] = useState([]);
const [loading, setLoading] = useState(false);
const [file, setFile] = useState(null);
const [answers, setAnswers] = useState({});
const [evaluating, setEvaluating] = useState({});
const [feedbacks, setFeedbacks] = useState({});
const [scores, setScores] = useState({});
const [darkMode, setDarkMode] = useState(false);
const getQuestions = async () => {
    try {
      setLoading(true);
      const formData = new FormData();

formData.append("resume", file);

const response = await axios.post(
  "http://localhost:5000/upload",
  formData
);

console.log(response.data);

      setQuestions(response.data.questions.split("\n"));
      setLoading(false);
    } catch (error) {
  console.log(error);
  setLoading(false);
}
  };
   const evaluateAnswer = async (question, index) => {
      if (!answers[index]?.trim()) {
    alert("Please write or speak an answer first!");
    return;
  }
      try {
    setEvaluating((prev) => ({
      ...prev,
      [index]: true,
    }));

    console.log("Question:", question);
    console.log("Answer:", answers[index]);
      const response = await axios.post(
        "http://localhost:5000/evaluate",
        {
          question,
          answer: answers[index] || "",
        }
      );
      const feedback = response.data.feedback;
      setFeedbacks((prev) => ({
        ...prev,
        [index]: response.data.feedback,
      }));

const scoreMatch = feedback.match(/Score.*?(\d+)\/10/i);
const techMatch = feedback.match(/Technical.*?(\d+)\/10/i);
const commMatch = feedback.match(/Communication.*?(\d+)\/10/i);

setScores((prev) => ({
  ...prev,
  [index]: {
    score: scoreMatch ? scoreMatch[1] : "-",
    technical: techMatch ? techMatch[1] : "-",
    communication: commMatch ? commMatch[1] : "-",
  },
}));
    setEvaluating((prev) => ({
       ...prev,
       [index]: false,
       }));
    } catch (error) {
      console.log(error);
    }
  };
  const startListening = (index) => {
  const SpeechRecognition =
    window.SpeechRecognition || //other browser
    window.webkitSpeechRecognition; // chrome

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.start();

  recognition.onresult = (event) => {
    const transcript =
      event.results[0][0].transcript;

    setAnswers((prev) => ({
      ...prev,
      [index]: transcript,
    }));
  };
};
const completed = Object.keys(feedbacks).length;
const allScores = Object.values(scores);

const averageScore =
  allScores.length > 0
    ? (
        allScores.reduce(
          (sum, item) => sum + Number(item.score || 0),
          0
        ) / allScores.length
      ).toFixed(1)
    : 0;

const downloadReport = () => {
  let report = "AI MOCK INTERVIEW REPORT\n\n";

  questions.forEach((q, index) => {
    report += `Question ${index + 1}:\n${q}\n\n`;

    report += `Answer:\n${answers[index] || "No Answer"}\n\n`;

    report += `Feedback:\n${feedbacks[index] || "Not Evaluated"}\n\n`;

    report += "----------------------------------\n\n";
  });

  const blob = new Blob([report], {
    type: "text/plain",
  });

  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);

  link.download = "Interview_Report.txt";

  link.click();
};
const resetInterview = () => {
  setQuestions([]);
  setAnswers({});
  setFeedbacks({});
  setFile(null);
};

  return (
    <div
  className={`min-h-screen p-10 ${
    darkMode
      ? "bg-gray-900 text-white"
      : "bg-gray-100 text-black"
  }`}
>
      <div className={`max-w-7xl mx-auto p-8 rounded-2xl shadow-lg ${
    darkMode
      ? "bg-gray-800 text-white"
      : "bg-white text-black"
  }`}
>
        <div className="flex justify-end mb-4">
  <button
    onClick={() => setDarkMode(!darkMode)}
    className="px-4 py-2 rounded-lg bg-black text-white"
  >
    {darkMode ? " Light Mode" : " Dark Mode"}
  </button>
</div>
        
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-600">
          AI Mock Interview
        </h1>
        <div className="mb-6 flex justify-center">
  <input
    type="file"
    onChange={(e) => setFile(e.target.files[0])}
   className={`border p-2 rounded-lg ${
  darkMode
    ? "bg-gray-700 text-white"
    : "bg-white text-black"
}`}
  />
</div>

        <div className="flex justify-center">
          <button
            onClick={getQuestions}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl"
          >
            Generate Questions
          </button>
        </div>
       {loading && (
  <p className="text-center mt-4">
    Generating Questions...
  </p>
)}
<p
  className={`text-center mt-4 font-semibold ${
    darkMode 
    ? "text-green-400"
     : "text-green-600"
  }`}
>
  Progress: {completed}/{questions.length} Completed
  </p>
  
<div className="w-3/4 mx-auto bg-gray-200 rounded-full h-4 mt-3">
  <div
    className="bg-green-500 h-4 rounded-full"
    style={{
      width: `${
        questions.length
          ? (completed / questions.length) * 100
          : 0
      }%`,
    }}
  ></div>
</div>
{questions.length > 0 &&
 completed === questions.length && (
  <div
    className={`mt-4 p-4 rounded-xl text-center font-bold ${
      darkMode
        ? "bg-green-800 text-white"
        : "bg-green-100 text-green-800"
    }`}
  >
    <h2 className="text-xl font-bold">
      🏆 Interview Completed Successfully!
    </h2>

    <p className="mt-2 font-semibold">
      Overall Score: {averageScore}/10
    </p>
  </div>
)}

<div className="flex justify-center gap-4 mt-6">
  <button
    onClick={downloadReport}
    className="w-48 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-medium shadow-md"
  >
    Download Report
  </button>

  <button
    onClick={resetInterview}
    className="w-48 bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg font-medium shadow-md"
  >
    Reset Interview
  </button>
</div>
        <div className="mt-8 space-y-4">
          {questions.map((q, index) => (
  <div
  
    key={index}
   className={`p-4 rounded-lg shadow hover:scale-[1.02] transition-all duration-300 ${ 
  darkMode
    ? "bg-gray-700 text-white"
    : "bg-gray-50 text-black"
}`}
  >
    <p className="font-medium">{q}</p>

    <textarea
      rows="4"
      value={answers[index] || ""} // why add value:React me textarea ko state se connect karne ke liye
      placeholder="Write your answer here..."
      className={`w-full border p-3 rounded-lg mt-3 ${
  darkMode
    ? "bg-gray-800 text-white border-gray-600"
    : "bg-white text-black"
}`}
      onChange={(e) =>
        setAnswers({
          ...answers,
          [index]: e.target.value,
        })
      }
    />
    <button
  onClick={() => startListening(index)}
  className="mt-2 mr-2 bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg"
>
  Speak Answer
</button>

    <button
      onClick={() => evaluateAnswer(q, index)}
       disabled={evaluating[index]}
      className="mt-3 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
    >
      {evaluating[index]
    ? "Evaluating..."
    : "Evaluate Answer"}
     
    </button>
{feedbacks[index] && (
  <div
    className={`mt-3 p-3 rounded-lg border ${
      darkMode
 ? "bg-gray-800 text-green-300 border-green-500"
 : "bg-yellow-50 text-black border-yellow-300"
    }`}
  >
    {scores[index] && (
      <div className="grid grid-cols-3 gap-3 mb-4">

        <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white p-3 rounded-lg text-center">
          <h3 className="font-bold">Score</h3>
          <p>{scores[index].score}/10</p>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-700 text-white p-3 rounded-lg text-center">
          <h3 className="font-bold">Technical</h3>
          <p>{scores[index].technical}/10</p>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-700 text-white p-3 rounded-lg text-center">
          <h3 className="font-bold">Communication</h3>
          <p>{scores[index].communication}/10</p>
        </div>

      </div>
    )}
   
        <div className="whitespace-pre-wrap">
          {feedbacks[index]}
        </div>
      </div>
    )}
  </div>
))}
</div>
</div>
        </div>
    
      
  );
}

export default App;
