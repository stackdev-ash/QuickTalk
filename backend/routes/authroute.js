const { Router } = require('express');
const router = Router();
const authcontroller = require('../controllers/auth');
const { checkforauthenticationcookie } = require('../middlewarres/authentication');

router.get('/logout', checkforauthenticationcookie("auth_token"), authcontroller.logout)
router.get('/checkauth', checkforauthenticationcookie("auth_token"), authcontroller.checkauthenticate)

router.post('/sendotp', authcontroller.sendotp)
router.post('/verifyotp', authcontroller.verifyotp)

module.exports = router;