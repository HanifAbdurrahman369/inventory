const db = require('../config/database');

// BARANG MASUK
const stockIn = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { item_id, quantity, supplier, notes } = req.body;
  const user_id = req.user.id;

  if (!item_id || !quantity || quantity <= 0)
    return res.status(400).json({ status: 'error', message: 'item_id dan quantity (> 0) wajib diisi' });

  // Cek barang ada
  db.query('SELECT id, name, stock FROM items WHERE id=?', [item_id], (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (results.length === 0)
      return res.status(404).json({ status: 'error', message: 'Barang tidak ditemukan' });

    const item      = results[0];
    const newStock  = item.stock + parseInt(quantity);

    // Update stok
    db.query('UPDATE items SET stock=? WHERE id=?', [newStock, item_id], (err) => {
      if (err) return res.status(500).json({ status: 'error', message: err.message });

      // Catat transaksi masuk
      db.query(
        'INSERT INTO stock_in (item_id, user_id, quantity, supplier, notes) VALUES (?,?,?,?,?)',
        [item_id, user_id, quantity, supplier || null, notes || null],
        (err, result) => {
          if (err) return res.status(500).json({ status: 'error', message: err.message });
          res.status(201).json({
            status: 'success', message: 'Barang masuk berhasil dicatat',
            data: {
              transaction_id: result.insertId,
              item: item.name,
              quantity_in:   parseInt(quantity),
              stock_before:  item.stock,
              stock_after:   newStock,
              supplier:      supplier || '-'
            }
          });
        }
      );
    });
  });
};

// BARANG KELUAR
const stockOut = (req, res) => {
  if (!req.body) return res.status(400).json({ status: 'error', message: 'Body kosong' });
  const { item_id, quantity, recipient, notes } = req.body;
  const user_id = req.user.id;

  if (!item_id || !quantity || quantity <= 0)
    return res.status(400).json({ status: 'error', message: 'item_id dan quantity (> 0) wajib diisi' });

  db.query('SELECT id, name, stock FROM items WHERE id=?', [item_id], (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (results.length === 0)
      return res.status(404).json({ status: 'error', message: 'Barang tidak ditemukan' });

    const item = results[0];
    if (parseInt(quantity) > item.stock)
      return res.status(400).json({ status: 'error', message: `Stok tidak mencukupi. Stok saat ini: ${item.stock}` });

    const newStock = item.stock - parseInt(quantity);

    db.query('UPDATE items SET stock=? WHERE id=?', [newStock, item_id], (err) => {
      if (err) return res.status(500).json({ status: 'error', message: err.message });

      db.query(
        'INSERT INTO stock_out (item_id, user_id, quantity, recipient, notes) VALUES (?,?,?,?,?)',
        [item_id, user_id, quantity, recipient || null, notes || null],
        (err, result) => {
          if (err) return res.status(500).json({ status: 'error', message: err.message });
          res.status(201).json({
            status: 'success', message: 'Barang keluar berhasil dicatat',
            data: {
              transaction_id: result.insertId,
              item:          item.name,
              quantity_out:  parseInt(quantity),
              stock_before:  item.stock,
              stock_after:   newStock,
              recipient:     recipient || '-',
              low_stock_warning: newStock <= 5 ? true : false
            }
          });
        }
      );
    });
  });
};

// RIWAYAT BARANG MASUK
const historyIn = (req, res) => {
  const sql = `
    SELECT si.id, i.code, i.name AS item_name, i.unit,
           si.quantity, si.supplier, si.notes, u.name AS recorded_by, si.created_at
    FROM stock_in si
    JOIN items i ON si.item_id = i.id
    JOIN users u ON si.user_id = u.id
    ORDER BY si.created_at DESC LIMIT 50`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    res.status(200).json({ status: 'success', total: results.length, data: results });
  });
};

// RIWAYAT BARANG KELUAR
const historyOut = (req, res) => {
  const sql = `
    SELECT so.id, i.code, i.name AS item_name, i.unit,
           so.quantity, so.recipient, so.notes, u.name AS recorded_by, so.created_at
    FROM stock_out so
    JOIN items i ON so.item_id = i.id
    JOIN users u ON so.user_id = u.id
    ORDER BY so.created_at DESC LIMIT 50`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    res.status(200).json({ status: 'success', total: results.length, data: results });
  });
};

module.exports = { stockIn, stockOut, historyIn, historyOut };