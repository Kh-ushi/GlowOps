const { parseCSVBuffer } = require('../utils/csvParser');
const response = require('../utils/responseHelper');

async function validateUpload(req, res, next) {
  try {
    const { records, errors, totalRows } = await parseCSVBuffer(req.file.buffer);

    const previewCount = parseInt(req.query.preview || '5', 10);

    return response.success(res, {
      dryRun: true,
      totalRows,
      validRows: records.length,
      invalidRows: errors.length,
      preview: records.slice(0, previewCount),
      errors: errors.slice(0, 20),
      summary: {
        categories: [...new Set(records.map((r) => r.category))],
        totalSales: records.reduce((sum, r) => sum + r.sales, 0),
        avgStock: records.length > 0 ? Math.round(records.reduce((sum, r) => sum + r.stock, 0) / records.length) : 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { validateUpload };
