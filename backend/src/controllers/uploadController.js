const { parseCSVBuffer } = require('../utils/csvParser');
const { storeData, setCachedAnalysis } = require('../services/dataStore');
const { analyzeProducts } = require('../services/analysisService');
const response = require('../utils/responseHelper');

async function uploadCSV(req, res, next) {
  try {
    const { records, errors, totalRows } = await parseCSVBuffer(req.file.buffer);

    if (totalRows === 0) {
      return response.error(res, 'CSV file is empty', 400);
    }

    if (records.length === 0) {
      return response.error(res, 'No valid records found in CSV', 400, {
        detail: `${errors.length} row(s) had validation errors`,
        errors: errors.slice(0, 10),
      });
    }

    await storeData(records);

    const analysis = analyzeProducts(records);
    setCachedAnalysis(analysis);

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      io.emit('data_uploaded', {
        count: records.length,
        message: `${records.length} products uploaded`,
        uploadedBy: req.user?.email || 'unknown',
        timestamp: new Date().toISOString(),
      });
    }

    return response.success(res, {
      message: `Successfully processed ${records.length} records`,
      count: records.length,
      totalRows,
      skippedRows: errors.length,
      errors: errors.length > 0 ? errors.slice(0, 10) : undefined,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadCSV };
