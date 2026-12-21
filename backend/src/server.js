const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const moviesRouter = require("./routes/movies");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "dailylog-backend"
  });
});

app.use("/api/movies", moviesRouter);

app.listen(PORT, () => {
  console.log(`DailyLog backend running on http://localhost:${PORT}`);
});