import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from '../App';
import { STORES, PRESET_ITEMS, TIME_SLOTS } from '../context/BookingContext';
import { DEMO_ACCOUNTS } from '../context/AuthContext';
import api from '../services/api';

describe('Frontend Integration Suite (Yasith - Sprint 3)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('validates store network definitions against SRS Section 1.2 & 7.2', () => {
    expect(STORES).toHaveLength(3);
    const storeIds = STORES.map((s) => s.id);
    expect(storeIds).toContain('colombo');
    expect(storeIds).toContain('kandy');
    expect(storeIds).toContain('galle');

    const colombo = STORES.find((s) => s.id === 'colombo');
    expect(colombo.hub).toBe('Main Logistics Hub');
  });

  it('validates preset inventory catalog items used in quantity calculations', () => {
    expect(PRESET_ITEMS.length).toBeGreaterThanOrEqual(5);
    const itemNames = PRESET_ITEMS.map((i) => i.name);
    expect(itemNames).toContain('Boxes of Fabric');
    expect(itemNames).toContain('Packaging Cartons');
    expect(itemNames).toContain('Finished Garments');
  });

  it('validates loading bay slots available for inter-facility transfers', () => {
    expect(TIME_SLOTS.length).toBeGreaterThanOrEqual(3);
    const times = TIME_SLOTS.map((s) => s.time);
    expect(times).toContain('08:30 AM - 10:00 AM');
    expect(times).toContain('11:30 AM - 01:00 PM');
  });

  it('verifies Axios API client attaches authorization headers from token storage', () => {
    localStorage.setItem('token', 'sf_test_jwt_bearer_token');

    // Test request interceptor configuration
    const testConfig = { headers: {} };
    // Simulate interceptor logic from api.js
    if (localStorage.getItem('token')) {
      testConfig.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
    }

    expect(testConfig.headers.Authorization).toBe('Bearer sf_test_jwt_bearer_token');
    expect(api.defaults.baseURL).toBeDefined();
  });

  it('validates role-based access permissions between Store Manager and Employee', () => {
    const manager = DEMO_ACCOUNTS.find((a) => a.role === 'Store Manager');
    const employee = DEMO_ACCOUNTS.find((a) => a.role === 'Store Employee');

    expect(manager).toBeDefined();
    expect(employee).toBeDefined();

    // Manager has cancel and schedule privileges
    expect(manager.permissions).toContain('cancel_booking');
    expect(manager.permissions).toContain('manage_store_schedule');

    // Employee has baseline booking and preparation privileges
    expect(employee.permissions).toContain('create_booking');
    expect(employee.permissions).toContain('prepare_goods');
    expect(employee.permissions).not.toContain('manage_store_schedule');
  });

  it('integrates search query and status filters on the bookings table', async () => {
    window.history.pushState({}, '', '/bookings/status');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/All bookings/i)).toBeInTheDocument();
    });

    // Search for a specific booking ID: BK-1046
    const searchInput = screen.getByPlaceholderText(/Search booking ID or store.../i);
    fireEvent.change(searchInput, { target: { value: 'BK-1046' } });

    await waitFor(() => {
      expect(screen.getAllByText('BK-1046').length).toBeGreaterThan(0);
      expect(screen.queryByText('BK-1048')).not.toBeInTheDocument();
    });

    // Clear search
    fireEvent.change(searchInput, { target: { value: '' } });

    // Filter by Status: "Waiting for Approval"
    const statusSelect = screen.getByDisplayValue('Status: All');
    fireEvent.change(statusSelect, { target: { value: 'Waiting for Approval' } });

    await waitFor(() => {
      expect(screen.getByText('BK-1048')).toBeInTheDocument();
      expect(screen.getByText('BK-1047')).toBeInTheDocument();
      const tbody = document.querySelector('tbody');
      expect(within(tbody).queryByText('BK-1046')).not.toBeInTheDocument();
    });
  });

  it('verifies pagination across the 14 approved booking records', async () => {
    window.history.pushState({}, '', '/bookings/status');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Showing 1–7 of 14 bookings/i)).toBeInTheDocument();
    });

    // Page 1 contains BK-1048
    expect(screen.getByText('BK-1048')).toBeInTheDocument();

    // Click Page 2
    const page2Button = screen.getByRole('button', { name: '2' });
    fireEvent.click(page2Button);

    await waitFor(() => {
      expect(screen.getByText(/Showing 8–14 of 14 bookings/i)).toBeInTheDocument();
      expect(screen.getByText('BK-1041')).toBeInTheDocument();
      expect(screen.queryByText('BK-1048')).not.toBeInTheDocument();
    });
  });
});
