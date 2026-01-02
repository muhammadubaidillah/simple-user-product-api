const { body, param, query } = require("express-validator");

const createProductValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ min: 3, max: 255 })
    .withMessage("Product name must be between 3 and 255 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description must not exceed 1000 characters"),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ min: 0, max: 999999999.99 })
    .withMessage("Price must be between 0 and 999999999.99")
    .toFloat(),

  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer")
    .toInt(),
];

const updateProductValidator = [
  param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isUUID()
    .withMessage("Invalid product ID format"),

  body("name")
    .optional()
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage("Product name must be between 3 and 255 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description must not exceed 1000 characters"),

  body("price")
    .optional()
    .isFloat({ min: 0, max: 999999999.99 })
    .withMessage("Price must be between 0 and 999999999.99")
    .toFloat(),

  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer")
    .toInt(),
];

const getProductValidator = [
  param("id")
    .notEmpty()
    .withMessage("Product ID is required")
    .isUUID()
    .withMessage("Invalid product ID format"),
];

const listProductsValidator = [
  query("take")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Take must be between 1 and 100")
    .toInt(),

  query("skip")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Skip must be a non-negative integer")
    .toInt(),

  query("search")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Search term must be at least 2 characters"),

  query("user_id").optional().isUUID().withMessage("Invalid user ID format"),
];

module.exports = {
  createProductValidator,
  updateProductValidator,
  getProductValidator,
  listProductsValidator,
};
