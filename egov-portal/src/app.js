import express from 'express';
import session from 'express-session';
import flash from 'connect-flash';
import morgan from 'morgan';
import dotenv from 'dotenv';
import methodOverride from 'method-override';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(morgan('dev'));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
  resave: false,
  saveUninitialized: false
}));
app.use(flash());

// user in locals
app.use((req, res, next)=>{
  res.locals.user = req.session.user;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.appName = process.env.APP_NAME || 'E-Gov Portal';
  next();
});

// Routes
import authRoutes from './routes/auth.js';
import citizenRoutes from './routes/citizen.js';
import officerRoutes from './routes/officer.js';
import adminRoutes from './routes/admin.js';
import paymentRoutes from './routes/payment.js';

app.use('/auth', authRoutes);
app.use('/citizen', citizenRoutes);
app.use('/officer', officerRoutes);
app.use('/admin', adminRoutes);
app.use('/payments', paymentRoutes);

app.get('/', (req, res) => {
  if (!req.session.user) return res.render('auth/landing');
  const r = req.session.user.role;
  if (r === 'CITIZEN') return res.redirect('/citizen/dashboard');
  if (r === 'OFFICER' || r === 'DEPT_HEAD') return res.redirect('/officer/dashboard');
  if (r === 'ADMIN') return res.redirect('/admin/dashboard');
  res.send('Unknown role');
});

// 404
app.use((req,res)=> res.status(404).render('layouts/404'));
export deafult app;
