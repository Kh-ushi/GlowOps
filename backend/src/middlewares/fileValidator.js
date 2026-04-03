const multer = require('multer');
const response = require('../utils/responseHelper');

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
      return cb(new Error('INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
});

function fileValidator(req, res, next) {
  const uploadSingle = upload.single('file');

  uploadSingle(req, res, (err) => {
    if (err) {
      if (err.message === 'INVALID_FILE_TYPE') {
        return response.error(res, 'Only CSV files are accepted', 400);
      }
      return next(err);
    }

    if (!req.file) {
      return response.error(res, 'No file provided', 400);
    }

    next();
  });
}

module.exports = fileValidator;
