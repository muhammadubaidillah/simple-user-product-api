function buildProductLinks(product, user = null) {
  const links = {
    self: {
      href: `/api/products/${product.id}`,
      method: "GET",
    },
  };

  // For authenticated users
  if (user) {
    // Owner or admin can update and delete
    if (user.role === "admin" || user.id === product.user_id) {
      if (!product.deleted_at) {
        links.update = {
          href: `/api/products/${product.id}`,
          method: "PUT",
        };
        links.delete = {
          href: `/api/products/${product.id}`,
          method: "DELETE",
        };
      }
    }

    // Add owner link for authenticated users
    links.owner = {
      href: `/api/users/${product.user_id}`,
      method: "GET",
    };

    // Add deleted_by link if applicable and user is admin
    if (product.deleted_by && user.role === "admin") {
      links.deleted_by_user = {
        href: `/api/users/${product.deleted_by}`,
        method: "GET",
      };
    }
  }

  links.all_products = {
    href: "/api/products",
    method: "GET",
  };

  return links;
}

function buildProductListLinks(query, total, user = null) {
  const { take = 10, skip = 0, search, user_id } = query;
  const totalPages = Math.ceil(total / take);
  const currentPage = Math.floor(skip / take) + 1;

  let baseUrl = "/api/products?";
  const params = [`take=${take}`];

  if (search) params.push(`search=${encodeURIComponent(search)}`);
  if (user_id) params.push(`user_id=${user_id}`);

  const links = {
    self: {
      href: baseUrl + params.join("&") + `&skip=${skip}`,
      method: "GET",
    },
  };

  // Previous page
  if (skip > 0) {
    const prevSkip = Math.max(0, skip - take);
    links.prev = {
      href: baseUrl + params.join("&") + `&skip=${prevSkip}`,
      method: "GET",
    };
  }

  // Next page
  if (skip + take < total) {
    links.next = {
      href: baseUrl + params.join("&") + `&skip=${skip + take}`,
      method: "GET",
    };
  }

  // For authenticated users, add create link
  if (user) {
    links.create = {
      href: "/api/products",
      method: "POST",
    };
    links.profile = {
      href: `/api/users/${user.id}`,
      method: "GET",
    };

    // For admin, add users link
    if (user.role === "admin") {
      links.users = {
        href: "/api/users",
        method: "GET",
      };
    }
  } else {
    // For guests, add login and register links
    links.login = {
      href: "/api/auth/login",
      method: "POST",
      description: "Login to create, update, or delete products",
    };
    links.register = {
      href: "/api/auth/register",
      method: "POST",
      description: "Create an account to manage products",
    };
  }

  return {
    links,
    pagination: {
      total,
      take,
      skip,
      total_pages: totalPages,
      current_page: currentPage,
    },
  };
}

function buildUserLinks(targetUser, currentUser) {
  const links = {
    self: {
      href: `/api/users/${targetUser.id}`,
      method: "GET",
    },
  };

  // User can update own profile or admin can update any
  if (currentUser.role === "admin" || currentUser.id === targetUser.id) {
    links.update = {
      href: `/api/users/${targetUser.id}`,
      method: "PUT",
    };
  }

  // Only admin can delete users
  if (currentUser.role === "admin" && !targetUser.deleted_at) {
    links.delete = {
      href: `/api/users/${targetUser.id}`,
      method: "DELETE",
    };
  }

  links.products = {
    href: `/api/products?user_id=${targetUser.id}`,
    method: "GET",
    description: "Get products owned by this user",
  };

  // For admin, add link to all users
  if (currentUser.role === "admin") {
    links.all_users = {
      href: "/api/users",
      method: "GET",
    };
  }

  return links;
}

function buildUserListLinks(query, total, user) {
  const { take = 10, skip = 0, search } = query;
  const totalPages = Math.ceil(total / take);
  const currentPage = Math.floor(skip / take) + 1;

  let baseUrl = "/api/users?";
  const params = [`take=${take}`];

  if (search) params.push(`search=${encodeURIComponent(search)}`);

  const links = {
    self: {
      href: baseUrl + params.join("&") + `&skip=${skip}`,
      method: "GET",
    },
  };

  // Previous page
  if (skip > 0) {
    const prevSkip = Math.max(0, skip - take);
    links.prev = {
      href: baseUrl + params.join("&") + `&skip=${prevSkip}`,
      method: "GET",
    };
  }

  // Next page
  if (skip + take < total) {
    links.next = {
      href: baseUrl + params.join("&") + `&skip=${skip + take}`,
      method: "GET",
    };
  }

  links.products = {
    href: "/api/products",
    method: "GET",
  };

  return {
    links,
    pagination: {
      total,
      take,
      skip,
      total_pages: totalPages,
      current_page: currentPage,
    },
  };
}

function buildAuthLinks(user) {
  return {
    profile: {
      href: `/api/users/${user.id}`,
      method: "GET",
    },
    products: {
      href: "/api/products",
      method: "GET",
    },
    create_product: {
      href: "/api/products",
      method: "POST",
    },
    refresh_token: {
      href: "/api/auth/refresh",
      method: "POST",
    },
    logout: {
      href: "/api/auth/logout",
      method: "POST",
    },
  };
}

function buildUnauthenticatedLinks() {
  return {
    login: {
      href: "/api/auth/login",
      method: "POST",
    },
    register: {
      href: "/api/auth/register",
      method: "POST",
    },
    products: {
      href: "/api/products",
      method: "GET",
      description: "Browse products without login",
    },
  };
}

module.exports = {
  buildProductLinks,
  buildProductListLinks,
  buildUserLinks,
  buildUserListLinks,
  buildAuthLinks,
  buildUnauthenticatedLinks,
};
