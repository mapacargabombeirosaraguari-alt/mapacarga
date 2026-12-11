import {
  ClipboardCheck,
  FileBarChart2,
  Flame,
  FolderOpen,
  Home,
  Loader2,
  Repeat,
  Shield,
  Truck,
} from 'lucide-react';
import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { type AppTab, HomeView } from './components/HomeView';
import { carregarOpcoesPublicas, type OpcoesPublicasData } from './services/publicService';

const MateriaisView = lazy(() =>
  import('./components/MateriaisView').then((m) => ({ default: m.MateriaisView }))
);
const ViaturaView = lazy(() =>
  import('./components/ViaturaView').then((m) => ({ default: m.ViaturaView }))
);
const RelatorioCbuView = lazy(() =>
  import('./components/RelatorioCbuView').then((m) => ({ default: m.RelatorioCbuView }))
);
const ServicoP058View = lazy(() =>
  import('./components/ServicoP058View').then((m) => ({ default: m.ServicoP058View }))
);
const LinksView = lazy(() =>
  import('./components/LinksView').then((m) => ({ default: m.LinksView }))
);
const AdminView = lazy(() =>
  import('./components/AdminView').then((m) => ({ default: m.AdminView }))
);

function parseInitialParams(): { tab: AppTab; unidadeId: string } {
  if (typeof window === 'undefined') return { tab: 'inicio', unidadeId: '' };
  const params = new URLSearchParams(window.location.search);
  const rawTab = (params.get('tab') || params.get('v') || '').toLowerCase();
  const rawUnidade = params.get('unidade') || params.get('u') || '';
  const validTabs: AppTab[] = [
    'inicio',
    'materiais',
    'viatura',
    'relatorio',
    'servico',
    'links',
    'admin',
  ];
  const tab = validTabs.includes(rawTab as AppTab) ? (rawTab as AppTab) : 'inicio';
  // P060: nunca selecionar unidade automaticamente quando não houver QR Code explícito
  return { tab, unidadeId: rawUnidade };
}

function AppContent() {
  const initial = parseInitialParams();
  const [tab, setTab] = useState<AppTab>(initial.tab);
  const [initialUnidade, setInitialUnidade] = useState<string>(initial.unidadeId);

  const [opcoes, setOpcoes] = useState<OpcoesPublicasData | null>(null);
  const [loadingOpcoes, setLoadingOpcoes] = useState(true);

  const refreshOpcoes = useCallback(async (forceRefresh = false) => {
    setLoadingOpcoes(true);
    try {
      const res = await carregarOpcoesPublicas(forceRefresh);
      setOpcoes(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOpcoes(false);
    }
  }, []);

  useEffect(() => {
    refreshOpcoes(false);
  }, [refreshOpcoes]);

  useEffect(() => {
    if (opcoes && tab === 'servico' && !opcoes.p058Enabled) {
      setTab('inicio');
    }
  }, [opcoes, tab]);

  const navigate = (nextTab: AppTab, extra?: { unidadeId?: string }) => {
    if (nextTab === 'servico' && !opcoes?.p058Enabled) return;
    setInitialUnidade(extra?.unidadeId || '');
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: {
    id: AppTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'inicio', label: 'Início', mobileLabel: 'Início', icon: Home },
    { id: 'materiais', label: 'Materiais', mobileLabel: 'Materiais', icon: ClipboardCheck },
    { id: 'viatura', label: 'Viaturas', mobileLabel: 'Viaturas', icon: Truck },
    { id: 'relatorio', label: 'Relatório CBU', mobileLabel: 'CBU', icon: FileBarChart2 },
    ...(opcoes?.p058Enabled
      ? [{ id: 'servico' as AppTab, label: 'Movimentações', mobileLabel: 'Movim.', icon: Repeat }]
      : []),
    { id: 'links', label: 'Links Úteis', mobileLabel: 'Links', icon: FolderOpen },
    { id: 'admin', label: 'Admin', mobileLabel: 'Admin', icon: Shield },
  ];

  const renderFallback = (
    <div className="bg-white border border-[#d4deda] rounded-2xl p-10 flex items-center justify-center gap-2.5 text-sm text-[#556b65] shadow-xs">
      <Loader2 className="w-5 h-5 animate-spin text-[#27564d]" />
      Carregando módulo...
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7f5] text-[#14221f]">
      <header className="bg-[#27564d] text-white border-b border-[#1b3d37] sticky top-0 z-30 no-print shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-3">
            <button
              type="button"
              onClick={() => navigate('inicio')}
              className="flex items-center gap-3 text-left min-w-0 group"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/15 group-hover:bg-white/20 transition-colors">
                <Flame className="w-5 h-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm sm:text-base leading-tight truncate">
                  Mapa Carga — 2ª Cia BM
                </p>
                <p className="text-[11px] text-white/75 leading-tight truncate font-mono-num">
                  Araguari • Sistema Operacional
                </p>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1" aria-label="Navegação principal">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-semibold transition-all ${
                      active
                        ? 'bg-white text-[#14221f] shadow-xs'
                        : 'text-white/90 hover:bg-[#1b3d37] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-28 md:pb-12">
        {tab === 'inicio' && (
          <HomeView opcoes={opcoes} loading={loadingOpcoes} onNavigate={navigate} />
        )}
        {tab !== 'inicio' && (
          <Suspense fallback={renderFallback}>
            {tab === 'materiais' && (
              <MateriaisView
                opcoes={opcoes}
                initialUnidade={initialUnidade}
                onRefreshOpcoes={() => refreshOpcoes(true)}
              />
            )}
            {tab === 'viatura' && <ViaturaView initialUnidade={initialUnidade} />}
            {tab === 'relatorio' && <RelatorioCbuView />}
            {tab === 'servico' && opcoes?.p058Enabled && (
              <ServicoP058View onSuccessRefreshOptions={() => refreshOpcoes(true)} />
            )}
            {tab === 'links' && <LinksView />}
            {tab === 'admin' && (
              <AdminView opcoes={opcoes} onRefreshGlobal={() => refreshOpcoes(true)} />
            )}
          </Suspense>
        )}
      </main>

      <nav
        className="md:hidden fixed bottom-2 inset-x-2 z-30 bg-white/95 backdrop-blur-md border border-[#d4deda] rounded-2xl flex items-center justify-around px-1 py-1.5 shadow-lg no-print"
        aria-label="Navegação inferior"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`min-h-[48px] flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] px-0.5 transition-all ${
                active
                  ? 'text-[#27564d] bg-[#27564d]/10 font-bold'
                  : 'text-[#556b65] font-medium hover:text-[#14221f]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'scale-110' : ''} transition-transform`} />
              <span className="truncate max-w-full leading-tight">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
