const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const db     = require('../config/database');
require('dotenv').config();

const register = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { name, email, password, role } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ status: 'error', message: 'Name, email, password wajib diisi' });
  if (password.length < 6)
    return res.status(400).json({ status: 'error', message: 'Password minimal 6 karakter' });

  db.query('SELECT id FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (results.length > 0)
      return res.status(409).json({ status: 'error', message: 'Email sudah terdaftar' });

    const hashed  = bcrypt.hashSync(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'staff';
    db.query('INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)',
      [name, email, hashed, userRole], (err, result) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.status(201).json({
          status: 'success', message: 'Registrasi berhasil',
          data: { id: result.insertId, name, email, role: userRole }
        });
      });
  });
};

const login = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ status: 'error', message: 'Email dan password wajib diisi' });

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (results.length === 0 || !bcrypt.compareSync(password, results[0].password))
      return res.status(401).json({ status: 'error', message: 'Email atau password salah' });

    const user  = results[0];
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    res.status(200).json({
      status: 'success', message: 'Login berhasil',
      data: { id: user.id, name: user.name, email: user.email, role: user.role, token }
    });
  });
};

module.exports = { register, login };