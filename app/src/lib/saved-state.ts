import type { Kind, Power } from "./tax.ts";

export type Vehicle = { id: string; kind: Kind | null; year: string; fromNov: boolean | null; power: Power | null; co2: string; cc: string; name?: string; paidYear?: number };
export type State = { vehicles: Vehicle[]; active: string; months: number; newCo2: string; text: "md" | "lg" | "xl"; touched: boolean };
export const KEY = "teli.v3";
export const blankVehicle = (id = Math.random().toString(36).slice(2, 9), kind: Kind | null = null): Vehicle => ({ id, kind, year: "", fromNov: null, power: null, co2: "", cc: "" });
const empty = (): State => ({ vehicles: [blankVehicle("v1")], active: "v1", months: 4, newCo2: "", text: "md", touched: false });
const digits = (value: unknown, length: number) => typeof value === "string" && new RegExp(`^\\d{0,${length}}$`).test(value) ? value : "";

// Storage is untrusted: old versions, interrupted writes or browser extensions can leave malformed records.
export function normalizeSavedState(raw: unknown): State {
  if (!raw || typeof raw !== "object") return empty();
  const s = raw as Record<string, unknown>;
  if (s.touched !== true || !Array.isArray(s.vehicles)) return empty();
  const used = new Set<string>();
  const vehicles: Vehicle[] = s.vehicles.filter((v) => v && typeof v === "object" && !Array.isArray(v)).slice(0, 6).map((v, i) => {
    let id = typeof v.id === "string" && /^[a-z0-9_-]{1,64}$/i.test(v.id) ? v.id : `v${i + 1}`;
    while (used.has(id)) id += "_";
    used.add(id);
    return {
      id,
      kind: v.kind === "car" || v.kind === "moto" ? v.kind : null,
      year: digits(v.year, 4), fromNov: typeof v.fromNov === "boolean" ? v.fromNov : null,
      power: ["ice", "hybrid", "ev"].includes(v.power) ? v.power : null,
      co2: digits(v.co2, 3), cc: digits(v.cc, 4),
      ...(typeof v.name === "string" ? { name: v.name.slice(0, 80) } : {}),
      ...(Number.isInteger(v.paidYear) && v.paidYear >= 2026 && v.paidYear <= 2100 ? { paidYear: v.paidYear } : {}),
    };
  });
  if (!vehicles.length) return empty();
  return {
    vehicles, active: vehicles.some((v) => v.id === s.active) ? String(s.active) : vehicles[0].id,
    months: typeof s.months === "number" && Number.isFinite(s.months) ? Math.min(12, Math.max(1, Math.round(s.months))) : 4,
    newCo2: digits(s.newCo2, 3), text: s.text === "lg" || s.text === "xl" ? s.text : "md", touched: true,
  };
}
export function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return raw && raw.length <= 20000 ? normalizeSavedState(JSON.parse(raw)) : empty();
  } catch { return empty(); }
}
