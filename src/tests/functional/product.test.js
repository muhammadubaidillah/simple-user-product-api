const request = require("supertest");
const app = require("../../../server");

describe("Product Endpoints", () => {
  let userToken;
  let adminToken;

  beforeAll(async () => {
    // Login as user
    const userRes = await request(app).post("/api/auth/login").send({
      email: "john@test.com",
      password: "User123!",
    });
    userToken = userRes.body.data.access_token;

    // Login as admin
    const adminRes = await request(app).post("/api/auth/login").send({
      email: "admin@test.com",
      password: "Admin123!",
    });
    adminToken = adminRes.body.data.access_token;
  });

  describe("GET /api/products", () => {
    it("should get products as guest", async () => {
      const res = await request(app).get("/api/products");

      expect(res.statusCode).toBe(200);
      expect(res.body.code).toBe(200);
      expect(res.body.data).toHaveProperty("products");
      expect(res.body.data).toHaveProperty("pagination");
      expect(res.body.data).toHaveProperty("_links");
    });

    it("should support pagination", async () => {
      const res = await request(app).get("/api/products?take=5&skip=0");

      expect(res.statusCode).toBe(200);
      expect(res.body.data.pagination.take).toBe(5);
    });

    it("should support search", async () => {
      const res = await request(app).get("/api/products?search=laptop");

      expect(res.statusCode).toBe(200);
      expect(res.body.data.products.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("POST /api/products", () => {
    it("should create product as authenticated user", async () => {
      const res = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          name: "Test Product",
          description: "Test Description",
          price: 100000,
          stock: 10,
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.code).toBe(201);
      expect(res.body.data).toHaveProperty("id");
      expect(res.body.data.name).toBe("Test Product");
    });

    it("should fail without authentication", async () => {
      const res = await request(app).post("/api/products").send({
        name: "Test Product",
        price: 100000,
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.code).toBe(401);
    });

    it("should fail with invalid data", async () => {
      const res = await request(app)
        .post("/api/products")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          name: "Te",
          price: -100,
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.code).toBe(400);
    });
  });

  describe("GET /api/products/:id", () => {
    it("should get product detail as guest", async () => {
      const listRes = await request(app).get("/api/products");
      const productId = listRes.body.data.products[0].id;

      const res = await request(app).get(`/api/products/${productId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveProperty("id");
      expect(res.body.data).toHaveProperty("_links");
    });
  });
});
