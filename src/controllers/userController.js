const { hashPassword } = require("../utils/password");
const { success, error } = require("../utils/response");
const { buildUserLinks, buildUserListLinks } = require("../utils/hateoas");
const userRepository = require("../repositories/userRepository");

async function getUsers(req, res, next) {
  try {
    const { take = 10, skip = 0, search } = req.query;
    const currentUser = req.user;

    const includeDeleted = currentUser.role === "admin";

    const users = await userRepository.findAllUsers({
      take: parseInt(take),
      skip: parseInt(skip),
      search,
      includeDeleted,
    });

    const total = await userRepository.countUsers({
      search,
      includeDeleted,
    });

    const usersWithLinks = users.map((user) => {
      const userData = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        created_at: user.created_at,
        updated_at: user.updated_at,
      };

      if (includeDeleted && user.deleted_at) {
        userData.is_deleted = true;
        userData.deleted_at = user.deleted_at;
        userData.deleted_by = user.deleted_by;
      }

      userData._links = buildUserLinks(user, currentUser);

      return userData;
    });

    const { links, pagination } = buildUserListLinks(
      req.query,
      total,
      currentUser
    );

    return success(res, 200, "Users retrieved successfully", {
      users: usersWithLinks,
      pagination,
      _links: links,
    });
  } catch (err) {
    next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    // Check permission
    if (currentUser.role !== "admin" && currentUser.id !== id) {
      return error(res, 403, "Access forbidden", [
        {
          message: "You can only view your own profile",
        },
      ]);
    }

    const includeDeleted = currentUser.role === "admin";
    const user = await userRepository.findUserById(id, includeDeleted);

    if (!user) {
      return error(res, 404, "User not found");
    }

    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    if (includeDeleted && user.deleted_at) {
      userData.is_deleted = true;
      userData.deleted_at = user.deleted_at;
      userData.deleted_by = user.deleted_by;
    }

    userData._links = buildUserLinks(user, currentUser);

    return success(res, 200, "User retrieved successfully", userData);
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const currentUser = req.user;
    const { email, password, name, role } = req.body;

    // Check permission
    if (currentUser.role !== "admin" && currentUser.id !== id) {
      return error(res, 403, "Access forbidden", [
        {
          message: "You can only update your own profile",
        },
      ]);
    }

    // Check if user exists
    const existingUser = await userRepository.findUserById(id);
    if (!existingUser) {
      return error(res, 404, "User not found");
    }

    // Prepare update data
    const updateData = {};

    if (email) {
      // Check if email is already taken
      const emailExists = await userRepository.findUserByEmail(email);
      if (emailExists && emailExists.id !== id) {
        return error(res, 409, "Email already in use", [
          {
            field: "email",
            message: "This email is already registered",
          },
        ]);
      }
      updateData.email = email;
    }

    if (password) {
      updateData.password = await hashPassword(password);
    }

    if (name) {
      updateData.name = name;
    }

    // Only admin can change role
    if (role && currentUser.role === "admin") {
      updateData.role = role;
    }

    const updatedUser = await userRepository.updateUser(id, updateData);

    if (!updatedUser) {
      return error(res, 400, "No fields to update");
    }

    const userData = {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
      created_at: updatedUser.created_at,
      updated_at: updatedUser.updated_at,
      _links: buildUserLinks(updatedUser, currentUser),
    };

    return success(res, 200, "User updated successfully", userData);
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    // Check if user exists
    const user = await userRepository.findUserById(id);
    if (!user) {
      return error(res, 404, "User not found");
    }

    // Soft delete
    const deleted = await userRepository.softDeleteUser(id, currentUser.id);

    if (!deleted) {
      return error(res, 400, "Failed to delete user");
    }

    return success(res, 200, "User deleted successfully", {
      id: deleted.id,
      _links: {
        users: {
          href: "/api/users",
          method: "GET",
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
