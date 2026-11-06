const express = require("express");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());

app.listen(PORT, () => {
  console.log(`QuickTalk server running on port ${PORT}`);
});
