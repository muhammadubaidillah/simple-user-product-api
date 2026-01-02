function success(res, statusCode, message, data = null) {
  return res.status(statusCode).json({
    code: statusCode,
    message,
    data,
  });
}

function error(res, statusCode, message, errors = null) {
  return res.status(statusCode).json({
    code: statusCode,
    message,
    data: errors ? { errors } : null,
  });
}

module.exports = {
  success,
  error,
};
