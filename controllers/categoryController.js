const db = require('../config/database');

const getAll = (req, res) => {
  db.query('SELECT * FROM categories ORDER BY name ASC', (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    res.status(200).json({ status: 'success', total: results.length, data: results });
  });
};

const create = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ status: 'error', message: 'Nama kategori wajib diisi' });

  db.query('INSERT INTO categories (name, description) VALUES (?,?)', [name, description || null], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ status: 'error', message: 'Kategori sudah ada' });
      return res.status(500).json({ status: 'error', message: err.message });
    }
    res.status(201).json({ status: 'success', message: 'Kategori berhasil ditambahkan',
      data: { id: result.insertId, name, description } });
  });
};

const update = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { id } = req.params;
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ status: 'error', message: 'Nama wajib diisi' });

  db.query('UPDATE categories SET name=?, description=? WHERE id=?', [name, description || null, id], (err, result) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (result.affectedRows === 0)
      return res.status(404).json({ status: 'error', message: 'Kategori tidak ditemukan' });
    res.status(200).json({ status: 'success', message: 'Kategori berhasil diupdate' });
  });
};

const remove = (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM categories WHERE id=?', [id], (err, result) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (result.affectedRows === 0)
      return res.status(404).json({ status: 'error', message: 'Kategori tidak ditemukan' });
    res.status(200).json({ status: 'success', message: 'Kategori berhasil dihapus' });
  });
};

module.exports = { getAll, create, update, remove };