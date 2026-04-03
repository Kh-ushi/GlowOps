const { Readable } = require('stream');
const csvParser = require('csv-parser');

const REQUIRED_FIELDS = ['product_name', 'category', 'sales', 'stock'];

function normalizeHeader(header) {
  return header.trim().toLowerCase().replace(/\s+/g, '_');
}

function parseCSVBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const records = [];
    const errors = [];
    let rowIndex = 0;

    const stream = Readable.from(buffer.toString());

    stream
      .pipe(csvParser({ mapHeaders: ({ header }) => normalizeHeader(header) }))
      .on('data', (row) => {
        rowIndex++;
        const validation = validateRow(row, rowIndex);
        if (validation.valid) {
          records.push(validation.record);
        } else {
          errors.push(validation.error);
        }
      })
      .on('end', () => resolve({ records, errors, totalRows: rowIndex }))
      .on('error', (err) => reject(err));
  });
}

function validateRow(row, rowIndex) {
  const missing = REQUIRED_FIELDS.filter((f) => !row[f] || row[f].trim() === '');
  if (missing.length > 0) {
    return {
      valid: false,
      error: { row: rowIndex, message: `Missing fields: ${missing.join(', ')}` },
    };
  }

  const sales = parseFloat(row.sales);
  const stock = parseFloat(row.stock);
  const price = row.price !== undefined && row.price !== '' ? parseFloat(row.price) : sales;

  if (isNaN(sales)) {
    return { valid: false, error: { row: rowIndex, message: 'Invalid numeric value for sales' } };
  }
  if (isNaN(stock) || stock < 0) {
    return { valid: false, error: { row: rowIndex, message: 'Invalid numeric value for stock' } };
  }
  if (isNaN(price)) {
    return { valid: false, error: { row: rowIndex, message: 'Invalid numeric value for price' } };
  }

  return {
    valid: true,
    record: {
      productName: row.product_name.trim(),
      category: row.category.trim(),
      price: Math.round(price * 100) / 100,
      sales: Math.round(sales * 100) / 100,
      stock: Math.round(stock),
      date: row.date ? row.date.trim() : new Date().toISOString().slice(0, 10),
    },
  };
}

module.exports = { parseCSVBuffer };
