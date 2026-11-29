const { Router } = require('express');
const router = Router();
const authcontroller = require('../controllers/auth');
const { upload } = require('../config/cloudinaryconfig');
const { checkforauthenticationcookie } = require('../middlewarres/authentication');

router.get('/logout', checkforauthenticationcookie("auth_token"), authcontroller.logout)
router.get('/checkauth', checkforauthenticationcookie("auth_token"), authcontroller.checkauthenticate)
router.get('/users', checkforauthenticationcookie("auth_token"), authcontroller.getalluser)

router.post('/sendotp', authcontroller.sendotp)
router.post('/verifyotp', authcontroller.verifyotp)

router.put('/updateprofile', checkforauthenticationcookie("auth_token"), upload.single('profileimage'), authcontroller.updateprofile)

module.exports = router;