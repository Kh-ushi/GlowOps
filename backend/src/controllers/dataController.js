const { getData, clearData, getCategories } = require('../services/dataStore');
const response = require('../utils/responseHelper');

async function getProducts(req, res, next) {
  try {
    const { search, category, sort_by, sort_order, page = '1', limit = '50' } = req.query;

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

    const total = data.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(500, parseInt(limit, 10) || 50));
    const totalPages = Math.ceil(total / limitNum);
    const offset = (pageNum - 1) * limitNum;
    const paginatedData = data.slice(offset, offset + limitNum);

    const categories = await getCategories();

    return response.success(res, {
      products: paginatedData,
      categories,
      total,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages,
        total,
      },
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
