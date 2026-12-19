import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret_key_for_learnsphere_123456";

const { default: app } = await import("../src/app.js");

function request(server, method, path, { body, token } = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: addr.port,
        path,
        method,
        headers: {
          "Content-Type": "application/json",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, body: data ? JSON.parse(data) : {} });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test("LearnSphere API core routing, auth guards, and validation", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  t.after(() => new Promise((r) => server.close(r)));

  await t.test("GET /api/health returns ok", async () => {
    const res = await request(server, "GET", "/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
    assert.equal(res.body.service, "LearnSphere API");
  });

  await t.test("Unknown route returns 404 JSON", async () => {
    const res = await request(server, "GET", "/api/does-not-exist");
    assert.equal(res.status, 404);
    assert.match(res.body.message, /Route not found/);
  });

  await t.test("Protected endpoints reject unauthenticated requests with 401", async () => {
    const endpoints = [
      ["GET", "/api/auth/me"],
      ["PUT", "/api/auth/profile"],
      ["GET", "/api/enrollments/my"],
      ["GET", "/api/wishlist"],
      ["GET", "/api/courses/instructor/my"],
      ["GET", "/api/admin/overview"]
    ];
    for (const [method, path] of endpoints) {
      const res = await request(server, method, path);
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }
  });

  await t.test("Invalid ObjectId on course detail returns 404 cleanly without crashing", async () => {
    const res = await request(server, "GET", "/api/courses/demo-js");
    assert.equal(res.status, 404);
    assert.equal(res.body.message, "Course not found.");
  });

  await t.test("Invalid ObjectId on reviews returns empty reviews array", async () => {
    const res = await request(server, "GET", "/api/reviews/demo-js");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.reviews, []);
  });

  await t.test("Invalid ObjectId on questions returns empty questions array", async () => {
    const res = await request(server, "GET", "/api/questions/demo-js");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.questions, []);
  });

  await t.test("Register rejects missing fields or short passwords before DB call", async () => {
    const res1 = await request(server, "POST", "/api/auth/register", {
      body: { name: "Test", email: "test@example.com" }
    });
    assert.equal(res1.status, 400);

    const res2 = await request(server, "POST", "/api/auth/register", {
      body: { name: "Test", email: "test@example.com", password: "short" }
    });
    assert.equal(res2.status, 400);
    assert.match(res2.body.message, /8 characters/);
  });

  await t.test("Invalid JWT token returns 401", async () => {
    const res = await request(server, "GET", "/api/auth/me", { token: "not.a.valid.jwt" });
    assert.equal(res.status, 401);
  });

  await t.test("JWT signed with wrong secret returns 401", async () => {
    const badToken = jwt.sign({ id: new mongoose.Types.ObjectId(), role: "student" }, "wrong_secret");
    const res = await request(server, "GET", "/api/auth/me", { token: badToken });
    assert.equal(res.status, 401);
  });
});
