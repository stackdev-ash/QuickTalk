const { Schema, model, default: mongoose } = require("mongoose");

const conversationschema = new Schema(
  {
    // Fixed: participants should be an array, not a single ObjectId
    participants: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    }],
    lastmessage: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Message" // Fixed: changed from "message" to "Message" for consistency
    },
    unreadcount: { 
      type: Number, 
      default: 0 
    },
  },
  { timestamps: true }
);

// Add index for better query performance
conversationschema.index({ participants: 1 });

const Conversation = model("Conversation", conversationschema);
module.exports = Conversation;