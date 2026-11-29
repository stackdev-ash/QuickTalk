const { uploadFileToCloudinary } = require("../config/cloudinaryconfig");
const USER = require("../models/User");
const conversationtable = require('../models/conversation')
const sendEmailOTP = require("../services/emailservice");
const { createtokenforuser } = require("../utils/generatetoken");
const generateOTP = require("../utils/otpgenerater");
const response = require("../utils/responsehandler");

const {
  sendVerificationCode,
  verifyotp: verifyPhoneOTP
} = require("../services/twilloservice");

async function sendotp(req, res) {
  const { PhoneNumber, PhoneSuffix, email } = req.body;
  const otp = generateOTP();
  const expiry = new Date(Date.now() + 5 * 60 * 1000);
  let user;
  try {
    if (email) {
      user = await USER.findOne({ email });
      if (!user) {
        user = new USER({ email });
      }
      user.emailOTP = otp;
      user.emailOtpexpire = expiry;
      await user.save();
      await sendEmailOTP(email, otp);
      return response(res, 200, "Otp Send To Your Email", { email });
    }
    if (!PhoneNumber || !PhoneSuffix) {
      return response(res, 400, "Phone Number And Phone Suffix Are Requried");
    }
    const fullphonenumber = `${PhoneSuffix}${PhoneNumber}`;
    const verification = await sendVerificationCode(fullphonenumber);
    user = await USER.findOne({ PhoneSuffix, PhoneNumber });
    if (!user) {
      user = new USER({ PhoneNumber, PhoneSuffix });
    }
    await user.save();
    return response(res, 200, "Otp Send Successfully", {
      fullphonenumber,
      status: verification.status,
    });
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
}

async function verifyotp(req, res) {
  const { PhoneNumber, PhoneSuffix, email, otp } = req.body;
  try {
    let user;
    if (email) {
      user = await USER.findOne({ email });
      if (!user) {
        return response(res, 404, "User Not Found");
      }
      const now = new Date();
      if (
        !user.emailOTP ||
        String(user.emailOTP) !== String(otp) ||
        now > new Date(user.emailOtpexpire)
      ) {
        return response(res, 400, "Invalid or Expired Otp");
      }
      user.isverified = true;
      user.emailOTP = null;
      user.emailOtpexpire = null;
      await user.save();
    } else {
      if (!PhoneNumber || !PhoneSuffix) {
        return response(res, 400, "Phone Number And Phone Suffix Are Requried");
      }
      const fullphonenumber = `${PhoneSuffix}${PhoneNumber}`;
      const verification = await verifyPhoneOTP(
        fullphonenumber,
        otp
      );

      if (verification.status !== "approved") {
        return response(res, 400, "Invalid or Expired Otp");
      }
      user = await USER.findOne({
        PhoneSuffix,
        PhoneNumber
      });
      if (!user) {
        user = new USER({
          PhoneNumber,
          PhoneSuffix
        });
      }
      user.isverified = true;

      await user.save();
    }
    const token = createtokenforuser(user);
    res.cookie("auth_token", token, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 2 });
    return response(res, 200, "OTP Verified Successfully", { user });
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
}

async function updateprofile(req, res) {
  const { username, agreed, about } = req.body;
  const userId = req.user?.userId;  // safe check
  try {
    if (!userId) {
      return response(res, 401, "Unauthorized - No user ID found");
    }

    const user = await USER.findById(userId);
    if (!user) {
      return response(res, 404, "User not found");
    }

    const file = req.file;
    if (file) {
      const uploadresult = await uploadFileToCloudinary(file);
      user.profileimage = uploadresult?.secure_url;
    } else if (req.body.profileimage) {
      user.profileimage = req.body.profileimage;
    }

    if (username) user.username = username;
    if (agreed) user.agreed = agreed;
    if (about) user.about = about;

    await user.save();
    return response(res, 200, "User Profile Updated Successfully", user);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
}

async function checkauthenticate(req, res) {
  try {
    const userId = req.user.userId;
    if (!userId) {
      return response(res, 404, "Unauthorised");
    }
    const user = await USER.findById(userId);
    if (!user) {
      return response(res, 404, "User not found");
    }
    return response(res, 200, "user retrived and allowed to use Quick Talk", user)
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
}

async function logout(req, res) {
  try {
    res.cookie("auth_token", "", { expires: new Date(0) });
    return response(res, 200, "logout successfully");
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
}

async function getalluser(req, res) {
  const loggedinuser = req.user.userId;
  try {
    const users = await USER.find({ _id: { $ne: loggedinuser } }).select(
      "username profileimage lastseen isonline about PhoneNumber PhoneSuffix"
    ).lean();
    const userwithconversation = await Promise.all(users.map(async (user) => {
      const conversation = await conversationtable.findOne({
        participants: {
          $all: [loggedinuser, user?._id]
        }
      }).populate({ path: "lastmessage", select: "content createdAt sender and receiver" }).lean();
      return {
        ...user,
        conversation: conversation || null
      }
    })
    )
    return response(res, 200, "user retrived succesfully", userwithconversation);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
}

module.exports = {
  sendotp,
  verifyotp,
  updateprofile,
  logout,
  checkauthenticate,
  getalluser
}