import test from "node:test";
import assert from "node:assert/strict";

import { pickTrafficUpdateFields } from "../controllers/trafficController.js";

test("pickTrafficUpdateFields excludes protected and unknown fields", () => {
  const result = pickTrafficUpdateFields({
    title: "Road closure",
    description: "Lane closed",
    severity: "high",
    createdBy: "attacker-controlled-id",
    resolvedBy: "attacker-controlled-id",
    resolved: true,
    resolvedAt: "2026-12-16",
  });

  assert.deepEqual(result, {
    title: "Road closure",
    description: "Lane closed",
    severity: "high",
  });
});

test("pickTrafficUpdateFields includes only supported incident fields", () => {
  const result = pickTrafficUpdateFields({
    incidentType: "accident",
    status: "blocked",
    location: { lat: 28.6139, lng: 77.209 },
  });

  assert.deepEqual(result, {
    incidentType: "accident",
    status: "blocked",
    location: { lat: 28.6139, lng: 77.209 },
  });
});
