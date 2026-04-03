const { Router } = require('express');
const fileValidator = require('../middlewares/fileValidator');
const { uploadCSV } = require('../controllers/uploadController');

const router = Router();

router.post('/', fileValidator, uploadCSV);

module.exports = router;
