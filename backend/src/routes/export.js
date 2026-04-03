const { Router } = require('express');
const { exportData } = require('../controllers/exportController');
const { verifyToken, authorizeRoles } = require('../middlewares/auth');

const router = Router();

router.get('/', verifyToken, authorizeRoles('admin', 'viewer'), exportData);

module.exports = router;
