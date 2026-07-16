const express = require("express");
const router = express.Router();

const categoryController = require("../controllers/category.controller");
const categoryValidator = require("../validators/category.validator");
const { verifyToken } = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/admin.middleware");

router.get("/", categoryController.getAllCategories);

router.get("/:id", categoryController.getCategoryById);

router.post(
    "/",
    verifyToken,
    isAdmin,
    categoryValidator.validateCategory,
    categoryController.createCategory
);

router.put(
    "/:id",
    verifyToken,
    isAdmin,
    categoryValidator.validateCategory,
    categoryController.updateCategory
);

router.delete(
    "/:id",
    verifyToken,
    isAdmin,
    categoryController.deleteCategory
);

module.exports = router;
