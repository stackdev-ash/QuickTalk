const { Router } = require('express');
const router = Router();
const chatcontroller = require('../controllers/chatcontroller');
const { checkforauthenticationcookie } = require('../middlewarres/authentication');
const { upload } = require('../config/cloudinaryconfig');

router.post('/sendmessage', checkforauthenticationcookie("auth_token"), upload.single("files"), chatcontroller.sendmessage)

module.exports = router;