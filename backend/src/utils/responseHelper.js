function success(res, data = {}, statusCode = 200) {
  return res.status(statusCode).json({ success: true, ...data });
}

function error(res, message, statusCode = 400, err = null) {
  const body = { success: false, message };
  if (err) body.error = typeof err === 'string' ? { detail: err } : { detail: err.message || String(err) };
  return res.status(statusCode).json(body);
}

module.exports = { success, error };
