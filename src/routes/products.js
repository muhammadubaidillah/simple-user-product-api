const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { authenticate, optionalAuthenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createProductValidator,
  updateProductValidator,
  getProductValidator,
  listProductsValidator,
} = require("../validators/productValidator");

router.get(
  "/",
  optionalAuthenticate,
  listProductsValidator,
  validate,
  productController.getProducts
);

router.get(
  "/:id",
  optionalAuthenticate,
  getProductValidator,
  validate,
  productController.getProductById
);

router.post(
  "/",
  authenticate,
  createProductValidator,
  validate,
  productController.createProduct
);

router.put(
  "/:id",
  authenticate,
  updateProductValidator,
  validate,
  productController.updateProduct
);

router.delete(
  "/:id",
  authenticate,
  getProductValidator,
  validate,
  productController.deleteProduct
);

module.exports = router;
