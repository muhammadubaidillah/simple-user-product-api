const pool = require("../config/database");

async function createUser(userData) {
  const { email, password, name, role = "user" } = userData;

  const query = `
    INSERT INTO users (email, password, name, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, email, name, role, created_at
  `;

  const result = await pool.query(query, [email, password, name, role]);
  return result.rows[0];
}

async function findUserByEmail(email) {
  const query = `
    SELECT id, email, password, name, role, refresh_token, created_at, updated_at, deleted_at
    FROM users
    WHERE email = $1
  `;

  const result = await pool.query(query, [email]);
  return result.rows[0];
}

async function findUserById(id, includeDeleted = false) {
  let query = `
    SELECT id, email, name, role, created_at, updated_at, deleted_at, deleted_by
    FROM users
    WHERE id = $1
  `;

  if (!includeDeleted) {
    query += " AND deleted_at IS NULL";
  }

  const result = await pool.query(query, [id]);
  return result.rows[0];
}

async function findAllUsers(options = {}) {
  const { take = 10, skip = 0, search, includeDeleted = false } = options;

  let query = `
    SELECT id, email, name, role, created_at, updated_at, deleted_at, deleted_by
    FROM users
    WHERE 1=1
  `;

  const params = [];
  let paramCount = 1;

  if (!includeDeleted) {
    query += " AND deleted_at IS NULL";
  }

  if (search) {
    query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
    params.push(`%${search}%`);
    paramCount++;
  }

  query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${
    paramCount + 1
  }`;
  params.push(take, skip);

  const result = await pool.query(query, params);
  return result.rows;
}

async function countUsers(options = {}) {
  const { search, includeDeleted = false } = options;

  let query = "SELECT COUNT(*) FROM users WHERE 1=1";
  const params = [];
  let paramCount = 1;

  if (!includeDeleted) {
    query += " AND deleted_at IS NULL";
  }

  if (search) {
    query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
    params.push(`%${search}%`);
  }

  const result = await pool.query(query, params);
  return parseInt(result.rows[0].count);
}

async function updateUser(id, userData) {
  const fields = [];
  const values = [];
  let paramCount = 1;

  if (userData.email !== undefined) {
    fields.push(`email = $${paramCount++}`);
    values.push(userData.email);
  }

  if (userData.password !== undefined) {
    fields.push(`password = $${paramCount++}`);
    values.push(userData.password);
  }

  if (userData.name !== undefined) {
    fields.push(`name = $${paramCount++}`);
    values.push(userData.name);
  }

  if (userData.role !== undefined) {
    fields.push(`role = $${paramCount++}`);
    values.push(userData.role);
  }

  if (userData.refresh_token !== undefined) {
    fields.push(`refresh_token = $${paramCount++}`);
    values.push(userData.refresh_token);
  }

  if (fields.length === 0) {
    return null;
  }

  values.push(id);

  const query = `
    UPDATE users
    SET ${fields.join(", ")}
    WHERE id = $${paramCount} AND deleted_at IS NULL
    RETURNING id, email, name, role, created_at, updated_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0];
}

async function softDeleteUser(id, deletedBy) {
  const query = `
    UPDATE users
    SET deleted_at = CURRENT_TIMESTAMP, deleted_by = $1
    WHERE id = $2 AND deleted_at IS NULL
    RETURNING id
  `;

  const result = await pool.query(query, [deletedBy, id]);
  return result.rows[0];
}

async function updateRefreshToken(userId, refreshToken) {
  const query = `
    UPDATE users
    SET refresh_token = $1
    WHERE id = $2
    RETURNING id
  `;

  const result = await pool.query(query, [refreshToken, userId]);
  return result.rows[0];
}

async function findUserByRefreshToken(refreshToken) {
  const query = `
    SELECT id, email, name, role, refresh_token
    FROM users
    WHERE refresh_token = $1 AND deleted_at IS NULL
  `;

  const result = await pool.query(query, [refreshToken]);
  return result.rows[0];
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  findAllUsers,
  countUsers,
  updateUser,
  softDeleteUser,
  updateRefreshToken,
  findUserByRefreshToken,
};
