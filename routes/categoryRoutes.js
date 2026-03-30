const express        = require('express');
const router         = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { getAll, create, update, remove } = require('../controllers/categoryController');

router.use(verifyToken);
router.get('/', getAll);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;