const { Router } = require('express');
const { getProducts, deleteProducts } = require('../controllers/dataController');
const { verifyToken, authorizeRoles } = require('../middlewares/auth');

const router = Router();

router.get('/', verifyToken, authorizeRoles('admin', 'viewer'), getProducts);
router.delete('/', verifyToken, authorizeRoles('admin'), deleteProducts);

module.exports = router;
