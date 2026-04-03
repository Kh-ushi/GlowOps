const { getData, clearData, getCategories } = require('../services/dataStore');
const response = require('../utils/responseHelper');

async function getProducts(req, res, next) {
  try {
    const { search, category, sort_by, sort_order } = req.query;

    let data = await getData();

    // Filter by search (product name)
    if (search) {
      const term = search.toLowerCase();
      data = data.filter((d) => d.productName.toLowerCase().includes(term));
    }

    // Filter by category
    if (category && category !== 'all') {
      data = data.filter((d) => d.category === category);
    }

    // Sort
    if (sort_by) {
      const dir = sort_order === 'desc' ? -1 : 1;
      data = [...data].sort((a, b) => {
        const aVal = a[sort_by] ?? a[toCamelCase(sort_by)];
        const bVal = b[sort_by] ?? b[toCamelCase(sort_by)];
        if (typeof aVal === 'number' && typeof bVal === 'number') return (aVal - bVal) * dir;
        return String(aVal || '').localeCompare(String(bVal || '')) * dir;
      });
    }

    const categories = await getCategories();

    return response.success(res, {
      products: data,
      categories,
      total: data.length,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteProducts(req, res, next) {
  try {
    const deleted = await clearData();
    return response.success(res, { message: 'All data cleared', deleted });
  } catch (err) {
    next(err);
  }
}

function toCamelCase(str) {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

module.exports = { getProducts, deleteProducts };
