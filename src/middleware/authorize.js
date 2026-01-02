const { error } = require("../utils/response");

function authorize(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 401, "Authentication required");
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return error(res, 403, "Access forbidden", [
        {
          message: "You do not have permission to perform this action",
        },
      ]);
    }

    next();
  };
}

function checkOwnership(resourceUserIdField = "user_id") {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 401, "Authentication required");
    }

    // Admin can access everything
    if (req.user.role === "admin") {
      return next();
    }

    // Check if user is the owner
    const resourceUserId = req.resource?.[resourceUserIdField];

    if (!resourceUserId) {
      return error(res, 404, "Resource not found");
    }

    if (resourceUserId !== req.user.id) {
      return error(res, 403, "Access forbidden", [
        {
          message: "You can only modify your own resources",
        },
      ]);
    }

    next();
  };
}

module.exports = {
  authorize,
  checkOwnership,
};
