const { Schema, model} = require("mongoose");

const userschema = new Schema(
  {
    PhoneNumber: {
      type: String,
      unique: true, // Fixed: removed array syntax
      sparse: true,
    },
    PhoneSuffix: {
      type: String,
      unique: false,
    },
    username: {
      type: String,
    },
    email: {
      type: String,
      unique: true, // Fixed: removed array syntax  
      sparse: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ]
    },
    emailOTP: {
      type: String,
    },
    emailOtpexpire: {
      type: Date, // Fixed: changed from String to Date
    },
    PhoneOTP: {
      type: String,
    },
    PhoneOtpexpire: {
      type: Date, // Fixed: changed from String to Date
    },
    about: {
      type: String,
    },
    lastseen: {
      type: Date,
    },
    isonline: {
      type: Boolean,
      default: false,
    },
    isverified: {
      type: Boolean,
      default: false,
    },
    agreed: {
      type: Boolean,
      default: false,
    },
    profileimage: {
      type: String,
    },
  },
  { timestamps: true }
);

// Create compound index for phone number uniqueness
userschema.index(
  { PhoneNumber: 1, PhoneSuffix: 1 }, 
  { 
    unique: true, 
    sparse: true,
    name: 'phone_unique_sparse'
  }
);

const USER = model("User", userschema); // Fixed: capitalized model name for consistency
module.exports = USER;