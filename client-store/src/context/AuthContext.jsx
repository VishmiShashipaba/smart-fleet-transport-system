import { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_KEY = 'sf_store_user';
const TOKEN_KEY = 'token';

// Demo store accounts based on the SRS specifications and approved designs
export const DEMO_ACCOUNTS = [
  {
    id: 'usr-001',
    email: 'yasith@smartfleet.com',
    password: 'password123',
    name: 'Yasith Wijesinghe',
    role: 'Store Manager',
    store: 'Colombo Central Store',
    storeId: 'colombo',
    storeHub: 'Main Logistics Hub',
    storeAddress: '123 Industrial Ave, Colombo 03',
    bay: 'Bay 2 (Primary Heavy Cargo Ramp)',
    employeeId: 'EMP-ST-0412',
    phone: '+94 77 123 4567',
    department: 'Store Operations & Inventory Logistics',
    shift: 'Morning Shift (07:30 AM - 04:30 PM)',
    joinedDate: 'March 15, 2024',
    avatarInitials: 'YW',
    permissions: [
      'create_booking',
      'edit_booking',
      'cancel_booking',
      'confirm_handover',
      'confirm_receipt',
      'view_reports',
      'manage_store_schedule',
      'authorize_bay_allocation',
    ],
    lastLogin: 'Today, 08:14 AM',
    workstation: 'Colombo Central Store Office #02',
  },
  {
    id: 'usr-002',
    email: 'perera@smartfleet.com',
    password: 'employee123',
    name: 'N. Perera',
    role: 'Store Employee',
    store: 'Colombo Central Store',
    storeId: 'colombo',
    storeHub: 'Main Logistics Hub',
    storeAddress: '123 Industrial Ave, Colombo 03',
    bay: 'Bay 1 (Standard Loading Dock)',
    employeeId: 'EMP-ST-0588',
    phone: '+94 71 987 6543',
    department: 'Warehouse Dispatch & Receiving',
    shift: 'Regular Shift (08:30 AM - 05:30 PM)',
    joinedDate: 'August 10, 2024',
    avatarInitials: 'NP',
    permissions: [
      'create_booking',
      'view_status',
      'prepare_goods',
    ],
    lastLogin: 'Yesterday, 04:30 PM',
    workstation: 'Dock Terminal #01',
  },
  {
    id: 'usr-003',
    email: 'jayasinghe@smartfleet.com',
    password: 'kandy123',
    name: 'A. Jayasinghe',
    role: 'Store Manager',
    store: 'Kandy Branch Store',
    storeId: 'kandy',
    storeHub: 'Central Regional Hub',
    storeAddress: '789 Factory Ln, Kandy',
    bay: 'Bay 1 (Regional Dispatch)',
    employeeId: 'EMP-ST-0390',
    phone: '+94 81 234 5678',
    department: 'Regional Dispatch & Warehouse',
    shift: 'Full Day Shift (08:00 AM - 05:00 PM)',
    joinedDate: 'January 20, 2023',
    avatarInitials: 'AJ',
    permissions: [
      'create_booking',
      'edit_booking',
      'cancel_booking',
      'confirm_handover',
      'confirm_receipt',
      'view_reports',
    ],
    lastLogin: 'Today, 07:45 AM',
    workstation: 'Kandy Logistics Terminal',
  },
];

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored store user', e);
  }
  // Default to Yasith Wijesinghe (Store Manager) for initial load
  return DEMO_ACCOUNTS[0];
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || 'sf_demo_jwt_token_yasith');

  // Sync token into localStorage on mount if missing
  useEffect(() => {
    if (user && !localStorage.getItem(TOKEN_KEY)) {
      localStorage.setItem(TOKEN_KEY, 'sf_demo_jwt_token_yasith');
    }
  }, [user]);

  // Login handler
  const login = (email, password, storeId = null) => {
    const cleanEmail = email.trim().toLowerCase();
    const account = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === cleanEmail && acc.password === password
    );

    if (account) {
      // If a specific store was selected during login, update the assigned store
      let loggedUser = { ...account };
      if (storeId && storeId !== account.storeId) {
        if (storeId === 'kandy') {
          loggedUser.store = 'Kandy Branch Store';
          loggedUser.storeId = 'kandy';
          loggedUser.storeHub = 'Central Regional Hub';
          loggedUser.storeAddress = '789 Factory Ln, Kandy';
        } else if (storeId === 'galle') {
          loggedUser.store = 'Galle Store';
          loggedUser.storeId = 'galle';
          loggedUser.storeHub = 'Southern Depot';
          loggedUser.storeAddress = '456 Harbor Rd, Galle';
        } else {
          loggedUser.store = 'Colombo Central Store';
          loggedUser.storeId = 'colombo';
          loggedUser.storeHub = 'Main Logistics Hub';
          loggedUser.storeAddress = '123 Industrial Ave, Colombo 03';
        }
      }

      loggedUser.lastLogin = 'Just now';
      const fakeToken = `sf_token_${loggedUser.id}_${Date.now()}`;

      setUser(loggedUser);
      setToken(fakeToken);

      localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser));
      localStorage.setItem(TOKEN_KEY, fakeToken);
      return { success: true, user: loggedUser };
    }

    return {
      success: false,
      error: 'Invalid email or password. You can use the quick demo login buttons below.',
    };
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  // Update profile handler
  const updateProfile = (updatedFields) => {
    if (!user) return false;

    // Recalculate initials if name changed
    let avatarInitials = user.avatarInitials;
    if (updatedFields.name) {
      const parts = updatedFields.name.trim().split(' ');
      if (parts.length >= 2) {
        avatarInitials = `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      } else if (parts.length === 1 && parts[0].length > 0) {
        avatarInitials = parts[0].substring(0, 2).toUpperCase();
      }
    }

    const updatedUser = {
      ...user,
      ...updatedFields,
      avatarInitials,
    };

    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    return true;
  };

  // Change password handler
  const changePassword = (currentPassword, newPassword) => {
    if (!user) return { success: false, error: 'Not authenticated' };

    if (user.password && user.password !== currentPassword) {
      return { success: false, error: 'Current password does not match records.' };
    }

    if (newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }

    const updatedUser = {
      ...user,
      password: newPassword,
    };

    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        login,
        logout,
        updateProfile,
        changePassword,
        demoAccounts: DEMO_ACCOUNTS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
