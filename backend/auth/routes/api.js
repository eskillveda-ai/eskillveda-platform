// In api.js

const {Router} = require("express");
// IMPORT THE NEW FUNCTIONS
const { handleSignup, handleLogin, handleUpdateProfile, verifyToken, handleSocialLogin } = require("../controller/userController");
const router = Router();

router.get('/', (req, res) => res.json({ status: 'online', service: 'auth', version: '1.0.0' }));
router.post('/signup', handleSignup);
router.post('/login', handleLogin);
router.post('/social-login', handleSocialLogin);

// ==========================================================
// ==                  NEW PROTECTED ROUTE                 ==
// ==========================================================
// This route will first run verifyToken. If it succeeds, it will run handleUpdateProfile.
router.put('/profile', verifyToken, handleUpdateProfile);


module.exports = router;