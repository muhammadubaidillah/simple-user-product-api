const jwt = require("jsonwebtoken");
const jwtConfig = require("../config/jwt");
const { error } = require("../utils/response");
const { buildUnauthenticatedLinks } = require("../utils/hateoas");

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return error(res, 401, "Authentication required", [
      {
        message: "You must be logged in to perform this action",
        _links: buildUnauthenticatedLinks(),
      },
    ]);
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, jwtConfig.secret);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return error(res, 401, "Token expired", [
        {
          message: "Your session has expired. Please refresh your token",
          _links: {
            refresh: {
              href: "/api/auth/refresh",
              method: "POST",
            },
            login: {
              href: "/api/auth/login",
              method: "POST",
            },
          },
        },
      ]);
    }
    return error(res, 401, "Invalid token", [
      {
        message: "Authentication token is invalid",
        _links: buildUnauthenticatedLinks(),
      },
    ]);
  }
}

function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, jwtConfig.secret);
    req.user = decoded;
  } catch (err) {
    req.user = null;
  }

  next();
}

module.exports = {
  authenticate,
  optionalAuthenticate,
};
