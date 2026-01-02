const pool = require("../config/database");

async function createProduct(productData, userId) {
  const { name, description, price, stock = 0 } = productData;

  const query = `
    INSERT INTO products (name, description, price, stock, user_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, description, price, stock, user_id, created_at, updated_at
  `;

  const result = await pool.query(query, [
    name,
    description,
    price,
    stock,
    userId,
  ]);
  return result.rows[0];
}

async function findProductById(id, includeDeleted = false) {
  let query = `
    SELECT id, name, description, price, stock, user_id, created_at, updated_at, deleted_at, deleted_by
    FROM products
    WHERE id = $1
  `;

  if (!includeDeleted) {
    query += " AND deleted_at IS NULL";
  }

  const result = await pool.query(query, [id]);
  return result.rows[0];
}

async function findAllProducts(options = {}) {
  const {
    take = 10,
    skip = 0,
    search,
    user_id,
    includeDeleted = false,
  } = options;

  let query = `
    SELECT id, name, description, price, stock, user_id, created_at, updated_at, deleted_at, deleted_by
    FROM products
    WHERE 1=1
  `;

  const params = [];
  let paramCount = 1;

  if (!includeDeleted) {
    query += " AND deleted_at IS NULL";
  }

  if (search) {
    query += ` AND name ILIKE $${paramCount}`;
    params.push(`%${search}%`);
    paramCount++;
  }

  if (user_id) {
    query += ` AND user_id = $${paramCount}`;
    params.push(user_id);
    paramCount++;
  }

  query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${
    paramCount + 1
  }`;
  params.push(take, skip);

  const result = await pool.query(query, params);
  return result.rows;
}

async function countProducts(options = {}) {
  const { search, user_id, includeDeleted = false } = options;

  let query = "SELECT COUNT(*) FROM products WHERE 1=1";
  const params = [];
  let paramCount = 1;

  if (!includeDeleted) {
    query += " AND deleted_at IS NULL";
  }

  if (search) {
    query += ` AND name ILIKE $${paramCount}`;
    params.push(`%${search}%`);
    paramCount++;
  }

  if (user_id) {
    query += ` AND user_id = $${paramCount}`;
    params.push(user_id);
  }

  const result = await pool.query(query, params);
  return parseInt(result.rows[0].count);
}

async function updateProduct(id, productData) {
  const fields = [];
  const values = [];
  let paramCount = 1;

  if (productData.name !== undefined) {
    fields.push(`name = $${paramCount++}`);
    values.push(productData.name);
  }

  if (productData.description !== undefined) {
    fields.push(`description = $${paramCount++}`);
    values.push(productData.description);
  }

  if (productData.price !== undefined) {
    fields.push(`price = $${paramCount++}`);
    values.push(productData.price);
  }

  if (productData.stock !== undefined) {
    fields.push(`stock = $${paramCount++}`);
    values.push(productData.stock);
  }

  if (fields.length === 0) {
    return null;
  }

  values.push(id);

  const query = `
    UPDATE products
    SET ${fields.join(", ")}
    WHERE id = $${paramCount} AND deleted_at IS NULL
    RETURNING id, name, description, price, stock, user_id, created_at, updated_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
}

async function softDeleteProduct(id, deletedBy) {
  const query = `
    UPDATE products
    SET deleted_at = CURRENT_TIMESTAMP, deleted_by = $1
    WHERE id = $2 AND deleted_at IS NULL
    RETURNING id
  `;

  const result = await pool.query(query, [deletedBy, id]);
  return result.rows[0];
}

module.exports = {
  createProduct,
  findProductById,
  findAllProducts,
  countProducts,
  updateProduct,
  softDeleteProduct,
};
