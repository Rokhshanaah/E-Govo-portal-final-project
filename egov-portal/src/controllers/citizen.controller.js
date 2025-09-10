import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, process.env.UPLOAD_DIR || 'uploads');
  },
  filename: function(req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random()*1E9);
    cb(null, unique + '-' + file.originalname);
  }
});
export const upload = multer({ storage });

export async function dashboard(req, res) {
  const services = await prisma.service.findMany({ include: { department: true } });
  const myRequests = await prisma.request.findMany({
    where: { citizenId: req.session.user.id },
    include: { service: true, department: true },
    orderBy: { createdAt: 'desc' }
  });
  const notifications = await prisma.notification.findMany({ 
    where: { userId: req.session.user.id, read: false },
    orderBy: { createdAt: 'desc' }, take: 5
  });
  res.render('citizen/dashboard', { services, myRequests, notifications });
}

export async function applyPage(req, res) {
  const service = await prisma.service.findUnique({ where: { id: req.params.serviceId }, include: { department: true } });
  res.render('citizen/apply', { service });
}

export async function submitRequest(req, res) {
  const { serviceId, details } = req.body;
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  const reqRec = await prisma.request.create({
    data: {
      citizenId: req.session.user.id,
      serviceId,
      departmentId: service.departmentId,
      details,
      feeSnapshot: service.fee
    }
  });
  // save documents
  for (const f of req.files || []) {
    await prisma.document.create({
      data: {
        requestId: reqRec.id,
        filename: f.filename,
        originalname: f.originalname,
        mimetype: f.mimetype,
        path: f.path
      }
    });
  }
  await prisma.notification.create({
    data: { userId: req.session.user.id, message: `Your request ${reqRec.id} was submitted.` }
  });
  req.flash('success', 'Request submitted.');
  res.redirect('/citizen/dashboard');
}

export async function myRequests(req, res) {
  const { q, status } = req.query;
  const where = { citizenId: req.session.user.id };
  if (status) where.status = status;
  const list = await prisma.request.findMany({
    where,
    include: { service: true, department: true },
    orderBy: { createdAt: 'desc' }
  });
  res.render('citizen/myRequests', { list });
}
