const { Router } = require('express');
const { getProducts, deleteProducts } = require('../controllers/dataController');

const router = Router();

router.get('/', getProducts);
router.delete('/', deleteProducts);

module.exports = router;
