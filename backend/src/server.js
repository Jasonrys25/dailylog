const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const moviesRouter = require("./routes/movies");

const app = express();

// Set up CORS to allow requests from your frontend
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL, // Your Vercel frontend URL will be added here later
];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "dailylog-backend",
  });
});

app.use("/api/movies", moviesRouter);

// Only start the server if this file is run directly (local development)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`DailyLog backend running on http://localhost:${PORT}`);
  });
}

// Export the app for Vercel
module.exports = app;