import { getDateRange } from "../app/lib/dateUtils";

const now = new Date("2025-12-05T10:00:00.000Z");

const print = (label: string, s: string, e: string) => {
  console.log(label, "\n start:", s, "\n end:  ", e, "\n");
};

const m = getDateRange("este_mes", now);
print("este_mes", m.startIsoUtc, m.endIsoUtc);

const d90 = getDateRange("ultimos_90_dias", now);
print("ultimos_90_dias", d90.startIsoUtc, d90.endIsoUtc);

const m6 = getDateRange("ultimos_6_meses", now);
print("ultimos_6_meses", m6.startIsoUtc, m6.endIsoUtc);

const custom = getDateRange(
  "customizado",
  now,
  new Date("2025-11-01T00:00:00.000Z"),
  new Date("2025-11-30T00:00:00.000Z")
);
print("customizado", custom.startIsoUtc, custom.endIsoUtc);
