import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import VehicleList from "./VehicleList";

const vehicles = [
  { id: "V1", plate: "WP CAB-4821", driver: "Nimal P.", status: "delayed", trip: { id: "TR-210" } },
  { id: "V5", plate: "WP NB-2045", driver: "-", status: "idle", trip: null },
];

describe("VehicleList", () => {
  it("shows vehicles with status badges", () => {
    render(<VehicleList vehicles={vehicles} selectedId="V1" onSelect={() => {}} />);
    expect(screen.getByText("Delayed")).toBeTruthy();
    expect(screen.getByText("Idle")).toBeTruthy();
    expect(screen.getByText("No active trip")).toBeTruthy();
  });

  it("calls onSelect when a vehicle is clicked", () => {
    const onSelect = vi.fn();
    render(<VehicleList vehicles={vehicles} selectedId="V1" onSelect={onSelect} />);
    fireEvent.click(screen.getByText(/WP NB-2045/));
    expect(onSelect).toHaveBeenCalledWith("V5");
  });
});