const express        = require('express');
const router         = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { dashboard, lowStock, stockReport } = require('../controllers/reportController');

router.use(verifyToken);
router.get('/dashboard', dashboard);
router.get('/low-stock', lowStock);
router.get('/stock', stockReport);

module.exports = router;