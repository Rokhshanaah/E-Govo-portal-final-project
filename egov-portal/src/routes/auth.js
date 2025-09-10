import express from 'express';
import { showLogin, showRegister, register, login, logout } from '../controllers/auth.controller.js';
import { ensureGuest } from '../middleware/auth.js';
const router = express.Router();

router.get('/login', ensureGuest, showLogin);
router.get('/register', ensureGuest, showRegister);
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

export default router;
