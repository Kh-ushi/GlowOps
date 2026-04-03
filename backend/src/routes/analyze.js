const { Router } = require('express');
const { runAnalysis } = require('../controllers/analyzeController');
const { verifyToken, authorizeRoles } = require('../middlewares/auth');

const router = Router();

router.post('/', verifyToken, authorizeRoles('admin'), runAnalysis);

module.exports = router;
