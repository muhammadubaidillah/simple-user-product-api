const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
} = require("../validators/authValidator");

router.post("/register", registerValidator, validate, authController.register);
router.post("/login", loginValidator, validate, authController.login);
router.post(
  "/refresh",
  refreshTokenValidator,
  validate,
  authController.refresh
);
router.post("/logout", authenticate, authController.logout);

module.exports = router;
