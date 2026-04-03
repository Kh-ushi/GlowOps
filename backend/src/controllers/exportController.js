const { getData, getCachedAnalysis } = require('../services/dataStore');
const { analyzeProducts } = require('../services/analysisService');
const { generateCSV } = require('../services/exportService');
const response = require('../utils/responseHelper');

async function exportData(req, res, next) {
  try {
    const { type = 'data' } = req.query; // 'data' or 'analysis'

    if (type === 'analysis') {
      let analysis = getCachedAnalysis();
      if (!analysis) {
        const data = await getData();
        if (!data || data.length === 0) {
          return response.error(res, 'No data available for export', 400);
        }
        analysis = analyzeProducts(data);
      }
      const csv = generateCSV(analysis, 'analysis');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="glowops-analysis-${Date.now()}.csv"`);
      return res.send(csv);
    }

    const data = await getData();
    if (!data || data.length === 0) {
      return response.error(res, 'No data available for export', 400);
    }
    const csv = generateCSV(data, 'data');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="glowops-data-${Date.now()}.csv"`);
    return res.send(csv);
  } catch (err) {
    next(err);
  }
}

module.exports = { exportData };
