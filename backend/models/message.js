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

// Add indexes for better query performance
messageschema.index({ conversation: 1, createdAt: -1 });
messageschema.index({ receiver: 1, messagestatus: 1 });

const Message = model("Message", messageschema);
module.exports = Message;