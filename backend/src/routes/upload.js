const { Router } = require('express');
const fileValidator = require('../middlewares/fileValidator');
const { uploadCSV } = require('../controllers/uploadController');
const { validateUpload } = require('../controllers/validateController');
const { verifyToken, authorizeRoles } = require('../middlewares/auth');

const router = Router();

router.post('/', verifyToken, authorizeRoles('admin'), fileValidator, uploadCSV);
router.post('/validate', verifyToken, authorizeRoles('admin'), fileValidator, validateUpload);

module.exports = router;
