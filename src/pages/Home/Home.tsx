import React from 'react';
import Hero from '../../components/Hero/Hero';
import Services from '../../components/Services/Services';
import Barbers from '../../components/Barbers/Barbers';
import Schedule from '../../components/Schedule/Schedule';
import Contact from '../../components/Contact/Contact';
import { Service } from '../../types';

interface HomeProps {
  onBookingOpen: (service?: Service) => void;
}

const Home: React.FC<HomeProps> = ({ onBookingOpen }) => {
  return (
    <main>
      <Hero onBookingOpen={() => onBookingOpen()} />
      <Services onBookingWithService={service => onBookingOpen(service)} />
      <Barbers onBookingOpen={() => onBookingOpen()} />
      <Schedule />
      <Contact />
    </main>
  );
};

export default Home;
