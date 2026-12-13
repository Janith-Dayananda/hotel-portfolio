import assert from "node:assert/strict";
import test from "node:test";
import { clientKey } from "./api.js";

test("login throttling uses Express's resolved client IP, not a spoofed forwarding header", () => {
  assert.equal(
    clientKey({
      ip: "203.0.113.25",
      socket: { remoteAddress: "10.0.0.8" },
      headers: { "x-forwarded-for": "198.51.100.99" },
    }),
    "203.0.113.25",
  );
});

test("login throttling falls back to the socket address when no resolved IP is available", () => {
  assert.equal(clientKey({ socket: { remoteAddress: "127.0.0.1" }, headers: {} }), "127.0.0.1");
});
