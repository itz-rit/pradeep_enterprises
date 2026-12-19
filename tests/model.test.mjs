import test from "node:test";
import assert from "node:assert/strict";
import jobs from "../lib/jobs.json" with { type: "json" };
import { active, pay } from "../lib/model.ts";
test("salary types, publication and deadlines", () => {
  assert.deepEqual(
    jobs.map((j) => j.salary),
    [30000, 12000, 17000, 15000, 12000],
  );
  assert.deepEqual(
    jobs.map((j) => pay(j).endsWith("basic")),
    [false, false, true, true, false],
  );
  assert.ok(jobs.every(active));
  assert.equal(active({ ...jobs[0], status: "Closed" }), false);
  assert.equal(active({ ...jobs[0], deadline: "2000-01-01" }), false);
});
