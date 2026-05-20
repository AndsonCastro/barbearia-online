import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import BookingModal from './components/Booking/BookingModal';
import Home from './pages/Home/Home';
import Admin from './pages/Admin/Admin';
import { Service } from './types';

const App: React.FC = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preSelectedService, setPreSelectedService] = useState<Service | null>(null);

  const openBooking = (service?: Service) => {
    setPreSelectedService(service ?? null);
    setBookingOpen(true);
  };

  const closeBooking = () => {
    setBookingOpen(false);
    setPreSelectedService(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Header onBookingOpen={() => openBooking()} />
              <Home onBookingOpen={openBooking} />
              <Footer />
              <BookingModal
                isOpen={bookingOpen}
                onClose={closeBooking}
                preSelectedService={preSelectedService}
              />
            </>
          }
        />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
