const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { csrfProtect } = require('../middleware/csrfMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { registerSchema, loginSchema } = require('../utils/validators');

const router = express.Router();

router.get('/csrf-token', authController.getCsrfToken);
router.post('/register', csrfProtect, validate(registerSchema), authController.register);
router.post('/login', csrfProtect, validate(loginSchema), authController.login);
router.post('/logout', csrfProtect, authController.logout);
router.get('/me', protect, authController.getMe);

module.exports = router;
