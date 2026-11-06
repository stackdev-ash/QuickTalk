const { Schema, model, default: mongoose } = require("mongoose");

const statusschema = new Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  content: { 
    type: String,
    required: true,
    default:''
  },
  contentType: {
    type: String,
    enum: ["image", "video", "text"],
    default: 'text',
  },
  mediaurl: { 
    type: String
  },
  viewers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  }],
  expiry: {
    type: Date,
    required: true,
  }
}, {
  timestamps: true
});

// Add index for efficient querying of non-expired status
statusschema.index({ expiry: 1 });
statusschema.index({ user: 1, createdAt: -1 });

const Status = model("Status", statusschema);
module.exports = Status;