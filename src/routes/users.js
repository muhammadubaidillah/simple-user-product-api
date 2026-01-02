const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");
const validate = require("../middleware/validate");
const {
  updateUserValidator,
  getUserValidator,
  listUsersValidator,
} = require("../validators/userValidator");

router.get(
  "/",
  authenticate,
  authorize(["admin"]),
  listUsersValidator,
  validate,
  userController.getUsers
);

router.get(
  "/:id",
  authenticate,
  getUserValidator,
  validate,
  userController.getUserById
);

router.put(
  "/:id",
  authenticate,
  updateUserValidator,
  validate,
  userController.updateUser
);

router.delete(
  "/:id",
  authenticate,
  authorize(["admin"]),
  getUserValidator,
  validate,
  userController.deleteUser
);

module.exports = router;
