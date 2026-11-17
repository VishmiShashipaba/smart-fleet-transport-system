import { fireEvent, render, screen } from '@testing-library/react';
import TripPlanning from './TripPlanning';

function fillRequiredTripFields() {
  fireEvent.change(screen.getByLabelText('Departure'), { target: { value: '01:00' } });
  fireEvent.change(screen.getByLabelText('Estimated arrival'), { target: { value: '02:00' } });
  fireEvent.change(screen.getByLabelText('Origin'), { target: { value: 'Colombo' } });
  fireEvent.change(screen.getByLabelText('Destination'), { target: { value: 'Galle' } });
  fireEvent.change(screen.getByLabelText('Vehicle'), { target: { value: 'VH-024' } });
}

describe('TripPlanning', () => {
  it('rejects an unavailable vehicle assignment', () => {
    render(<TripPlanning />);
    fireEvent.click(screen.getByRole('button', { name: '+ Schedule trip' }));
    fillRequiredTripFields();
    fireEvent.change(screen.getByLabelText('Vehicle'), { target: { value: 'VH-015' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to schedule' }));

    expect(screen.getByRole('status')).toHaveTextContent('selected vehicle is unavailable');
  });

  it('rejects an overlapping vehicle trip', () => {
    render(<TripPlanning />);
    fireEvent.click(screen.getByRole('button', { name: '+ Schedule trip' }));
    fillRequiredTripFields();
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-04' } });
    fireEvent.change(screen.getByLabelText('Departure'), { target: { value: '09:00' } });
    fireEvent.change(screen.getByLabelText('Estimated arrival'), { target: { value: '11:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to schedule' }));

    expect(screen.getByRole('status')).toHaveTextContent('already has an overlapping trip');
  });
});
