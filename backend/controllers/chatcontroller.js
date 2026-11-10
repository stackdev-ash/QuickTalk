const response = require('../utils/responsehandler');
const conversationtable = require('../models/conversation')
const Message = require('../models/message')
const { uploadFileToCloudinary } = require('../config/cloudinaryconfig')

exports.sendmessage = async (req, res) => {
    try {
        const { senderId, receiverId, content, messagestatus } = req.body;
        // ← Add this check first:
        if (!senderId || !receiverId) {
            return response(res, 400, "senderId and receiverId are required");
        }
        const file = req.file;
        const participants = [senderId, receiverId].sort();
        let conversation = await conversationtable.findOne({ participants: participants });
        if (!conversation) {
            conversation = new conversationtable({
                participants,
            });
            await conversation.save();
        }
        let imageorvideourl = null;
        let contentType = null;

        if (file) {
            const uploadfile = await uploadFileToCloudinary(file);

            if (!uploadfile.secure_url) {
                return response(res, 400, "failed to upload media");
            };
            imageorvideourl = uploadfile?.secure_url;
            if (file.mimetype.startsWith('image')) {
                contentType = "image";
            }
            else if (file.mimetype.startsWith('video')) {
                contentType = "video";
            } else {
                return response(res, 400, "unsupported file type");
            }
        }
        else if (content?.trim()) {
            contentType = "text";
        }
        else { return response(res, 400, "message content is requried") };

        const message = new Message({
            conversation: conversation?._id,
            sender: senderId,
            receiver: receiverId,
            content,
            contentType,
            imageorvideourl,
            messagestatus
        });

        await message.save();
        if (message.content) {
            conversation.lastmessage = message?._id;
        }
        conversation.unreadcount += 1;
        await conversation.save();

        const populatemessage = await Message.findById(message._id)
            .populate("sender", "username profileimage")
            .populate("receiver", "username profileimage")
            .populate("reaction.user", "username");


        //Emit socket event for realtime
        if (req.io && req.socketusermap) {
            const receiverSocketId = req.socketusermap.get(receiverId);
            const senderSocketId = req.socketusermap.get(senderId);

            // send to receiver
            if (receiverSocketId) {
                req.io.to(receiverSocketId).emit("receive_message", populatemessage);
            }

            // send to sender (so sender also updates without refresh)
            if (senderSocketId) {
                req.io.to(senderSocketId).emit("receive_message", populatemessage);
            }

            // update message as delivered
            message.messagestatus = "delivered";
            await message.save();
        }


        return response(res, 201, " message send successfully", populatemessage)
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal Server Error");
    }
}

exports.getconversation = async (req, res) => {
    const userId = req.user.userId;
    try {
        let conversation = await conversationtable.find({ participants: userId }).populate("participants", "username profileimage isonline lastseen ").populate({
            path: "lastmessage",
            populate: {
                path: "sender receiver",
                select: "username profileimage"
            }
        }).sort({ updatedAt: -1 });
        return response(res, 200, "conversation successfull", conversation)
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal Server Error");
    }
}

exports.getmessage = async (req, res) => {
    const { conversationId} = req.params;
    const userId = req.user.userId;
    try {
        const conversation = await conversationtable.findById(conversationId);
        if (!conversation) {
            return response(res, 404, "conversation not found");
        }
        if (!conversation.participants.includes(userId)) {
            return response(res, 403, "not authorised to view this conversation");
        }
        const messages = await Message.find({ conversation: conversationId}).populate("sender", "username profileimage").populate("receiver", "username profileimage").sort({ createdAt: 1 });
        await Message.updateMany({
            conversation: conversationId,
            receiver: userId,
            messagestatus: { $in: ["sent", "delivered"] },
        }, { $set: { messagestatus: "read" } },);
        conversation.unreadcount = 0;
        await conversation.save();
        return response(res, 200, "message retrived", messages)
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal Server Error");
    }
}

exports.markAsRead = async (req, res) => {
    const { messageIds } = req.body;
    const userId = req.user.userId;
    try {
        let messages = await Message.find({
            _id: { $in: messageIds },
            receiver: userId,
        })
        await Message.updateMany(
            { _id: { $in: messageIds }, receiver: userId },
            { $set: { messagestatus: "read" } }
        );

        //motify to original sender

        if (req.io && req.socketusermap) {
            for (const message of messages) {
                const sendersocketid = req.socketusermap.get(message.sender.toString())
                if (sendersocketid) {
                    const updatedmessage = {
                        _id: message._id,
                        messagestatus: "read"
                    }
                    req.io.to(sendersocketid).emit("message_status_update", updatedmessage)
                    await message.save();
                }
            }
        }
        return response(res, 200, "Messageds marked as read", messages);
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal Server Error");
    }
}

exports.deletemessage = async (req, res) => {
    const { messagesId  } = req.params;
    const userId = req.user.userId;
    try {
        const message = await Message.findById(messagesId);
        if (!message) {
            return response(res, 404, "message not found")
        }
        if (message.sender.toString() !== userId) {
            return response(res, 403, "unthorized to delete")
        }
        await message.deleteOne();

        if (req.io && req.socketusermap) {
            const receiverSocketId = req.socketusermap.get(message.receiver.toString());
            if (receiverSocketId) {
                req.io.to(receiverSocketId).emit("message_deleted", messagesId);
            }
        }

        return response(res, 200, "message deleted")
    } catch (error) {
        console.error(error);
        return response(res, 500, "Internal Server Error");
    }
}