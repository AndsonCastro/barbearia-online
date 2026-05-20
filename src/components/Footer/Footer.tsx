import React from 'react';
import { Scissors, Instagram, MessageCircle, Heart } from 'lucide-react';

const WHATSAPP_NUMBER = '5585883677816';
const WHATSAPP_MESSAGE = encodeURIComponent('Olá! Gostaria de informações sobre agendamento na Barbearia Online.');

const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer style={{ backgroundColor: '#060606', borderTop: '1px solid #1a1a1a' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Scissors className="w-5 h-5" style={{ color: '#c9a84c' }} />
              <span
                className="text-xl font-bold tracking-widest uppercase"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Barbearia <span style={{ color: '#c9a84c' }}>Online</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#666' }}>
              Seu estilo, nossa especialidade. Barbeiros profissionais, ambiente premium e
              agendamento online para sua comodidade.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-bold tracking-wide uppercase mb-4" style={{ color: '#888' }}>
              Navegação
            </h4>
            <ul className="space-y-2">
              {[
                { href: '#servicos', label: 'Serviços' },
                { href: '#barbeiros', label: 'Barbeiros' },
                { href: '#horarios', label: 'Horários' },
                { href: '#contato', label: 'Contato' },
                { href: '/admin', label: 'Área Admin' },
              ].map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm transition-colors duration-200"
                    style={{ color: '#666' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#c9a84c')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#666')}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold tracking-wide uppercase mb-4" style={{ color: '#888' }}>
              Fale Conosco
            </h4>
            <div className="space-y-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm transition-colors duration-200"
                style={{ color: '#666' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#25d366')}
                onMouseLeave={e => (e.currentTarget.style.color = '#666')}
              >
                <MessageCircle className="w-4 h-4" />
                +55 (85) 8836-7816
              </a>
              <a
                href="#"
                className="flex items-center gap-2 text-sm transition-colors duration-200"
                style={{ color: '#666' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#e1306c')}
                onMouseLeave={e => (e.currentTarget.style.color = '#666')}
              >
                <Instagram className="w-4 h-4" />
                @barbearia.online
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-8 border-t"
          style={{ borderColor: '#1a1a1a' }}
        >
          <p className="text-xs" style={{ color: '#444' }}>
            © {year} Barbearia Online. Todos os direitos reservados.
          </p>
          <p className="text-xs flex items-center gap-1" style={{ color: '#444' }}>
            Feito com <Heart className="w-3 h-3 fill-current" style={{ color: '#c9a84c' }} /> para barbeiros profissionais
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
