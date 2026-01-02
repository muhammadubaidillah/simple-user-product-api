const jwt = require("jsonwebtoken");
const jwtConfig = require("../config/jwt");
const { hashPassword, comparePassword } = require("../utils/password");
const { success, error } = require("../utils/response");
const { buildAuthLinks } = require("../utils/hateoas");
const userRepository = require("../repositories/userRepository");

async function register(req, res, next) {
  try {
    const { email, password, name, role } = req.body;

    // Check if user exists
    const existingUser = await userRepository.findUserByEmail(email);
    if (existingUser) {
      return error(res, 409, "Email already registered", [
        {
          field: "email",
          message: "This email is already in use",
        },
      ]);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await userRepository.createUser({
      email,
      password: hashedPassword,
      name,
      role: role || "user",
    });

    // Generate tokens
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.accessExpiry }
    );

    const refreshToken = jwt.sign({ id: user.id }, jwtConfig.secret, {
      expiresIn: jwtConfig.refreshExpiry,
    });

    // Save refresh token
    await userRepository.updateRefreshToken(user.id, refreshToken);

    const responseData = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
      _links: buildAuthLinks(user),
    };

    return success(res, 201, "User registered successfully", responseData);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await userRepository.findUserByEmail(email);

    if (!user) {
      return error(res, 401, "Invalid credentials", [
        {
          message: "Email or password is incorrect",
        },
      ]);
    }

    // Check if user is deleted
    if (user.deleted_at) {
      return error(res, 403, "Account deactivated", [
        {
          message: "This account has been deactivated",
        },
      ]);
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return error(res, 401, "Invalid credentials", [
        {
          message: "Email or password is incorrect",
        },
      ]);
    }

    // Generate tokens
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.accessExpiry }
    );

    const refreshToken = jwt.sign({ id: user.id }, jwtConfig.secret, {
      expiresIn: jwtConfig.refreshExpiry,
    });

    // Save refresh token
    await userRepository.updateRefreshToken(user.id, refreshToken);

    const responseData = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
      _links: buildAuthLinks(user),
    };

    return success(res, 200, "Login successful", responseData);
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refresh_token } = req.body;

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refresh_token, jwtConfig.secret);
    } catch (err) {
      return error(res, 401, "Invalid refresh token", [
        {
          message: "Refresh token is invalid or expired",
          _links: {
            login: {
              href: "/api/auth/login",
              method: "POST",
            },
          },
        },
      ]);
    }

    // Find user by refresh token
    const user = await userRepository.findUserByRefreshToken(refresh_token);

    if (!user || user.id !== decoded.id) {
      return error(res, 401, "Invalid refresh token", [
        {
          message: "Refresh token not found or invalid",
        },
      ]);
    }

    // Generate new access token
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.accessExpiry }
    );

    const responseData = {
      access_token: accessToken,
      expires_in: 900,
      _links: {
        profile: {
          href: `/api/users/${user.id}`,
          method: "GET",
        },
        logout: {
          href: "/api/auth/logout",
          method: "POST",
        },
      },
    };

    return success(res, 200, "Token refreshed successfully", responseData);
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const userId = req.user.id;

    // Clear refresh token
    await userRepository.updateRefreshToken(userId, null);

    return success(res, 200, "Logout successful", {
      _links: {
        login: {
          href: "/api/auth/login",
          method: "POST",
        },
        register: {
          href: "/api/auth/register",
          method: "POST",
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
};
