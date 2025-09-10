import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

export async function showLogin(req, res) {
  res.render('auth/login');
}

export async function showRegister(req, res) {
  res.render('auth/register');
}

export async function register(req, res) {
  try {
    const { name, email, password, nationalId } = req.body;
    const hash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { name, email, password: hash, nationalId, role: 'CITIZEN' }
    });
    req.flash('success', 'Account created. Please login.');
    res.redirect('/auth/login');
  } catch (e) {
    console.error(e);
    req.flash('error', 'Registration failed.');
    res.redirect('/auth/register');
  }
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) { req.flash('error','Invalid credentials'); return res.redirect('/auth/login'); }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) { req.flash('error','Invalid credentials'); return res.redirect('/auth/login'); }
  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role, departmentId: user.departmentId };
  res.redirect('/');
}

export function logout(req, res) {
  req.session.destroy(()=> res.redirect('/auth/login'));
}
