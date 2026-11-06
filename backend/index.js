require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 8000;


mongoose.connect(process.env.MONGO_URL, { autoIndex: true }).then((e) => console.log("Mongodb connected"));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});