import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import UserProfile from './pages/UserProfile';
import BookingStatus from './pages/BookingStatus';
import CreateBooking from './pages/CreateBooking';
import EditBooking from './pages/EditBooking';

function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <Router>
          <Routes>
            {/* Public Authentication Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Store Workspace Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Default redirect to Booking Status */}
              <Route index element={<Navigate to="/bookings/status" replace />} />

              {/* Booking Management Routes */}
              <Route path="bookings/status" element={<BookingStatus />} />
              <Route path="bookings/create" element={<CreateBooking />} />
              <Route path="bookings/:id/edit" element={<EditBooking />} />

              {/* Sprint 2: User Profile Route */}
              <Route path="profile" element={<UserProfile />} />

              {/* Fallback routes */}
              <Route path="bookings" element={<Navigate to="/bookings/status" replace />} />
              <Route path="*" element={<Navigate to="/bookings/status" replace />} />
            </Route>
          </Routes>
        </Router>
      </BookingProvider>
    </AuthProvider>
  );
}

export default App;
