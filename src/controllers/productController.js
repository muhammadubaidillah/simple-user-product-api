const { success, error } = require("../utils/response");
const {
  buildProductLinks,
  buildProductListLinks,
} = require("../utils/hateoas");
const productRepository = require("../repositories/productRepository");

async function getProducts(req, res, next) {
  try {
    const { take = 10, skip = 0, search, user_id } = req.query;
    const currentUser = req.user;

    const includeDeleted = currentUser && currentUser.role === "admin";

    const products = await productRepository.findAllProducts({
      take: parseInt(take),
      skip: parseInt(skip),
      search,
      user_id,
      includeDeleted,
    });

    const total = await productRepository.countProducts({
      search,
      user_id,
      includeDeleted,
    });

    const productsWithLinks = products.map((product) => {
      const productData = {
        id: product.id,
        name: product.name,
        description: product.description,
        price: parseFloat(product.price),
        stock: product.stock,
        created_at: product.created_at,
        updated_at: product.updated_at,
      };

      if (currentUser) {
        productData.user_id = product.user_id;
      }

      if (includeDeleted && product.deleted_at) {
        productData.is_deleted = true;
        productData.deleted_at = product.deleted_at;
        productData.deleted_by = product.deleted_by;
      }

      productData._links = buildProductLinks(product, currentUser);

      return productData;
    });

    const { links, pagination } = buildProductListLinks(
      req.query,
      total,
      currentUser
    );

    return success(res, 200, "Products retrieved successfully", {
      products: productsWithLinks,
      pagination,
      _links: links,
    });
  } catch (err) {
    next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    const includeDeleted = currentUser && currentUser.role === "admin";
    const product = await productRepository.findProductById(id, includeDeleted);

    if (!product) {
      return error(res, 404, "Product not found");
    }

    // Hide deleted products from non-admin
    if (product.deleted_at && (!currentUser || currentUser.role !== "admin")) {
      return error(res, 404, "Product not found");
    }

    const productData = {
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      stock: product.stock,
      created_at: product.created_at,
      updated_at: product.updated_at,
    };

    if (currentUser) {
      productData.user_id = product.user_id;
    }

    if (includeDeleted && product.deleted_at) {
      productData.is_deleted = true;
      productData.deleted_at = product.deleted_at;
      productData.deleted_by = product.deleted_by;
    }

    productData._links = buildProductLinks(product, currentUser);

    return success(res, 200, "Product retrieved successfully", productData);
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, description, price, stock } = req.body;
    const userId = req.user.id;

    const product = await productRepository.createProduct(
      {
        name,
        description,
        price,
        stock,
      },
      userId
    );

    const productData = {
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      stock: product.stock,
      user_id: product.user_id,
      created_at: product.created_at,
      updated_at: product.updated_at,
      _links: buildProductLinks(product, req.user),
    };

    return success(res, 201, "Product created successfully", productData);
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, price, stock } = req.body;
    const currentUser = req.user;

    // Check if product exists
    const existingProduct = await productRepository.findProductById(id);
    if (!existingProduct) {
      return error(res, 404, "Product not found");
    }

    // Check permission
    if (
      currentUser.role !== "admin" &&
      currentUser.id !== existingProduct.user_id
    ) {
      return error(res, 403, "Access forbidden", [
        {
          message: "You can only update your own products",
        },
      ]);
    }

    // Prepare update data
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;

    const updatedProduct = await productRepository.updateProduct(
      id,
      updateData
    );

    if (!updatedProduct) {
      return error(res, 400, "No fields to update");
    }

    const productData = {
      id: updatedProduct.id,
      name: updatedProduct.name,
      description: updatedProduct.description,
      price: parseFloat(updatedProduct.price),
      stock: updatedProduct.stock,
      user_id: updatedProduct.user_id,
      created_at: updatedProduct.created_at,
      updated_at: updatedProduct.updated_at,
      _links: buildProductLinks(updatedProduct, currentUser),
    };

    return success(res, 200, "Product updated successfully", productData);
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    // Check if product exists
    const product = await productRepository.findProductById(id);
    if (!product) {
      return error(res, 404, "Product not found");
    }

    // Check permission
    if (currentUser.role !== "admin" && currentUser.id !== product.user_id) {
      return error(res, 403, "Access forbidden", [
        {
          message: "You can only delete your own products",
        },
      ]);
    }

    // Soft delete
    const deleted = await productRepository.softDeleteProduct(
      id,
      currentUser.id
    );

    if (!deleted) {
      return error(res, 400, "Failed to delete product");
    }

    return success(res, 200, "Product deleted successfully", {
      id: deleted.id,
      _links: {
        products: {
          href: "/api/products",
          method: "GET",
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
