const categoryModel = require("../models/category.model");

exports.getAllCategories = async () => {
  return await categoryModel.getAllCategories();
};

exports.getCategoryById = async (categoryId) => {
  return await categoryModel.getCategoryById(categoryId);
};

exports.createCategory = async (data) => {

  const existing = await categoryModel.findByName(data.category_name);

  if (existing) {
    const error = new Error("Cette catégorie existe déjà.");
    error.statusCode = 409;
    throw error;
  }

  return await categoryModel.createCategory(data);
};

exports.updateCategory = async (categoryId, data) => {

  const category = await categoryModel.getCategoryById(categoryId);

  if (!category) {
    const error = new Error("Catégorie introuvable.");
    error.statusCode = 404;
    throw error;
  }

  const existing = await categoryModel.findByName(data.category_name);

  if (existing && existing.category_id != categoryId) {
    const error = new Error("Une catégorie porte déjà ce nom.");
    error.statusCode = 409;
    throw error;
  }

  return await categoryModel.updateCategory(categoryId, data);
};

exports.deleteCategory = async (categoryId) => {

  const category = await categoryModel.getCategoryById(categoryId);

  if (!category) {
    const error = new Error("Catégorie introuvable.");
    error.statusCode = 404;
    throw error;
  }

  return await categoryModel.deleteCategory(categoryId);
};
