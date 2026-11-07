const twillo = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const serviceSid = process.env.TWILIO_SERVICE_SID;

const client = twillo(accountSid, authToken);

const sendVerificationCode = async (phoneNumber) => {
    try {
        console.log("Sending verification code to:", phoneNumber);
        if (!phoneNumber) {
            throw new Error("Phone number is required");
        }
        const response = await client.verify.v2.services(serviceSid).verifications.create({
            to: phoneNumber,
            channel: 'sms',
        });
        console.log("Verification code sent:", response);
        return response;
    } catch (error) {
        console.error("Error sending verification code:", error);
        throw error;
    }
}

const verifyotp = async (phoneNumber, otp) => {
    try {
        console.log("my otp:", phoneNumber, "with code:", otp);
        const response = await client.verify.v2.services(serviceSid).verificationChecks.create({
            to: phoneNumber,
            code: otp,
        });
        console.log("Verification response:", response);
        return response;
    } catch (error) {
        console.error("Error verifying OTP:", error);
        throw error;
    }
}

module.exports = {
    sendVerificationCode,
    verifyotp
}