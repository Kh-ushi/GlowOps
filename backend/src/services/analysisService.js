const config = require('../config');

/**
 * Single-pass O(n) analysis over product data.
 * Computes: totalRevenue, categorySales, top3, lowStock, bestCategory, inventoryRisk
 */
function analyzeProducts(products) {
  if (!products || products.length === 0) return null;

  const threshold = config.lowStockThreshold;
  const categorySales = {};
  const lowStock = [];
  let totalRevenue = 0;

  // Single pass
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    totalRevenue += p.sales;

    // Category aggregation
    if (!categorySales[p.category]) {
      categorySales[p.category] = 0;
    }
    categorySales[p.category] += p.sales;

    // Low stock collection
    if (p.stock < threshold) {
      lowStock.push({
        productName: p.productName,
        category: p.category,
        stock: p.stock,
      });
    }
  }

  // Top 3 by sales — partial sort using a min-heap approach for O(n) with k=3
  const top3 = getTopK(products, 3, (a, b) => b.sales - a.sales);

  // Category sales as sorted array
  const categorySalesList = Object.entries(categorySales)
    .map(([category, sales]) => ({ category, sales: Math.round(sales * 100) / 100 }))
    .sort((a, b) => b.sales - a.sales);

  const bestCategory = categorySalesList[0] || { category: 'N/A', sales: 0 };

  // Sort low stock by stock ascending
  lowStock.sort((a, b) => a.stock - b.stock);

  // Inventory risk
  const riskRatio = products.length > 0 ? lowStock.length / products.length : 0;
  let inventoryRisk;
  if (riskRatio > 0.3) inventoryRisk = 'High';
  else if (riskRatio > 0.15) inventoryRisk = 'Medium';
  else inventoryRisk = 'Low';

  return {
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    bestCategory: bestCategory.category,
    bestCategorySales: bestCategory.sales,
    inventoryRisk,
    topProducts: top3.map((p) => ({
      productName: p.productName,
      category: p.category,
      sales: p.sales,
    })),
    lowStockItems: lowStock,
    categorySales: categorySalesList,
    totalProducts: products.length,
    totalCategories: categorySalesList.length,
    lowStockThreshold: threshold,
  };
}

/** Get top K elements efficiently */
function getTopK(arr, k, compareFn) {
  const result = arr.slice(0, k).sort(compareFn);
  for (let i = k; i < arr.length; i++) {
    if (compareFn(arr[i], result[k - 1]) < 0) {
      result[k - 1] = arr[i];
      // Re-sort the small array (k elements, so constant time for small k)
      result.sort(compareFn);
    }
  }
  return result;
}

module.exports = { analyzeProducts };
