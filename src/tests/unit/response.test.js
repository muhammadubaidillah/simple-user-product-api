const { success, error } = require("../../utils/response");

describe("Response Utils", () => {
  let res;

  beforeEach(() => {
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  describe("success", () => {
    it("should return success response with data", () => {
      const data = { id: 1, name: "Test" };

      success(res, 200, "Success message", data);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        code: 200,
        message: "Success message",
        data,
      });
    });

    it("should return success response without data", () => {
      success(res, 200, "Success message");

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        code: 200,
        message: "Success message",
        data: null,
      });
    });
  });

  describe("error", () => {
    it("should return error response with errors", () => {
      const errors = [{ field: "email", message: "Invalid email" }];

      error(res, 400, "Validation failed", errors);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        code: 400,
        message: "Validation failed",
        data: { errors },
      });
    });

    it("should return error response without errors", () => {
      error(res, 404, "Not found");

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        code: 404,
        message: "Not found",
        data: null,
      });
    });
  });
});
