const { Router } = require('express');
const router = Router();
const chatcontroller = require('../controllers/chatcontroller');
const { checkforauthenticationcookie } = require('../middlewarres/authentication');
const { upload } = require('../config/cloudinaryconfig');

router.get('/conversations', checkforauthenticationcookie("auth_token"), chatcontroller.getconversation)
router.get('/conversation/:conversationId/messages', checkforauthenticationcookie("auth_token"), chatcontroller.getmessage)

router.post('/sendmessage', checkforauthenticationcookie("auth_token"), upload.single("files"), chatcontroller.sendmessage)

router.put('/messages/read', checkforauthenticationcookie("auth_token"), chatcontroller.markAsRead)
router.delete('/messages/:messagesId', checkforauthenticationcookie("auth_token"), chatcontroller.deletemessage)

module.exports = router;