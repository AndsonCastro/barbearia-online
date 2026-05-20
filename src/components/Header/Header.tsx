import React, { useState, useEffect } from 'react';
import { Menu, X, Scissors } from 'lucide-react';

interface HeaderProps {
  onBookingOpen: () => void;
}

const NAV_LINKS = [
  { href: '#servicos', label: 'Serviços' },
  { href: '#barbeiros', label: 'Barbeiros' },
  { href: '#horarios', label: 'Horários' },
  { href: '#contato', label: 'Contato' },
];

const Header: React.FC<HeaderProps> = ({ onBookingOpen }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'shadow-2xl' : ''
      }`}
      style={{
        backgroundColor: scrolled ? 'rgba(10,10,10,0.97)' : 'transparent',
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(201,168,76,0.15)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <a href="#inicio" className="flex items-center gap-2 group select-none">
            <Scissors
              className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12"
              style={{ color: '#c9a84c' }}
            />
            <span
              className="text-xl font-bold tracking-widest uppercase"
              style={{ fontFamily: 'Playfair Display, serif', letterSpacing: '0.12em' }}
            >
              Barbearia{' '}
              <span style={{ color: '#c9a84c' }}>Online</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium tracking-wide transition-colors duration-200"
                style={{ color: '#a0a0a0' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#c9a84c')}
                onMouseLeave={e => (e.currentTarget.style.color = '#a0a0a0')}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA + Mobile toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBookingOpen}
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold tracking-wide rounded-sm transition-all duration-200 hover:brightness-110 hover:shadow-lg"
              style={{ backgroundColor: '#c9a84c', color: '#0a0a0a', boxShadow: '0 4px 14px rgba(201,168,76,0.25)' }}
            >
              Agendar Agora
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-md transition-colors"
              style={{ color: '#a0a0a0' }}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div
            className="md:hidden pb-6 border-t"
            style={{ borderColor: 'rgba(201,168,76,0.15)' }}
          >
            <nav className="flex flex-col mt-4 gap-1">
              {NAV_LINKS.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 text-sm font-medium rounded-md transition-colors"
                  style={{ color: '#a0a0a0' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.backgroundColor = '#1a1a1a';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = '#a0a0a0';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {link.label}
                </a>
              ))}
              <button
                onClick={() => { onBookingOpen(); setMenuOpen(false); }}
                className="mx-4 mt-3 py-3 text-sm font-bold rounded-sm"
                style={{ backgroundColor: '#c9a84c', color: '#0a0a0a' }}
              >
                Agendar Agora
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
