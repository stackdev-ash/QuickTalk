const { Server } = require("socket.io");
const Message = require('../models/message')
const USER = require("../models/User");

//map to store online user
const onlineuser = new Map();

//map to track typign status
const typinguser = new Map();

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

        //handling typing 
        socket.on("typing_start", async ({ conversationId, receiverId }) => {
            if (!userId || !conversationId || !receiverId) return;
            if (!typinguser.has(userId)) typinguser.set(userId, {});
            const usertyping = typinguser.get(userId);
            usertyping[conversationId] = true;

            //clear existing timeout
            if (usertyping[`${conversationId}_timeout`]) {
                clearTimeout(usertyping[`${conversationId}_timeout`]);
            }

            //auto stop after three second
            usertyping[`${conversationId}_timeout`] = setTimeout(() => {
                usertyping[conversationId] = false;
                socket.to(receiverId).emit("user_typing", {
                    userId,
                    conversationId,
                    isTyping: false
                })
            }, 500)

            //notify receiver typing 
            socket.to(receiverId).emit("user_typing", {
                userId,
                conversationId,
                isTyping: true
            })
        })


        socket.on("typing_stop", ({ conversationId, receiverId }) => {
            if (!userId || !conversationId || !receiverId) return;
            if (typinguser.has(userId)) {
                const usertyping = typinguser.get(userId);
                usertyping[conversationId] = false;

                if (usertyping[`${conversationId}_timeout`]) {
                    clearTimeout(usertyping[`${conversationId}_timeout`])
                    delete usertyping[`${conversationId}_timeout`]
                }
            };

            socket.to(receiverId).emit("user_typing", {
                userId, conversationId, isTyping: false
            })
        })

        //Add or update reaction on message
        socket.on("add_reaction", async ({ messageId, emoji, userId }) => {
            console.log("Received add_reaction:", { messageId, emoji, userId });
            try {
                // Use userId directly as the reacting user
                const message = await Message.findById(messageId);
                if (!message) return;

                const reactorId = userId;
                const index = message.reaction.findIndex(r => r.user.toString() === reactorId);
                if (index > -1) {
                    if (message.reaction[index].emoji === emoji) {
                        message.reaction.splice(index, 1);
                    } else {
                        message.reaction[index].emoji = emoji;
                    }
                } else {
                    message.reaction.push({ user: reactorId, emoji });
                }

                await message.save();

                // Correctly fetch the updated document
                const populated = await Message.findById(message._id)
                    .populate("sender", "username profileimage")
                    .populate("receiver", "username profileimage")
                    .populate("reaction.user", "username");

                const updatePayload = {
                    messageId,
                    reaction: populated.reaction
                };

                const senderSocket = onlineuser.get(populated.sender._id.toString());
                const receiverSocket = onlineuser.get(populated.receiver?._id.toString());
                if (senderSocket) io.to(senderSocket).emit("reaction_update", updatePayload);
                if (receiverSocket) io.to(receiverSocket).emit("reaction_update", updatePayload);

            } catch (error) {
                console.error("error handling reactions", error);
            }
        });

        //handle user disconnect
        const handledisconnection = async () => {
            if (!userId) return;
            try {
                onlineuser.delete(userId);
                //clear all typing timeouts
                if (typinguser.has(userId)) {
                    const usertyping = typinguser.get(userId);
                    Object.keys(usertyping).forEach((key) => {
                        if (key.endsWith("_timeout")) clearTimeout(usertyping[key])
                    })
                    typinguser.delete(userId)
                }
                await USER.findByIdAndUpdate(userId, {
                    isonline: false,
                    lastseen: new Date()
                })
                io.emit("user_status", {
                    userId,
                    isonline: false,
                    lastseen: new Date()
                })
                socket.leave(userId);
                console.log(`user ${userId} is disconnected`);
            } catch (error) {
                console.error("error handling disconnection ", error)
            }
        }
        //disconnect event
        socket.on("disconnect", handledisconnection)
    });

    //atach the online user map to the socket server for external use
    io.socketusermap = onlineuser;
    return io;
};

module.exports = initializeSocket;