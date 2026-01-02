require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("../config/database");
const { hashPassword } = require("../utils/password");

async function runMigrations() {
  console.log("Running migrations...");

  const migrations = [
    "001_create_users_table.sql",
    "002_create_products_table.sql",
  ];

  for (const migration of migrations) {
    const filePath = path.join(__dirname, "migrations", migration);
    const sql = fs.readFileSync(filePath, "utf8");

    try {
      await pool.query(sql);
      console.log(`✓ Migration ${migration} completed`);
    } catch (error) {
      console.error(`✗ Migration ${migration} failed:`, error.message);
      throw error;
    }
  }
}

async function runSeeders() {
  console.log("\nRunning seeders...");

  try {
    // Check if data already exists
    const checkUsers = await pool.query("SELECT COUNT(*) FROM users");
    if (parseInt(checkUsers.rows[0].count) > 0) {
      console.log("Data already seeded. Skipping...");
      return;
    }

    // Seed users
    console.log("Seeding users...");

    const adminPassword = await hashPassword("Admin123!");
    const userPassword = await hashPassword("User123!");

    const users = await pool.query(
      `
      INSERT INTO users (email, password, name, role)
      VALUES 
        ('admin@test.com', $1, 'Admin User', 'admin'),
        ('john@test.com', $2, 'John Doe', 'user'),
        ('jane@test.com', $3, 'Jane Smith', 'user'),
        ('bob@test.com', $4, 'Bob Johnson', 'user')
      RETURNING id, email, role
    `,
      [adminPassword, userPassword, userPassword, userPassword]
    );

    console.log("✓ Users seeded");

    const adminId = users.rows[0].id;
    const johnId = users.rows[1].id;
    const janeId = users.rows[2].id;
    const bobId = users.rows[3].id;

    // Soft delete Bob
    await pool.query(
      "UPDATE users SET deleted_at = CURRENT_TIMESTAMP, deleted_by = $1 WHERE id = $2",
      [adminId, bobId]
    );

    // Seed products
    console.log("Seeding products...");

    const products = await pool.query(
      `
      INSERT INTO products (name, description, price, stock, user_id)
      VALUES 
        ('Laptop Dell XPS 13', 'High performance laptop for professionals', 15000000, 10, $1),
        ('iPhone 13 Pro', 'Latest iPhone with pro camera system', 12000000, 15, $1),
        ('Samsung Galaxy S22', 'Flagship Android smartphone', 9000000, 20, $1),
        ('Apple Watch Series 7', 'Advanced health and fitness tracker', 5000000, 30, $1),
        ('Nike Air Max', 'Comfortable running shoes', 1500000, 50, $2),
        ('Adidas Ultraboost', 'Premium athletic footwear', 2000000, 40, $2),
        ('Levis Jeans', 'Classic denim jeans', 800000, 60, $2),
        ('H&M T-Shirt', 'Casual cotton t-shirt', 200000, 100, $2),
        ('Indomie Goreng', 'Instant fried noodles', 3000, 500, $3),
        ('Mie Sedaap', 'Delicious instant noodles', 2500, 600, $3),
        ('Kopi Kapal Api', 'Indonesian coffee blend', 15000, 200, $3),
        ('Teh Pucuk Harum', 'Refreshing jasmine tea', 5000, 300, $3)
      RETURNING id, name, user_id
    `,
      [johnId, janeId, bobId]
    );

    console.log("✓ Products seeded");

    // Soft delete some products
    const iphone = products.rows.find((p) => p.name === "iPhone 13 Pro");
    const kopi = products.rows.find((p) => p.name === "Kopi Kapal Api");

    await pool.query(
      "UPDATE products SET deleted_at = CURRENT_TIMESTAMP, deleted_by = $1 WHERE id = $2",
      [johnId, iphone.id]
    );

    await pool.query(
      "UPDATE products SET deleted_at = CURRENT_TIMESTAMP, deleted_by = $1 WHERE id = $2",
      [adminId, kopi.id]
    );

    console.log("✓ Soft deletes applied");
    console.log("\n✓ All seeders completed successfully");
  } catch (error) {
    console.error("✗ Seeding failed:", error.message);
    throw error;
  }
}

async function init() {
  try {
    console.log("Initializing database...\n");

    await runMigrations();
    await runSeeders();

    console.log("\n✓ Database initialization completed successfully");
    console.log("\nDefault credentials:");
    console.log("Admin: admin@test.com / Admin123!");
    console.log("User: john@test.com / User123!");
    console.log("User: jane@test.com / User123!");

    process.exit(0);
  } catch (error) {
    console.error("\n✗ Database initialization failed");
    process.exit(1);
  }
}

init();
