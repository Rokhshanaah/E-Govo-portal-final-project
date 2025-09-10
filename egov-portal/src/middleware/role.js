export function permit(...roles) {
  return (req, res, next) => {
    const user = req.session.user;
    if (!user) return res.redirect('/auth/login');
    if (!roles.includes(user.role)) return res.status(403).send('Forbidden');
    next();
  }
}
