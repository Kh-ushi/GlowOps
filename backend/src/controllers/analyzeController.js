const { getData, getCachedAnalysis, setCachedAnalysis } = require('../services/dataStore');
const { analyzeProducts } = require('../services/analysisService');
const response = require('../utils/responseHelper');

async function runAnalysis(req, res, next) {
  try {
    // Check cache first
    let analysis = getCachedAnalysis();

    if (!analysis) {
      const data = await getData();
      if (!data || data.length === 0) {
        return response.error(res, 'No data available for analysis. Upload a CSV first.', 400);
      }
      analysis = analyzeProducts(data);
      setCachedAnalysis(analysis);
    }

    return response.success(res, analysis);
  } catch (err) {
    next(err);
  }
}

module.exports = { runAnalysis };
