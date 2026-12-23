const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {authorize}=require ('../middleware/uthorezation')


router.post('/register', register);
router.post('/login', login);
router.get('/me', protect,authorize('admin', 'user'), getMe);

module.exports = router;