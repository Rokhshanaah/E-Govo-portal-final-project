import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

export async function dashboard(req, res) {
  const [deptCount, serviceCount, reqCount, approvedCount] = await Promise.all([
    prisma.department.count(),
    prisma.service.count(),
    prisma.request.count(),
    prisma.request.count({ where: { status: 'APPROVED' } })
  ]);
  const fees = await prisma.request.aggregate({ _sum: { feeSnapshot: true }, where: { paid: true } });
  res.render('admin/dashboard', { stats: { deptCount, serviceCount, reqCount, approvedCount, totalFees: fees._sum.feeSnapshot || 0 } });
}

export async function departmentsPage(req, res) {
  const departments = await prisma.department.findMany({ orderBy: { name: 'asc' } });
  res.render('admin/departments', { departments });
}

export async function createDepartment(req, res) {
  await prisma.department.create({ data: { name: req.body.name, description: req.body.description } });
  req.flash('success', 'Department created.');
  res.redirect('/admin/departments');
}

export async function servicesPage(req, res) {
  const [services, departments] = await Promise.all([
    prisma.service.findMany({ include: { department: true }, orderBy: { createdAt: 'desc' } }),
    prisma.department.findMany({ orderBy: { name: 'asc' } })
  ]);
  res.render('admin/services', { services, departments });
}

export async function createService(req, res) {
  const { name, description, fee, departmentId } = req.body;
  await prisma.service.create({ data: { name, description, fee: parseFloat(fee || 0), departmentId } });
  req.flash('success', 'Service created.');
  res.redirect('/admin/services');
}

export async function usersPage(req, res) {
  const [users, departments] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.department.findMany({ orderBy: { name: 'asc' } })
  ]);
  res.render('admin/users', { users, departments });
}

export async function createOfficer(req, res) {
  const { name, email, password, departmentId } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email, password: hash, role: 'OFFICER', departmentId } });
  req.flash('success', 'Officer created.');
  res.redirect('/admin/users');
}

export async function reportsPage(req, res) {
  // basic statistics per department
  const departments = await prisma.department.findMany();
  const report = [];
  for (const d of departments) {
    const total = await prisma.request.count({ where: { departmentId: d.id } });
    const approved = await prisma.request.count({ where: { departmentId: d.id, status: 'APPROVED' } });
    const rejected = await prisma.request.count({ where: { departmentId: d.id, status: 'REJECTED' } });
    const sum = await prisma.request.aggregate({ _sum: { feeSnapshot: true }, where: { departmentId: d.id, paid: true } });
    report.push({ dept: d, total, approved, rejected, fees: sum._sum.feeSnapshot || 0 });
  }
  res.render('admin/reports', { report });
}
