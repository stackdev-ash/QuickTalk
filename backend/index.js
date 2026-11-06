const express = require("express");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());


app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "QuickTalk API is running",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});


app.listen(PORT, () => {
  console.log(`QuickTalk server running on port ${PORT}`);
});
