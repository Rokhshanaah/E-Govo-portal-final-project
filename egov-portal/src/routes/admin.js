import express from 'express';
import { ensureAuth } from '../middleware/auth.js';
import { permit } from '../middleware/role.js';
import { dashboard, departmentsPage, createDepartment, servicesPage, createService, usersPage, createOfficer, reportsPage } from '../controllers/admin.controller.js';
const router = express.Router();

router.get('/dashboard', ensureAuth, permit('ADMIN'), dashboard);

router.get('/departments', ensureAuth, permit('ADMIN'), departmentsPage);
router.post('/departments', ensureAuth, permit('ADMIN'), createDepartment);

router.get('/services', ensureAuth, permit('ADMIN'), servicesPage);
router.post('/services', ensureAuth, permit('ADMIN'), createService);

router.get('/users', ensureAuth, permit('ADMIN'), usersPage);
router.post('/users', ensureAuth, permit('ADMIN'), createOfficer);

router.get('/reports', ensureAuth, permit('ADMIN'), reportsPage);

export default router;
