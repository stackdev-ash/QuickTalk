const { Router } = require('express');
const router = Router();
const authcontroller = require('../controllers/auth');


router.get('/logout', authcontroller.logout)
router.get('/checkauth', authcontroller.checkauthenticate)

router.post('/sendotp', authcontroller.sendotp)
router.post('/verifyotp', authcontroller.verifyotp)

module.exports = router;