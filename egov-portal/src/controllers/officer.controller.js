import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function dashboard(req, res) {
  const deptId = req.session.user.departmentId;
  const { status, name, start, end, serviceId } = req.query;
  const where = { departmentId: deptId };
  if (status) where.status = status;
  if (serviceId) where.serviceId = serviceId;
  if (start && end) {
    where.createdAt = { gte: new Date(start), lte: new Date(end) };
  }
  const requests = await prisma.request.findMany({
    where, include: { service: true, citizen: true },
    orderBy: { createdAt: 'desc' }
  });
  res.render('officer/dashboard', { requests });
}

export async function requestDetail(req, res) {
  const r = await prisma.request.findUnique({
    where: { id: req.params.id },
    include: { service: true, citizen: true, documents: true }
  });
  res.render('officer/requestDetail', { r });
}

export async function updateStatus(req, res) {
  const { action } = req.body; // approve/reject/under_review
  const statusMap = {
    approve: 'APPROVED',
    reject: 'REJECTED',
    review: 'UNDER_REVIEW'
  };
  const status = statusMap[action] || 'UNDER_REVIEW';
  const updated = await prisma.request.update({ where: { id: req.params.id }, data: { status } });
  await prisma.notification.create({
    data: { userId: updated.citizenId, message: `Your request ${updated.id} status changed to ${status}.` }
  });
  req.flash('success', 'Status updated.');
  res.redirect('/officer/dashboard');
}
