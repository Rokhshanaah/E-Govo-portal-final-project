import express from 'express';
import { ensureAuth } from '../middleware/auth.js';
import { permit } from '../middleware/role.js';
import { dashboard, requestDetail, updateStatus } from '../controllers/officer.controller.js';
const router = express.Router();

router.get('/dashboard', ensureAuth, permit('OFFICER', 'DEPT_HEAD'), dashboard);
router.get('/requests/:id', ensureAuth, permit('OFFICER', 'DEPT_HEAD'), requestDetail);
router.post('/requests/:id/status', ensureAuth, permit('OFFICER', 'DEPT_HEAD'), updateStatus);

export default router;
