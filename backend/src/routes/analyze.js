const { Router } = require('express');
const { runAnalysis } = require('../controllers/analyzeController');

const router = Router();

router.post('/', runAnalysis);

module.exports = router;
