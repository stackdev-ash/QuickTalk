const { Schema, default: mongoose, model } = require("mongoose");

const messageschema = new Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true, // Fixed: changed from 'require' to 'required'
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, 
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, 
    },
    content: { type: String },
    imageorvideourl: { type: String },
    contentType: { 
      type: String, 
      enum: ["image", "video", "text"],
      default: "text"
    },
    reaction: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        emoji: String,
      },
    ],
    messagestatus: { 
      type: String, 
      enum: ["sent", "delivered", "read"], // Fixed: standardized status values
      default: "sent" 
    },
  },
  { timestamps: true }
);

const Message = model("Message", messageschema);
module.exports = Message;