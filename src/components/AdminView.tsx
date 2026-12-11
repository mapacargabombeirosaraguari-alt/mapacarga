import {
  AlertCircle,
  AlertTriangle,
  ClipboardCheck,
  Database,
  FileBarChart2,
  FolderOpen,
  Layers,
  Loader2,
  LogOut,
  RefreshCw,
  Settings,
  Users,
  Wrench,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { signOutAdminSession } from '../lib/firebase';
import { traduzirErroAmigavel } from '../lib/formatters';
import {
  carregarPainelAdmin,
  executarImportacaoOficialAdmin,
  sincronizarOpcoesPublicas,
  verificarPermissaoAdminAtual,
  type PainelPendenciasAdmin,
} from '../services/adminService';
import type { OpcoesPublicasData } from '../services/publicService';
import { AdminAuthCard } from './admin/AdminAuthCard';
import { AdminCatalogoTab } from './admin/AdminCatalogoTab';
import { AdminEstruturaTab, type EstruturaSecao } from './admin/AdminEstruturaTab';
import { AdminLinksTab } from './admin/AdminLinksTab';
import { AdminPendenciasTab } from './admin/AdminPendenciasTab';
import { AdminRelatorioTab } from './admin/AdminRelatorioTab';
import { AdminSistemaTab } from './admin/AdminSistemaTab';

type AdminTab =
  | 'pendencias'
  | 'catalogo'
  | 'estrutura'
  | 'relatorio'
  | 'links'
  | 'sistema';

interface AdminViewProps {
  opcoes: OpcoesPublicasData | null;
  onRefreshGlobal: () => Promise<void>;
}

export function AdminView({ opcoes, onRefreshGlobal }: AdminViewProps) {
  const [authLoading, setAuthLoading] = useState(true);
  const [authState, setAuthState] = useState<Awaited<
    ReturnType<typeof verificarPermissaoAdminAtual>
  >>({ isAdmin: false, email: null, emailVerified: false });

  const [tab, setTab] = useState<AdminTab>('pendencias');
  const [estruturaSec, setEstruturaSec] = useState<EstruturaSecao>('unidades');
  const [painel, setPainel] = useState<PainelPendenciasAdmin | null>(null);
  const [loadingPainel, setLoadingPainel] = useState(false);
  const [importingBase, setImportingBase] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const carregarDadosAdmin = useCallback(async () => {
    setLoadingPainel(true);
    setError('');
    try {
      const p = await carregarPainelAdmin();
      setPainel(p);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoadingPainel(false);
    }
  }, []);

  const checarSessao = useCallback(async () => {
    setAuthLoading(true);
    try {
      const st = await verificarPermissaoAdminAtual();
      setAuthState(st);
      if (st.isAdmin) {
        await carregarDadosAdmin();
      }
    } finally {
      setAuthLoading(false);
    }
  }, [carregarDadosAdmin]);

  useEffect(() => {
    checarSessao();
  }, [checarSessao]);

  const handleImportarAgora = async () => {
    setImportingBase(true);
    setError('');
    setFeedback('');
    try {
      const res = await executarImportacaoOficialAdmin(false);
      await sincronizarOpcoesPublicas();
      await onRefreshGlobal();
      await carregarDadosAdmin();
      setFeedback(
        res.alreadyImported
          ? 'Base oficial já importada e sincronizada.'
          : `Importação concluída: ${res.summary?.totalDataRows || 1888} registros gravados no Firestore!`
      );
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setImportingBase(false);
    }
  };

  if (authLoading) {
    return (
      <div className="bg-white border border-[#d4deda] rounded-xl p-10 flex items-center justify-center gap-2 text-sm text-[#556b65]">
        <Loader2 className="w-5 h-5 animate-spin text-[#27564d]" />
        Verificando credenciais administrativas...
      </div>
    );
  }

  if (!authState.isAdmin) {
    return (
      <AdminAuthCard
        currentEmail={authState.email}
        emailVerified={authState.emailVerified}
        motivo={authState.motivo}
        onAuthenticated={checarSessao}
      />
    );
  }

  const totalPendentes =
    (painel?.pendentesMateriais.length || 0) +
    (painel?.pendentesViatura.length || 0) +
    (painel?.geraisPendentes.length || 0);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#d4deda] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#27564d]">
            Sessão Administrativa Verificada
          </p>
          <p className="text-sm font-medium text-[#14221f] font-mono-num">{authState.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={carregarDadosAdmin}
            disabled={loadingPainel}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] px-3.5 text-xs font-semibold text-[#14221f]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingPainel ? 'animate-spin' : ''}`} />
            Atualizar Painel
          </button>
          <button
            type="button"
            onClick={() => signOutAdminSession().then(() => checarSessao())}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-white hover:bg-red-50 hover:text-[#a62626] px-3.5 text-xs font-semibold text-[#556b65]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair do Admin
          </button>
        </div>
      </div>

      {opcoes && !opcoes.migrationCompleted && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div className="space-y-1">
            <p className="font-bold text-sm text-[#9e5a08]">
              Importação Oficial Inicial Pendente (1.888 registros / 31 tabelas)
            </p>
            <p className="text-xs text-[#14221f]">
              Clique ao lado para gravar no Firestore toda a carga, pendências históricas, efetivo,
              versões oficiais e a unidade derivada SAO.
            </p>
          </div>
          <button
            type="button"
            disabled={importingBase}
            onClick={handleImportarAgora}
            className="min-h-[44px] shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4 disabled:opacity-60"
          >
            {importingBase ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            Importar Base Oficial Agora
          </button>
        </div>
      )}

      {painel && painel.alertasManutencao.length > 0 && (
        <section
          className={`rounded-xl border p-4 space-y-3 no-print ${
            painel.alertasManutencao.some((a) => a.status === 'VENCIDO')
              ? 'bg-red-50/80 border-red-300'
              : 'bg-amber-50/80 border-amber-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  painel.alertasManutencao.some((a) => a.status === 'VENCIDO')
                    ? 'text-[#a62626]'
                    : 'text-[#9e5a08]'
                }`}
              />
              <div>
                <h3 className="font-bold text-sm text-[#14221f]">
                  Avisos de Manutenção Preventiva de Viaturas ({painel.alertasManutencao.length})
                </h3>
                <p className="text-xs text-[#556b65]">
                  Itens próximos do limite ou com troca vencida conforme hodômetro e datas cadastradas.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEstruturaSec('manutencao');
                setTab('estrutura');
              }}
              className="min-h-[38px] shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-3.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              Gerenciar Manutenção
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {painel.alertasManutencao.map((al, idx) => (
              <div
                key={`${al.unidade}-${al.item}-${idx}`}
                className={`rounded-lg border p-2.5 text-xs bg-white ${
                  al.status === 'VENCIDO' ? 'border-red-300' : 'border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#14221f]">{al.unidadeNome}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      al.status === 'VENCIDO'
                        ? 'bg-red-100 text-[#a62626]'
                        : 'bg-amber-100 text-[#9e5a08]'
                    }`}
                  >
                    {al.status === 'VENCIDO' ? 'VENCIDO' : 'PRÓXIMO'}
                  </span>
                </div>
                <p className="font-semibold text-[#27564d] mt-1">{al.tituloItem}</p>
                <p className="text-[#556b65] mt-0.5">{al.motivo}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#a62626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-sm text-[#1b5e3d]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 border-b border-[#d4deda] pb-3 no-print">
        <button
          type="button"
          onClick={() => setTab('pendencias')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold border transition-colors ${
            tab === 'pendencias'
              ? 'bg-[#14221f] text-white border-[#14221f]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          Pendências ({totalPendentes})
        </button>
        <button
          type="button"
          onClick={() => setTab('catalogo')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold border transition-colors ${
            tab === 'catalogo'
              ? 'bg-[#14221f] text-white border-[#14221f]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Layers className="w-4 h-4" />
          Catálogo, Viaturas & Obs.
        </button>
        <button
          type="button"
          onClick={() => setTab('estrutura')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold border transition-colors ${
            tab === 'estrutura'
              ? 'bg-[#14221f] text-white border-[#14221f]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Users className="w-4 h-4" />
          Unidades, Efetivo & Transferências
        </button>
        <button
          type="button"
          onClick={() => setTab('relatorio')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold border transition-colors ${
            tab === 'relatorio'
              ? 'bg-[#14221f] text-white border-[#14221f]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <FileBarChart2 className="w-4 h-4" />
          Relatório 90 dias
        </button>
        <button
          type="button"
          onClick={() => setTab('links')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold border transition-colors ${
            tab === 'links'
              ? 'bg-[#14221f] text-white border-[#14221f]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          Links Úteis
        </button>
        <button
          type="button"
          onClick={() => setTab('sistema')}
          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold border transition-colors ${
            tab === 'sistema'
              ? 'bg-[#14221f] text-white border-[#14221f]'
              : 'bg-white text-[#14221f] border-[#d4deda] hover:bg-[#f4f7f5]'
          }`}
        >
          <Settings className="w-4 h-4" />
          Sistema, Backup & Flags
        </button>
      </div>

      {tab === 'pendencias' &&
        (painel ? (
          <AdminPendenciasTab painel={painel} onRefresh={carregarDadosAdmin} />
        ) : (
          <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
            Carregando pendências...
          </div>
        ))}

      {tab === 'catalogo' && (
        <AdminCatalogoTab
          unidades={painel?.unidades || []}
          onRefreshPainel={carregarDadosAdmin}
        />
      )}

      {tab === 'estrutura' && (
        <AdminEstruturaTab
          initialSection={estruturaSec}
          onRefreshGlobal={onRefreshGlobal}
          onRefreshPainel={carregarDadosAdmin}
        />
      )}

      {tab === 'relatorio' && (
        <AdminRelatorioTab
          unidades={painel?.unidades || []}
          alas={opcoes?.alas || []}
        />
      )}

      {tab === 'links' && <AdminLinksTab />}

      {tab === 'sistema' && (
        <AdminSistemaTab
          p058Enabled={opcoes?.p058Enabled === true}
          p057Marco={opcoes?.p057Marco || ''}
          onRefreshGlobal={onRefreshGlobal}
        />
      )}
    </div>
  );
}
