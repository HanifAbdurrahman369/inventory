const db = require('../config/database');

// DASHBOARD SUMMARY
const dashboard = (req, res) => {
  const queries = {
    totalItems:      'SELECT COUNT(*) AS count FROM items',
    totalValue:      'SELECT SUM(stock * price) AS value FROM items',
    lowStock:        'SELECT COUNT(*) AS count FROM items WHERE stock <= min_stock',
    totalCategories: 'SELECT COUNT(*) AS count FROM categories',
    todayIn:         'SELECT COALESCE(SUM(quantity),0) AS total FROM stock_in WHERE DATE(created_at) = CURDATE()',
    todayOut:        'SELECT COALESCE(SUM(quantity),0) AS total FROM stock_out WHERE DATE(created_at) = CURDATE()'
  };

  const results = {};
  const keys    = Object.keys(queries);
  let done      = 0;

  keys.forEach((key) => {
    db.query(queries[key], (err, rows) => {
      if (err) return res.status(500).json({ status: 'error', message: err.message });
      results[key] = Object.values(rows[0])[0];
      done++;
      if (done === keys.length) {
        res.status(200).json({
          status: 'success',
          data: {
            total_items:       results.totalItems,
            total_categories:  results.totalCategories,
            total_stock_value: parseFloat(results.totalValue || 0),
            low_stock_count:   results.lowStock,
            today_stock_in:    results.todayIn,
            today_stock_out:   results.todayOut
          }
        });
      }
    });
  });
};

// BARANG STOK MENIPIS
const lowStock = (req, res) => {
  const sql = `
    SELECT i.id, i.code, i.name, i.unit, i.stock, i.min_stock,
           c.name AS category, i.price,
           (i.min_stock - i.stock) AS shortage
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    WHERE i.stock <= i.min_stock
    ORDER BY shortage DESC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    res.status(200).json({
      status: 'success',
      message: results.length > 0 ? `${results.length} barang perlu segera direstok` : 'Semua stok aman',
      total: results.length,
      data: results
    });
  });
};

// LAPORAN STOK SEMUA BARANG
const stockReport = (req, res) => {
  const sql = `
    SELECT i.code, i.name, c.name AS category, i.unit,
           i.stock, i.min_stock, i.price,
           (i.stock * i.price) AS total_value,
           CASE WHEN i.stock <= i.min_stock THEN 'KRITIS' ELSE 'AMAN' END AS status
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    ORDER BY i.name ASC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });

    const totalValue = results.reduce((sum, r) => sum + parseFloat(r.total_value || 0), 0);
    res.status(200).json({
      status: 'success',
      summary: {
        total_items: results.length,
        total_inventory_value: totalValue
      },
      data: results
    });
  });
};

module.exports = { dashboard, lowStock, stockReport };