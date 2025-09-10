import express from 'express';
import { ensureAuth } from '../middleware/auth.js';
import { permit } from '../middleware/role.js';
import { dashboard, applyPage, submitRequest, myRequests, upload } from '../controllers/citizen.controller.js';
const router = express.Router();

router.get('/dashboard', ensureAuth, permit('CITIZEN'), dashboard);
router.get('/apply/:serviceId', ensureAuth, permit('CITIZEN'), applyPage);
router.post('/apply', ensureAuth, permit('CITIZEN'), upload.array('documents', 5), submitRequest);
router.get('/requests', ensureAuth, permit('CITIZEN'), myRequests);

export default router;
