import assert from "node:assert/strict";
import { test } from "node:test";
import { resolvePickup, type PickupWarehouse } from "./resolve-pickup.js";

const warehouse = (address: string, city: string, state: string): PickupWarehouse => ({
  ALDireccion: address,
  ciudad: { nombre: city, estado: { nombre: state, pais: { nombre: "United States" } } },
});

const warehouses = [
  warehouse("7850 NW 25 St Doral", "Miami", "Florida"),
  warehouse("111 Border Rd", "McAllen", "Texas"),
];

test("pick-up city is the default warehouse city", () => {
  assert.equal(
    resolvePickup("7850 NW 25 St Doral", warehouses).cityInfo,
    "Miami, Florida, United States",
  );
});

test("another warehouse address brings its own city", () => {
  assert.equal(
    resolvePickup(" 111 border rd ", warehouses).cityInfo,
    "McAllen, Texas, United States",
  );
});

test("a hand-typed address falls back to the default warehouse city", () => {
  const result = resolvePickup("Dock 4", warehouses);
  assert.equal(result.pickUpAddress, "Dock 4");
  assert.equal(result.cityInfo, "Miami, Florida, United States");
});

test("an empty pick-up uses the default warehouse address", () => {
  assert.equal(resolvePickup(null, warehouses).pickUpAddress, "7850 NW 25 St Doral");
});

test("no warehouses leaves the city empty", () => {
  assert.deepEqual(resolvePickup("Dock 4", []), { pickUpAddress: "Dock 4", cityInfo: "" });
});
