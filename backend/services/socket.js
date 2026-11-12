const { Server } = require("socket.io");
const Message = require('../models/message')
const USER = require("../models/User");

//map to store online user
const onlineuser = new Map();

const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL,
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
        },
        pingTimeout: 50000, //timeout when user gets disconnect
    });
    io.on('connection', (socket) => {
        console.log(` user connected : ${socket.id}`);
        let userId = null;

        //handle user connection and mark them online in db
        socket.on('user_connected', async (connectinguserid) => {
            try {
                userId = connectinguserid;
                socket.userId = userId;
                onlineuser.set(userId, socket.id)
                socket.join(userId) //join personal room for direct emits

                // update user status
                await USER.findByIdAndUpdate(userId, {
                    isonline: true,
                    lastseen: new Date(),
                });
                //notify user that user is now online
                io.emit("user_status", { userId, isonline: true });
            } catch (error) {
                console.error("error handling user connection")
            }
        })

        //return online status of requested user
        socket.on("get_user_status", (reqtouserid, cb) => {
            const isonline = onlineuser.has(reqtouserid)
            cb({
                userId: reqtouserid,
                isonline,
                lastseen: isonline ? new Date() : null,
            })
        })

        //forward message to receiver
        socket.on("send_message", async (message) => {
            try {
                const receiversocketid = onlineuser.get(message.receiver?._id)
                if (receiversocketid) {
                    io.to(receiversocketid).emit("receive_message", message)
                }
            } catch (error) {
                console.error("error sending message", error)
                socket.emit("message_error", { error: "failed to send message" })
            }
        })

        //update message as read and notify sender
        socket.on("message_read", async ({ messageIds, senderId }) => {
            try {
                await Message.updateMany(
                    { _id: { $in: messageIds } },
                    { $set: { messagestatus: "read" } }
                )
                const sendersocketid = onlineuser.get(senderId)
                if (sendersocketid) {
                    messageIds.forEach((messageId) => {
                        io.to(sendersocketid).emit("message_status_update", { messageId, messagestatus: "read" })
                    })
                }
            } catch (error) {
                console.error("error updating message read status", error)
            }
        })
    });

    //atach the online user map to the socket server for external use
    io.socketusermap = onlineuser;
    return io;
};

module.exports = initializeSocket;