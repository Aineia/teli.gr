import { test } from "node:test";
import assert from "node:assert/strict";
import { blankVehicle, normalizeSavedState } from "../src/lib/saved-state.ts";

const car = { ...blankVehicle("car1", "car"), year: "2021", power: "ice", co2: "130", name: "My car", paidYear: 2027 };
test("Valid saved vehicles, names, active selection and preferences survive normalization", () => {
  const s = { vehicles: [car], active: "car1", months: 3, newCo2: "122", text: "xl", touched: true };
  assert.deepEqual(normalizeSavedState(s), s);
});
test("Null records and malformed fields cannot crash restoration or create NaN controls", () => {
  const s = normalizeSavedState({ touched: true, vehicles: [null, { year: 2021, name: 12, kind: {}, power: "bad", co2: [], cc: "-10", paidYear: "2027" }, car], active: "missing", months: Infinity, newCo2: {}, text: "bad" });
  assert.equal(s.vehicles.length, 2); assert.equal(s.vehicles[0].year, ""); assert.equal(s.vehicles[0].name, undefined);
  assert.equal(s.vehicles[0].kind, null); assert.equal(s.vehicles[0].power, null); assert.equal(s.vehicles[0].paidYear, undefined);
  assert.equal(s.months, 4); assert.equal(s.newCo2, ""); assert.equal(s.text, "md");
  assert.equal(s.vehicles[1].co2, "130");
});
test("Duplicates get unique IDs, vehicles stay bounded and untouched examples stay blank", () => {
  const s = normalizeSavedState({ touched: true, vehicles: Array(20).fill(car), active: "car1", months: 100 });
  assert.equal(s.vehicles.length, 6); assert.equal(new Set(s.vehicles.map((v) => v.id)).size, 6); assert.equal(s.months, 12);
  for (const bad of [null, [], { touched: false, vehicles: [car] }, { touched: true, vehicles: [null, "bad"] }]) {
    const empty = normalizeSavedState(bad); assert.equal(empty.touched, false); assert.equal(empty.vehicles[0].kind, null);
  }
});
