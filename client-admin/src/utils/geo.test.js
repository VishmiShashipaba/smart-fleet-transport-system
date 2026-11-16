import { describe, it, expect } from "vitest";
import {
  haversineKm, buildPath, pointAt, nearestIndex, nextStopIndex, formatKm, formatDuration,
} from "./geo";

const COLOMBO = [6.9271, 79.8612];
const KANDY = [7.2906, 80.6337];

describe("geo helpers", () => {
  it("Colombo to Kandy is about 94 km in a straight line", () => {
    const km = haversineKm(COLOMBO, KANDY);
    expect(km).toBeGreaterThan(90);
    expect(km).toBeLessThan(98);
  });

  it("pointAt returns the start, middle and end of a path", () => {
    const path = buildPath([COLOMBO, KANDY]);
    expect(pointAt(path, 0)).toEqual(COLOMBO);
    expect(pointAt(path, path.totalKm)[0]).toBeCloseTo(KANDY[0], 5);
    const mid = pointAt(path, path.totalKm / 2);
    expect(mid[0]).toBeCloseTo((COLOMBO[0] + KANDY[0]) / 2, 2);
  });

  it("nearestIndex and nextStopIndex find the next stop ahead", () => {
    const path = buildPath([COLOMBO, [7.1, 80.2], KANDY]);
    expect(nearestIndex(path, [7.29, 80.63])).toBe(2);
    const stopKm = [0, 50, 100];
    expect(nextStopIndex(stopKm, 10)).toBe(1);
    expect(nextStopIndex(stopKm, 60)).toBe(2);
    expect(nextStopIndex(stopKm, 120)).toBe(2);
  });

  it("formats distance and time", () => {
    expect(formatKm(0.45)).toBe("450 m");
    expect(formatKm(12.34)).toBe("12.3 km");
    expect(formatDuration(0.5)).toBe("< 1 min");
    expect(formatDuration(42)).toBe("42 min");
    expect(formatDuration(125)).toBe("2 h 5 min");
  });
});
