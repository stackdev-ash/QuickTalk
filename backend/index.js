require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const http = require('http');

const authroutes = require('./routes/authroute');
const chatroutes = require('./routes/chatroute');
const intializesocket = require('./services/socket');

const app = express();
const PORT = process.env.PORT || 8000;

mongoose.connect(process.env.MONGO_URL, { autoIndex: true }).then((e) => console.log("Mongodb connected"));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

const server = http.createServer(app);
const io = intializesocket(server);
app.use((req, res, next) => {
    req.io = io;
    req.socketusermap = io.socketusermap;
    next();
})

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "QuickTalk API is running",
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});

app.use('/auth', authroutes);
app.use('/chat', chatroutes);

server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});