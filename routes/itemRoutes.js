const express        = require('express');
const router         = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { getAll, getById, create, update, remove } = require('../controllers/itemController');

router.use(verifyToken);
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;