import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('Booking Lifecycle & State Integration Suite (Yasith - Sprint 3)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('completes the full Create Booking workflow with dynamic item additions and live summary tally', async () => {
    window.history.pushState({}, '', '/bookings/create');
    render(<App />);

    expect(screen.getByText(/Create a Transportation Booking/i)).toBeInTheDocument();

    // Check initial summary
    expect(screen.getAllByText(/2 types \(120 items\)/i).length).toBeGreaterThan(0);

    // Add a third item
    const addItemBtn = screen.getByRole('button', { name: /Add Another Item/i });
    fireEvent.click(addItemBtn);

    // Find all item inputs
    const itemInputs = screen.getAllByPlaceholderText(/e.g. Boxes of Fabric/i);
    expect(itemInputs.length).toBe(3);

    // Fill the third item
    fireEvent.change(itemInputs[2], { target: { value: 'Finished Garments' } });

    // Select Afternoon Time of Day
    const afternoonBtn = screen.getByRole('button', { name: /Afternoon \(12 PM - 4 PM\)/i });
    fireEvent.click(afternoonBtn);

    // Click submit
    const submitBtn = screen.getByRole('button', { name: /^Submit Booking$/i });
    fireEvent.click(submitBtn);

    // Verify success modal appears
    await waitFor(() => {
      expect(screen.getByText(/Booking Created Successfully/i)).toBeInTheDocument();
      expect(screen.getByText(/Reference ID:/i)).toBeInTheDocument();
    });

    // Click navigate to status
    const viewStatusBtn = screen.getByRole('button', { name: /View Booking Status & Tracking/i });
    fireEvent.click(viewStatusBtn);

    // Verify redirected back to status table
    await waitFor(() => {
      expect(screen.getByText(/Booking Status & Tracking/i)).toBeInTheDocument();
    });
  });

  it('updates an existing pending booking through the Edit Booking workflow', async () => {
    window.history.pushState({}, '', '/bookings/BK-1048/edit');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Edit Transportation Booking/i)).toBeInTheDocument();
      expect(screen.getByDisplayValue('Boxes of Fabric')).toBeInTheDocument();
    });

    // Update the special instructions
    const notesInput = screen.getByPlaceholderText(/Handle with care/i);
    fireEvent.change(notesInput, { target: { value: 'Priority flight shipment - urgent delivery' } });

    // Click Update Booking
    const updateBtn = screen.getByRole('button', { name: /Update Booking/i });
    fireEvent.click(updateBtn);

    // Verify confirmation modal
    await waitFor(() => {
      expect(screen.getByText(/Booking Updated Successfully/i)).toBeInTheDocument();
    });
  });
});
