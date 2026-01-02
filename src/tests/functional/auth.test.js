const request = require("supertest");
const app = require("../../../server");

describe("Auth Endpoints", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          email: `test${Date.now()}@example.com`,
          password: "Test123!",
          name: "Test User",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.code).toBe(201);
      expect(res.body.message).toBe("User registered successfully");
      expect(res.body.data).toHaveProperty("access_token");
      expect(res.body.data).toHaveProperty("refresh_token");
      expect(res.body.data.user).toHaveProperty("id");
      expect(res.body.data.user.email).toBeDefined();
    });

    it("should fail with invalid email", async () => {
      const res = await request(app).post("/api/auth/register").send({
        email: "invalid-email",
        password: "Test123!",
        name: "Test User",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.code).toBe(400);
    });

    it("should fail with short password", async () => {
      const res = await request(app).post("/api/auth/register").send({
        email: "test@example.com",
        password: "123",
        name: "Test User",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.code).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "john@test.com",
        password: "User123!",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.code).toBe(200);
      expect(res.body.message).toBe("Login successful");
      expect(res.body.data).toHaveProperty("access_token");
      expect(res.body.data).toHaveProperty("refresh_token");
    });

    it("should fail with invalid credentials", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "john@test.com",
        password: "WrongPassword",
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.code).toBe(401);
    });
  });
});
