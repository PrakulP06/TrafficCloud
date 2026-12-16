import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import authMiddleware from "../middleware/authMiddleware.js";
import User from "../models/User.js";

test("authMiddleware rejects deleted accounts", async () => {
  process.env.JWT_SECRET = "test-secret";
  const originalFindById = User.findById;
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011", role: "admin" }, process.env.JWT_SECRET);

  User.findById = () => ({
    select: async () => null,
  });

  try {
    const response = {};
    let nextCalled = false;

    await authMiddleware(
      { headers: { authorization: `Bearer ${token}` } },
      {
        status(code) {
          response.status = code;
          return this;
        },
        json(body) {
          response.body = body;
          return this;
        },
      },
      () => {
        nextCalled = true;
      }
    );

    assert.equal(response.status, 401);
    assert.equal(nextCalled, false);
  } finally {
    User.findById = originalFindById;
  }
});

test("authMiddleware uses the current database role", async () => {
  process.env.JWT_SECRET = "test-secret";
  const originalFindById = User.findById;
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011", role: "admin" }, process.env.JWT_SECRET);

  User.findById = () => ({
    select: async () => ({
      _id: { toString: () => "507f1f77bcf86cd799439011" },
      role: "public",
    }),
  });

  try {
    const req = { headers: { authorization: `Bearer ${token}` } };
    let authenticatedUser;
    await authMiddleware(req, { status() { return this; }, json() { return this; } }, () => {
      authenticatedUser = req.user;
    });

    assert.deepEqual(authenticatedUser, {
      id: "507f1f77bcf86cd799439011",
      role: "public",
    });
  } finally {
    User.findById = originalFindById;
  }
});
