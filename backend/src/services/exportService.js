const { getData, getCachedAnalysis } = require('../services/dataStore');
const { analyzeProducts } = require('../services/analysisService');

function generateCSV(data, type = 'data') {
  if (type === 'analysis') {
    return generateAnalysisCSV(data);
  }
  return generateDataCSV(data);
}

function generateDataCSV(products) {
  if (!products || products.length === 0) return '';
  const headers = ['Product Name', 'Category', 'Price', 'Sales', 'Stock', 'Date'];
  const rows = products.map((p) =>
    [escapeCsvField(p.productName), escapeCsvField(p.category), p.price, p.sales, p.stock, p.date].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

function generateAnalysisCSV(analysis) {
  const lines = [];
  lines.push('GlowOps Analysis Report');
  lines.push(`Generated,${new Date().toISOString()}`);
  lines.push('');
  lines.push('SUMMARY');
  lines.push(`Total Revenue,${analysis.totalRevenue}`);
  lines.push(`Best Category,${analysis.bestCategory}`);
  lines.push(`Best Category Sales,${analysis.bestCategorySales}`);
  lines.push(`Inventory Risk,${analysis.inventoryRisk}`);
  lines.push(`Total Products,${analysis.totalProducts}`);
  lines.push(`Total Categories,${analysis.totalCategories}`);
  lines.push('');
  lines.push('TOP 3 PRODUCTS');
  lines.push('Rank,Product Name,Category,Sales');
  analysis.topProducts.forEach((p, i) => {
    lines.push(`${i + 1},${escapeCsvField(p.productName)},${escapeCsvField(p.category)},${p.sales}`);
  });
  lines.push('');
  lines.push('CATEGORY SALES');
  lines.push('Category,Sales');
  analysis.categorySales.forEach((c) => {
    lines.push(`${escapeCsvField(c.category)},${c.sales}`);
  });
  lines.push('');
  lines.push('LOW STOCK ITEMS');
  lines.push('Product Name,Category,Stock');
  analysis.lowStockItems.forEach((p) => {
    lines.push(`${escapeCsvField(p.productName)},${escapeCsvField(p.category)},${p.stock}`);
  });
  return lines.join('\n');
}

function escapeCsvField(str) {
  if (!str) return '';
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

module.exports = { generateCSV };
