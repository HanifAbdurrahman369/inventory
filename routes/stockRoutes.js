const express        = require('express');
const router         = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { stockIn, stockOut, historyIn, historyOut } = require('../controllers/stockController');

router.use(verifyToken);
router.post('/in', stockIn);
router.post('/out', stockOut);
router.get('/history/in', historyIn);
router.get('/history/out', historyOut);

module.exports = router;