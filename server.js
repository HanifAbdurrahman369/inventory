require('dotenv').config();
const express        = require('express');
const authRoutes     = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const itemRoutes     = require('./routes/itemRoutes');
const stockRoutes    = require('./routes/stockRoutes');
const reportRoutes   = require('./routes/reportRoutes');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',       authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items',      itemRoutes);
app.use('/api/stock',      stockRoutes);
app.use('/api/reports',    reportRoutes);

app.get('/', (req, res) => {
  res.status(200).json({
    status:  'success',
    message: 'Inventory Management API is running!',
    version: '1.0.0',
    endpoints: {
      auth:       'POST /api/auth/register | POST /api/auth/login',
      categories: 'GET|POST /api/categories | PUT|DELETE /api/categories/:id',
      items:      'GET|POST /api/items | GET|PUT|DELETE /api/items/:id',
      stock:      'POST /api/stock/in | POST /api/stock/out | GET /api/stock/history/in | GET /api/stock/history/out',
      reports:    'GET /api/reports/dashboard | GET /api/reports/low-stock | GET /api/reports/stock'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Endpoint tidak ditemukan' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});