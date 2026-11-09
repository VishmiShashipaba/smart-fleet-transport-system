import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import Layout from './components/Layout';
import BookingStatus from './pages/BookingStatus';
import CreateBooking from './pages/CreateBooking';
import EditBooking from './pages/EditBooking';

function App() {
  return (
    <BookingProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Redirect root to Booking Status */}
            <Route index element={<Navigate to="/bookings/status" replace />} />

            {/* Sprint 1 Routes: Create, Edit, Status */}
            <Route path="bookings/status" element={<BookingStatus />} />
            <Route path="bookings/create" element={<CreateBooking />} />
            <Route path="bookings/:id/edit" element={<EditBooking />} />

            {/* Fallback routes */}
            <Route path="bookings" element={<Navigate to="/bookings/status" replace />} />
            <Route path="*" element={<Navigate to="/bookings/status" replace />} />
          </Route>
        </Routes>
      </Router>
    </BookingProvider>
  );
}

export default App;
