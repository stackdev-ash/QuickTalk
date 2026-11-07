require('dotenv').config();
const JWT = require('jsonwebtoken');

function createtokenforuser(user) {
    const payload = {
        userId: user._id,
        email: user.email,
        profileimage: user.profileimage,
    };
    const token = JWT.sign(payload, process.env.JWT_SECRET, { expiresIn: '2 days' })
    return token;
}

function validatetoken(token) {
    const payload = JWT.verify(token, process.env.JWT_SECRET);
    return payload;
};

module.exports = {
    createtokenforuser,
    validatetoken,
};
