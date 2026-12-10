import { test } from "node:test";
import assert from "node:assert/strict";
import { quoteIdParam, quoteListQuery, quoteStatusUpdate } from "@site/shared/admin.js";

test("list filter: URL text becomes clean values, defaults to page 1", () => {
  assert.deepEqual(quoteListQuery.parse({ status: "new", page: "2" }), { status: "new", page: 2 });
  assert.deepEqual(quoteListQuery.parse({}), { page: 1 });
});

test("list filter: unknown statuses, SQL tricks and silly pages are rejected", () => {
  for (const bad of [{ status: "deleted" }, { status: "new' or 1=1--" }, { status: ["new", "won"] }, { page: "0" }, { page: "-1" }, { page: "1.5" }, { page: "abc" }]) {
    assert.equal(quoteListQuery.safeParse(bad).success, false, JSON.stringify(bad));
  }
});

test("quote id must be a positive whole number that fits in the database", () => {
  assert.equal(quoteIdParam.parse("42"), 42);
  for (const bad of ["abc", "0", "-3", "4.2", "1; drop table quote_requests", "99999999999"]) {
    assert.equal(quoteIdParam.safeParse(bad).success, false, bad);
  }
});

test("status update keeps only the status (no mass assignment)", () => {
  const parsed = quoteStatusUpdate.parse({ status: "won", name: "HACKED", email: "x@evil.com" });
  assert.deepEqual(parsed, { status: "won" });
  assert.equal(quoteStatusUpdate.safeParse({ status: "deleted" }).success, false);
});
