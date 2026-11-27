import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verifies the JWT and attaches req.user. Tokens carry role 'teacher', 'parent'
// or 'student'. A student token points at the PARENT's user id (students have
// no account), so req.user is always the parent document in student mode.
export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password -studentPin');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    req.user = user;
    req.role = decoded.role;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Role guard: restrict(['teacher']) etc.
export const restrict = (roles) => (req, res, next) =>
  roles.includes(req.role) ? next() : res.status(403).json({ message: 'Forbidden for this role' });
