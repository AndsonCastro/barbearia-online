import React, { useState, useEffect, useCallback } from 'react';
import { Scissors, LogOut, Search, Trash2, RefreshCw, Eye, Loader2 } from 'lucide-react';
import { Appointment, AppointmentStatus, Barber, Service } from '../../types';
import { supabase } from '../../lib/supabase';
import {
  getAppointments,
  getBarbers,
  getServices,
  updateAppointmentStatus,
  deleteAppointment,
} from '../../lib/api';
import { formatDate, formatPhone, formatPrice } from '../../utils/helpers';

const STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; bg: string; color: string; border: string }
> = {
  agendado: {
    label: 'Agendado',
    bg: 'rgba(59,130,246,0.12)',
    color: '#60a5fa',
    border: 'rgba(59,130,246,0.25)',
  },
  confirmado: {
    label: 'Confirmado',
    bg: 'rgba(34,197,94,0.12)',
    color: '#4ade80',
    border: 'rgba(34,197,94,0.25)',
  },
  concluido: {
    label: 'Concluído',
    bg: 'rgba(148,163,184,0.12)',
    color: '#94a3b8',
    border: 'rgba(148,163,184,0.25)',
  },
  cancelado: {
    label: 'Cancelado',
    bg: 'rgba(239,68,68,0.12)',
    color: '#f87171',
    border: 'rgba(239,68,68,0.25)',
  },
};

const Admin: React.FC = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const [filterDate, setFilterDate] = useState('');
  const [filterBarber, setFilterBarber] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [apts, brbs, svcs] = await Promise.all([
        getAppointments(),
        getBarbers(),
        getServices(),
      ]);
      setAppointments(apts);
      setBarbers(brbs);
      setServices(svcs);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  // Verificar sessão existente ao montar
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuth(true);
        loadData();
      }
      setIsCheckingAuth(false);
    });

    // Ouvir mudanças de auth (login/logout em outras abas)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuth(!!session);
      if (session) loadData();
    });

    return () => subscription.unsubscribe();
  }, [loadData]);

  // Realtime: escutar novos agendamentos
  useEffect(() => {
    if (!isAuth) return;

    const channel = supabase
      .channel('appointments-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        () => { loadData(); }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [isAuth, loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoginError('Email ou senha incorretos.');
    }
    setIsLoggingIn(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAppointments([]);
    setBarbers([]);
    setServices([]);
    setEmail('');
    setPassword('');
  };

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(id, status);
      setAppointments(prev =>
        prev.map(a => (a.id === id ? { ...a, status } : a))
      );
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteAppointment(id);
      setAppointments(prev => prev.filter(a => a.id !== id));
      setDeleteId(null);
    } catch (err) {
      console.error('Erro ao excluir:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const getServiceName = (id: string) => services.find(s => s.id === id)?.name ?? id;
  const getBarberName = (id: string) => barbers.find(b => b.id === id)?.name ?? id;
  const getServicePrice = (id: string) => services.find(s => s.id === id)?.price ?? 0;

  const filtered = appointments
    .filter(a => !filterDate || a.date === filterDate)
    .filter(a => !filterBarber || a.barberId === filterBarber)
    .filter(a => !filterStatus || a.status === filterStatus)
    .filter(a =>
      !search ||
      a.clientName.toLowerCase().includes(search.toLowerCase()) ||
      a.clientPhone.includes(search)
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  // Stats
  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const todayAppointments = appointments.filter(a => a.date === todayStr && a.status !== 'cancelado');
  const todayRevenue = todayAppointments.reduce((sum, a) => sum + getServicePrice(a.serviceId), 0);
  const serviceCounts: Record<string, number> = {};
  appointments
    .filter(a => a.status !== 'cancelado')
    .forEach(a => { serviceCounts[a.serviceId] = (serviceCounts[a.serviceId] ?? 0) + 1; });
  const topService = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0];

  // ── Carregando sessão ──
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0a0a' }}>
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#c9a84c' }} />
      </div>
    );
  }

  // ── Login Screen ──
  if (!isAuth) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: '#0a0a0a' }}
      >
        <div
          className="w-full max-w-sm rounded-2xl p-8 border"
          style={{ backgroundColor: '#111111', borderColor: '#1e1e1e' }}
        >
          <div className="flex items-center gap-2 justify-center mb-8">
            <Scissors className="w-5 h-5" style={{ color: '#c9a84c' }} />
            <span
              className="text-xl font-bold tracking-widest uppercase"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Barbearia <span style={{ color: '#c9a84c' }}>Admin</span>
            </span>
          </div>

          <h2 className="text-lg font-bold text-center mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Área Administrativa
          </h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#888' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@barbearia.com"
                required
                className="w-full p-3 rounded-lg text-white text-sm focus:outline-none transition-colors"
                style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
                onFocus={e => (e.target.style.borderColor = '#c9a84c')}
                onBlur={e => (e.target.style.borderColor = '#2a2a2a')}
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#888' }}>
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full p-3 rounded-lg text-white text-sm focus:outline-none transition-colors"
                style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
                onFocus={e => (e.target.style.borderColor = '#c9a84c')}
                onBlur={e => (e.target.style.borderColor = '#2a2a2a')}
              />
            </div>

            {loginError && (
              <p className="text-xs text-center" style={{ color: '#f87171' }}>
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-sm font-bold text-sm transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ backgroundColor: '#c9a84c', color: '#0a0a0a' }}
            >
              {isLoggingIn ? <><Loader2 className="w-4 h-4 animate-spin" /> Entrando...</> : 'Entrar'}
            </button>
          </form>

          <p className="text-xs text-center mt-4" style={{ color: '#444' }}>
            <a href="/" style={{ color: '#666' }}>← Voltar ao site</a>
          </p>
        </div>
      </div>
    );
  }

  // ── Dashboard ──
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0a' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 px-4 sm:px-8 py-4 flex items-center justify-between"
        style={{
          backgroundColor: 'rgba(10,10,10,0.97)',
          borderBottom: '1px solid #1e1e1e',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4" style={{ color: '#c9a84c' }} />
          <span
            className="font-bold tracking-widest uppercase text-sm"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Admin <span style={{ color: '#c9a84c' }}>Dashboard</span>
          </span>
          {/* Indicador realtime */}
          <span className="flex items-center gap-1 ml-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px]" style={{ color: '#4ade80' }}>ao vivo</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={isLoadingData}
            className="p-2 rounded-lg transition-colors disabled:opacity-40"
            style={{ color: '#666' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#c9a84c')}
            onMouseLeave={e => (e.currentTarget.style.color = '#666')}
            title="Recarregar"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} />
          </button>
          <a
            href="/"
            className="p-2 rounded-lg transition-colors"
            style={{ color: '#666' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#ccc')}
            onMouseLeave={e => (e.currentTarget.style.color = '#666')}
            title="Ver site"
          >
            <Eye className="w-4 h-4" />
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            style={{ color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <LogOut className="w-3.5 h-3.5" /> Sair
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: 'Agendamentos Hoje',
              value: todayAppointments.length,
              sub: 'do dia atual',
              color: '#c9a84c',
            },
            {
              label: 'Faturamento Prev.',
              value: formatPrice(todayRevenue),
              sub: 'hoje',
              color: '#4ade80',
            },
            {
              label: 'Total Geral',
              value: appointments.filter(a => a.status !== 'cancelado').length,
              sub: 'agendamentos ativos',
              color: '#60a5fa',
            },
            {
              label: 'Serviço + Popular',
              value: topService ? getServiceName(topService[0]) : '—',
              sub: topService ? `${topService[1]}x agendado` : 'sem dados',
              color: '#f472b6',
            },
          ].map(stat => (
            <div
              key={stat.label}
              className="p-5 rounded-xl border"
              style={{ backgroundColor: '#111111', borderColor: '#1e1e1e' }}
            >
              <p className="text-xs font-medium mb-2" style={{ color: '#666' }}>
                {stat.label}
              </p>
              <p
                className="text-xl font-bold leading-tight"
                style={{ color: stat.color, fontFamily: 'Playfair Display, serif' }}
              >
                {stat.value}
              </p>
              <p className="text-xs mt-1" style={{ color: '#444' }}>
                {stat.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div
          className="p-4 rounded-xl border mb-6 flex flex-col sm:flex-row gap-3"
          style={{ backgroundColor: '#111111', borderColor: '#1e1e1e' }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#555' }} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nome ou telefone..."
              className="w-full pl-9 pr-3 py-2.5 rounded-lg text-white text-sm focus:outline-none"
              style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
              onFocus={e => (e.target.style.borderColor = '#c9a84c')}
              onBlur={e => (e.target.style.borderColor = '#2a2a2a')}
            />
          </div>

          <input
            type="date"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
            style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', colorScheme: 'dark' }}
            onFocus={e => (e.target.style.borderColor = '#c9a84c')}
            onBlur={e => (e.target.style.borderColor = '#2a2a2a')}
          />

          <select
            value={filterBarber}
            onChange={e => setFilterBarber(e.target.value)}
            className="px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none cursor-pointer"
            style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
          >
            <option value="">Todos os barbeiros</option>
            {barbers.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none cursor-pointer"
            style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
          >
            <option value="">Todos os status</option>
            {(Object.keys(STATUS_CONFIG) as AppointmentStatus[]).map(s => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>

          {(filterDate || filterBarber || filterStatus || search) && (
            <button
              onClick={() => { setFilterDate(''); setFilterBarber(''); setFilterStatus(''); setSearch(''); }}
              className="px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
              style={{ color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.06)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              Limpar
            </button>
          )}
        </div>

        {/* Table */}
        <div
          className="rounded-xl border overflow-hidden"
          style={{ backgroundColor: '#111111', borderColor: '#1e1e1e' }}
        >
          {isLoadingData ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#c9a84c' }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center" style={{ color: '#555' }}>
              <Scissors className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhum agendamento encontrado.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid #1e1e1e' }}>
                    {['Cliente', 'Serviço', 'Barbeiro', 'Data & Hora', 'Status', 'Ações'].map(h => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide"
                        style={{ color: '#555' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((apt, idx) => {
                    const sc = STATUS_CONFIG[apt.status];
                    return (
                      <tr
                        key={apt.id}
                        className="transition-colors"
                        style={{ borderBottom: idx < filtered.length - 1 ? '1px solid #1a1a1a' : 'none' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#141414')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium" style={{ color: '#e0e0e0' }}>{apt.clientName}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#666' }}>{formatPhone(apt.clientPhone)}</p>
                          {apt.observations && (
                            <p className="text-xs mt-0.5 italic" style={{ color: '#555' }}>{apt.observations}</p>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <p style={{ color: '#ccc' }}>{getServiceName(apt.serviceId)}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#c9a84c' }}>
                            {formatPrice(getServicePrice(apt.serviceId))}
                          </p>
                        </td>

                        <td className="px-4 py-3" style={{ color: '#aaa' }}>
                          {getBarberName(apt.barberId)}
                        </td>

                        <td className="px-4 py-3">
                          <p className="font-semibold" style={{ color: '#e0e0e0' }}>{formatDate(apt.date)}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#888' }}>{apt.time}</p>
                        </td>

                        <td className="px-4 py-3">
                          <select
                            value={apt.status}
                            onChange={e => handleStatusChange(apt.id, e.target.value as AppointmentStatus)}
                            className="px-2.5 py-1.5 rounded-full text-xs font-bold cursor-pointer border focus:outline-none"
                            style={{ backgroundColor: sc.bg, color: sc.color, borderColor: sc.border }}
                          >
                            {(Object.keys(STATUS_CONFIG) as AppointmentStatus[]).map(s => (
                              <option key={s} value={s} style={{ backgroundColor: '#1a1a1a', color: '#fff' }}>
                                {STATUS_CONFIG[s].label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-3">
                          <button
                            onClick={() => setDeleteId(apt.id)}
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ color: '#555' }}
                            onMouseEnter={e => {
                              e.currentTarget.style.color = '#f87171';
                              e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.08)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.color = '#555';
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                            title="Excluir agendamento"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <p className="text-xs mt-3 text-right" style={{ color: '#444' }}>
            {filtered.length} agendamento{filtered.length !== 1 ? 's' : ''} exibido{filtered.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}
            onClick={() => !isDeleting && setDeleteId(null)}
          />
          <div
            className="relative w-full max-w-sm rounded-2xl p-6 border"
            style={{ backgroundColor: '#111111', borderColor: '#2a2a2a' }}
          >
            <h3 className="text-base font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
              Confirmar exclusão
            </h3>
            <p className="text-sm mb-6" style={{ color: '#888' }}>
              Esta ação não pode ser desfeita. Deseja realmente excluir este agendamento?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors disabled:opacity-40"
                style={{ borderColor: '#2a2a2a', color: '#888' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1a1a1a')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ backgroundColor: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }}
                onMouseEnter={e => !isDeleting && (e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.25)')}
                onMouseLeave={e => !isDeleting && (e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.15)')}
              >
                {isDeleting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Excluindo...</> : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
