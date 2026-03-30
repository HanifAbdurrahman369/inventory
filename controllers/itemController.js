const db = require('../config/database');

const getAll = (req, res) => {
  const sql = `
    SELECT i.*, c.name AS category_name,
           CASE WHEN i.stock <= i.min_stock THEN true ELSE false END AS low_stock
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    ORDER BY i.name ASC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    res.status(200).json({ status: 'success', total: results.length, data: results });
  });
};

const getById = (req, res) => {
  const sql = `
    SELECT i.*, c.name AS category_name,
           CASE WHEN i.stock <= i.min_stock THEN true ELSE false END AS low_stock
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    WHERE i.id = ?`;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (results.length === 0)
      return res.status(404).json({ status: 'error', message: 'Barang tidak ditemukan' });
    res.status(200).json({ status: 'success', data: results[0] });
  });
};

const create = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { category_id, code, name, unit, stock, min_stock, price } = req.body;
  if (!code || !name || !unit)
    return res.status(400).json({ status: 'error', message: 'Kode, nama, dan satuan wajib diisi' });

  const sql = 'INSERT INTO items (category_id, code, name, unit, stock, min_stock, price) VALUES (?,?,?,?,?,?,?)';
  db.query(sql, [category_id || null, code, name, unit, stock || 0, min_stock || 5, price || 0], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ status: 'error', message: 'Kode barang sudah digunakan' });
      return res.status(500).json({ status: 'error', message: err.message });
    }
    res.status(201).json({ status: 'success', message: 'Barang berhasil ditambahkan',
      data: { id: result.insertId, code, name, unit, stock: stock || 0 } });
  });
};

const update = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { id } = req.params;
  const { category_id, code, name, unit, min_stock, price } = req.body;
  if (!code || !name || !unit)
    return res.status(400).json({ status: 'error', message: 'Kode, nama, dan satuan wajib diisi' });

  const sql = 'UPDATE items SET category_id=?, code=?, name=?, unit=?, min_stock=?, price=? WHERE id=?';
  db.query(sql, [category_id || null, code, name, unit, min_stock || 5, price || 0, id], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ status: 'error', message: 'Kode barang sudah digunakan' });
      return res.status(500).json({ status: 'error', message: err.message });
    }
    if (result.affectedRows === 0)
      return res.status(404).json({ status: 'error', message: 'Barang tidak ditemukan' });
    res.status(200).json({ status: 'success', message: 'Barang berhasil diupdate' });
  });
};

const remove = (req, res) => {
  db.query('DELETE FROM items WHERE id=?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (result.affectedRows === 0)
      return res.status(404).json({ status: 'error', message: 'Barang tidak ditemukan' });
    res.status(200).json({ status: 'success', message: 'Barang berhasil dihapus' });
  });
};

module.exports = { getAll, getById, create, update, remove };