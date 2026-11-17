import { fireEvent, render, screen } from '@testing-library/react';
import VehicleAllocation from './VehicleAllocation';

function getVehicleButton(id) {
  return screen.getByRole('button', { name: new RegExp(id) });
}

function addVehicle({ id, seats, capacityKg }) {
  fireEvent.click(screen.getByRole('button', { name: '+ Add vehicle' }));
  fireEvent.change(screen.getByLabelText('Vehicle ID'), { target: { value: id } });
  fireEvent.change(screen.getByLabelText('Driver'), { target: { value: 'Test Driver' } });
  fireEvent.change(screen.getByLabelText('Seats'), { target: { value: String(seats) } });
  fireEvent.change(screen.getByLabelText('Capacity (kg)'), { target: { value: String(capacityKg) } });
  fireEvent.click(screen.getByRole('button', { name: 'Add vehicle' }));
}

describe('VehicleAllocation', () => {
  it('starts without an automatically selected vehicle', () => {
    render(<VehicleAllocation />);

    expect(screen.getByText('BK-1045 → Select a vehicle')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm assignment' })).toBeDisabled();
  });

  it('allocates a vehicle with enough seats and cargo capacity', () => {
    render(<VehicleAllocation />);

    fireEvent.click(getVehicleButton('WP CAB 4821'));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm assignment' }));

    expect(screen.getByRole('status')).toHaveTextContent('Allocation applied locally');
    expect(screen.getByRole('button', { name: 'Cancel allocation' })).toBeInTheDocument();
  });

  it('accepts a vehicle exactly matching seat and cargo requirements', () => {
    render(<VehicleAllocation />);

    addVehicle({ id: 'EXACT-MATCH-1', seats: 2, capacityKg: 100 });
    fireEvent.click(getVehicleButton('EXACT-MATCH-1'));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm assignment' }));

    expect(screen.getByRole('status')).toHaveTextContent('Allocation applied locally');
  });

  it('rejects insufficient passenger seats', () => {
    render(<VehicleAllocation />);

    addVehicle({ id: 'LOW-SEAT-1', seats: 1, capacityKg: 500 });
    fireEvent.click(getVehicleButton('LOW-SEAT-1'));

    expect(screen.getByRole('status')).toHaveTextContent('has 1 seats, but this request needs 2');
    expect(screen.getByRole('button', { name: 'Confirm assignment' })).toBeDisabled();
  });

  it('rejects insufficient cargo capacity', () => {
    render(<VehicleAllocation />);

    addVehicle({ id: 'LOW-CARGO-1', seats: 8, capacityKg: 50 });
    fireEvent.click(getVehicleButton('LOW-CARGO-1'));

    expect(screen.getByRole('status')).toHaveTextContent('supports 50 kg, but this request needs 100 kg');
    expect(screen.getByRole('button', { name: 'Confirm assignment' })).toBeDisabled();
  });

  it('blocks unavailable and already allocated vehicles', () => {
    render(<VehicleAllocation />);

    fireEvent.click(getVehicleButton('WP KX 6829'));
    expect(screen.getByRole('status')).toHaveTextContent('is not available for this request');

    fireEvent.click(getVehicleButton('WP CAB 4821'));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm assignment' }));
    fireEvent.click(screen.getByRole('button', { name: /BK-1047/ }));
    fireEvent.click(getVehicleButton('WP CAB 4821'));

    expect(screen.getByRole('status')).toHaveTextContent('is not available for this request');
    expect(screen.getByRole('button', { name: 'Confirm assignment' })).toBeDisabled();
  });

  it('filters vehicles and restores them after clearing search', () => {
    render(<VehicleAllocation />);
    const search = screen.getByRole('textbox', { name: 'Search vehicles' });

    fireEvent.change(search, { target: { value: 'does-not-exist' } });
    expect(screen.getByText(/No vehicles match/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear vehicle search' }));
    expect(getVehicleButton('WP CAB 4821')).toBeInTheDocument();
  });

  it('supports vehicle type filtering', () => {
    render(<VehicleAllocation />);
    const filter = screen.getAllByRole('combobox')[1];

    fireEvent.change(filter, { target: { value: 'Car' } });
    expect(getVehicleButton('WP KX 6829')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /WP CAB 4821/ })).not.toBeInTheDocument();

    fireEvent.change(filter, { target: { value: 'Truck' } });
    expect(screen.getByText(/No vehicles match/)).toBeInTheDocument();
  });
});
