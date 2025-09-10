import express from 'express';
import { ensureAuth } from '../middleware/auth.js';
import { fakeSuccess } from '../controllers/payment.controller.js';
const router = express.Router();

router.get('/fake/:requestId/success', ensureAuth, fakeSuccess);

export default router;
