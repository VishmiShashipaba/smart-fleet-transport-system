import { describe, it, expect } from "vitest";
import { isStale, getStatus, computeKpis, withStatus } from "./trackingUtils";

const now = new Date("2026-11-15T10:00:00Z").getTime();
const ago = (min) => new Date(now - min * 60000).toISOString();
const trip = { id: "TR-1" };

describe("trackingUtils", () => {
  it("GPS is stale only after 5 minutes", () => {
    expect(isStale(ago(4), now)).toBe(false);
    expect(isStale(ago(6), now)).toBe(true);
  });

  it("vehicle status rules", () => {
    expect(getStatus({ trip: null, lastUpdate: ago(1) }, now)).toBe("idle");
    expect(getStatus({ trip, lastUpdate: ago(10) }, now)).toBe("stale");
    expect(getStatus({ trip, lastUpdate: ago(1), delayMinutes: 20 }, now)).toBe("delayed");
    expect(getStatus({ trip, lastUpdate: ago(1), delayMinutes: 0 }, now)).toBe("ontime");
  });

  it("KPI counts", () => {
    const list = withStatus(
      [
        { trip, lastUpdate: ago(1), delayMinutes: 10 },
        { trip, lastUpdate: ago(20), delayMinutes: 0 },
        { trip: null, lastUpdate: ago(1) },
      ],
      now
    );
    const kpis = computeKpis(list);
    expect(kpis[0].value).toBe("03"); // on map
    expect(kpis[1].value).toBe("02"); // on trip
    expect(kpis[2].value).toBe("01"); // delayed
    expect(kpis[3].value).toBe("01"); // stale
  });
});