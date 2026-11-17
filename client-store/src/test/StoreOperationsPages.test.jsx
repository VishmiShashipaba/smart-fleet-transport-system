import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('Store Operations Frontend Pages Suite (Yasith)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Store Dashboard with 4 KPI cards, deliveries table, and quick bay status', async () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Store Dashboard/i })).toBeInTheDocument();
      expect(
        screen.getByText(/Overview of today's deliveries and dispatches at Colombo Central/i)
      ).toBeInTheDocument();
    });

    // 4 KPI Cards
    expect(screen.getByText(/Dispatches Today/i)).toBeInTheDocument();
    expect(screen.getByText('08 trips')).toBeInTheDocument();
    expect(screen.getByText(/Deliveries Coming In/i)).toBeInTheDocument();
    expect(screen.getByText('05 trips')).toBeInTheDocument();
    expect(screen.getByText(/Loading Bays Available/i)).toBeInTheDocument();
    expect(screen.getByText('1 of 3 free')).toBeInTheDocument();
    expect(screen.getByText(/Items to Check/i)).toBeInTheDocument();
    expect(screen.getByText('03 pending')).toBeInTheDocument();

    // Table & Bays
    expect(screen.getByText("Today's Deliveries & Dispatches")).toBeInTheDocument();
    expect(screen.getByText('Quick Bay Status')).toBeInTheDocument();
    expect(screen.getByText('Loading Bay 01')).toBeInTheDocument();
    expect(screen.getByText('Loading Bay 02')).toBeInTheDocument();
    expect(screen.getByText('Loading Bay 03')).toBeInTheDocument();

    // Search filter inside table
    const searchInput = screen.getByPlaceholderText(/Search trips.../i);
    fireEvent.change(searchInput, { target: { value: 'BK-1048' } });
    expect(screen.getByText('BK-1048')).toBeInTheDocument();

    // Open Book a Time Slot modal
    const bookSlotBtn = screen.getByRole('button', { name: /Book a Time Slot/i });
    fireEvent.click(bookSlotBtn);
    expect(screen.getByText(/Book Loading Bay Time Slot/i)).toBeInTheDocument();
  });

  it('renders Store Schedule with 3-bay real-time timeline and truck movements table', async () => {
    window.history.pushState({}, '', '/schedule');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Store Loading Schedule/i)).toBeInTheDocument();
      expect(
        screen.getByText(/See when trucks are arriving and reserve loading bay slots/i)
      ).toBeInTheDocument();
    });

    // Bay Availability Overview
    expect(screen.getByText(/Bay Availability Overview/i)).toBeInTheDocument();
    expect(screen.getByText(/Large Trucks & Heavy Ramp/i)).toBeInTheDocument();
    expect(screen.getByText(/Medium Trucks & Pallet Dock/i)).toBeInTheDocument();
    expect(screen.getByText(/Express Vans & Parcels/i)).toBeInTheDocument();

    // Upcoming truck arrivals table
    expect(screen.getByText(/Upcoming Truck Arrivals Today/i)).toBeInTheDocument();
    expect(screen.getByText(/5 movements total/i)).toBeInTheDocument();
    expect(screen.getByText(/WP CAB 4821 \(16T Isuzu\)/i)).toBeInTheDocument();

    // Click "+ Book a Loading Slot" button
    const bookSlotBtn = screen.getByRole('button', { name: /\+ Book a Loading Slot/i });
    fireEvent.click(bookSlotBtn);
    expect(screen.getByText(/Reserve dock clearance for truck loading or unloading/i)).toBeInTheDocument();
  });

  it('renders Goods Handover & Receipt Verification with interactive checklist, PIN, and slip printing', async () => {
    window.history.pushState({}, '', '/handover');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Goods Handover & Receipt/i })).toBeInTheDocument();
      expect(
        screen.getByText(/Check items when loading outbound trucks or receiving incoming deliveries/i)
      ).toBeInTheDocument();
    });

    // Check tabs
    expect(screen.getByRole('button', { name: /Outgoing Dispatches/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Incoming Deliveries/i })).toBeInTheDocument();

    // Selected Trip Info
    expect(screen.getByText(/Trip #TR-1048/i)).toBeInTheDocument();
    expect(screen.getByText(/High-Grade Textile Rolls \(Blue\)/i)).toBeInTheDocument();
    expect(screen.getByText(/120 Cartons/i)).toBeInTheDocument();

    // Verification Sections
    expect(screen.getByText(/Driver Confirmation/i)).toBeInTheDocument();
    expect(screen.getByText(/Driver Verified \(PIN: \*\*\*\*\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Store Staff/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified by Yasith Wijesinghe/i)).toBeInTheDocument();

    // Print Handover Slip modal
    const printBtn = screen.getByRole('button', { name: /Print Handover Slip/i });
    fireEvent.click(printBtn);
    expect(screen.getByText(/Print Preview: Official Goods Handover Slip/i)).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: /Close/i });
    fireEvent.click(closeBtn);

    // Confirm & Release Modal
    const releaseBtn = screen.getByRole('button', { name: /Confirm & Release Truck/i });
    fireEvent.click(releaseBtn);
    expect(screen.getByText(/Confirm Dispatch & Release\?/i)).toBeInTheDocument();
  });

  it('verifies sidebar navigation across all Store Operations pages', async () => {
    window.history.pushState({}, '', '/bookings/status');
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText(/Store Dashboard/i).length).toBeGreaterThan(0);
    });

    // Navigate to Store Dashboard via sidebar
    const dashboardLinks = screen.getAllByRole('link', { name: /Store Dashboard/i });
    fireEvent.click(dashboardLinks[0]);

    await waitFor(() => {
      expect(screen.getByText(/Today's Deliveries & Dispatches/i)).toBeInTheDocument();
    });

    // Navigate to Store Schedule via sidebar
    const scheduleLinks = screen.getAllByRole('link', { name: /Store Schedule/i });
    fireEvent.click(scheduleLinks[0]);

    await waitFor(() => {
      expect(screen.getByText(/Bay Availability Overview/i)).toBeInTheDocument();
    });

    // Navigate to Goods Handover via sidebar
    const handoverLinks = screen.getAllByRole('link', { name: /Goods Handover/i });
    fireEvent.click(handoverLinks[0]);

    await waitFor(() => {
      expect(screen.getByText(/Item Checklist/i)).toBeInTheDocument();
    });
  });
});
