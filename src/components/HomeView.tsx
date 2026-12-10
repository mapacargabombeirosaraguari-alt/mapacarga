import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  FileBarChart2,
  FolderOpen,
  Repeat,
  Shield,
  Truck,
} from 'lucide-react';
import React from 'react';
import type { OpcoesPublicasData } from '../services/publicService';

export type AppTab =
  | 'inicio'
  | 'materiais'
  | 'viatura'
  | 'relatorio'
  | 'servico'
  | 'links'
  | 'admin';

interface HomeViewProps {
  opcoes: OpcoesPublicasData | null;
  loading: boolean;
  onNavigate: (tab: AppTab, extra?: { unidadeId?: string }) => void;
}

export function HomeView({ opcoes, loading, onNavigate }: HomeViewProps) {
  const showSetupWarning =
    !loading && opcoes && (opcoes.anonymousAuthDisabled || !opcoes.migrationCompleted);

  return (
    <div className="space-y-6">
      <section className="bg-gradient-to-br from-white via-white to-[#f4f7f5] border border-[#d4deda] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#27564d]/10 text-[#27564d] text-xs font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#27564d]" />
            2ª Companhia de Bombeiros Militar — Araguari/MG | Sistema Operacional Integrado
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#14221f] tracking-tight">
            Mapa Carga e Operações
          </h1>
          <p className="text-sm sm:text-base text-[#556b65] leading-relaxed">
            Plataforma oficial reformulada com arquitetura full-stack de alta performance (React + TypeScript + Vite + Firebase Firestore), armazenamento persistente seguro, importação determinística de 1.888 registros oficiais e retenção seletiva anual.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-3 space-y-1">
            <p className="text-xs font-bold text-[#27564d] uppercase tracking-wide">Velocidade & Sync</p>
            <p className="text-xs text-[#556b65]">Acesso imediato em nuvem sem lentidão de planilhas legadas ou dependência de Apps Script.</p>
          </div>
          <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-3 space-y-1">
            <p className="text-xs font-bold text-[#27564d] uppercase tracking-wide">Movimentações & P058</p>
            <p className="text-xs text-[#556b65]">Controle dinâmico de indisponibilidade de viaturas, devolução em 1 clique e transferências temporárias.</p>
          </div>
          <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-3 space-y-1">
            <p className="text-xs font-bold text-[#27564d] uppercase tracking-wide">Manutenção & Frota</p>
            <p className="text-xs text-[#556b65]">Hodômetro obrigatório e alertas automáticos de troca de óleo, arrefecimento e bateria para os oficiais.</p>
          </div>
          <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-3 space-y-1">
            <p className="text-xs font-bold text-[#27564d] uppercase tracking-wide">Painel Administrativo</p>
            <p className="text-xs text-[#556b65]">Gestão completa de pendências, efetivo, catálogo de fotos, backups estruturados e relatórios CBU flexíveis.</p>
          </div>
        </div>
      </section>

      {showSetupWarning && (
        <section className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#9e5a08] shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm text-[#14221f]">
              <p className="font-semibold text-[#9e5a08]">
                Configuração inicial pendente para liberar os dados em nuvem
              </p>
              {opcoes.anonymousAuthDisabled && (
                <p>
                  1. No Console do Firebase (Authentication → Sign-in method), ative os provedores{' '}
                  <strong>Anônimo</strong> (para os militares acessarem sem login) e{' '}
                  <strong>E-mail/senha</strong> (para administradores).
                </p>
              )}
              {!opcoes.migrationCompleted && (
                <p>
                  2. A base oficial (31 tabelas / 1.888 registros) ainda não foi gravada no Firestore.
                  Acesse <strong>Administração</strong> e clique em <strong>Importar Base Oficial</strong>.
                </p>
              )}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4 transition-colors shadow-xs"
                >
                  Ir para Administração
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('materiais')}
          className="text-left bg-white border border-[#d4deda] hover:border-[#27564d] rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between gap-6 group min-h-[172px]"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] group-hover:bg-[#27564d] group-hover:text-white transition-colors">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#14221f]">Recebimento de Materiais</h2>
              <p className="text-sm text-[#556b65] leading-relaxed mt-1">
                Conferência por exceção de equipamentos, pendências anteriores, acautelamentos e lacres em conjuntos.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27564d] group-hover:translate-x-1 transition-transform">
            Escolher viatura ou setor
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('viatura')}
          className="text-left bg-white border border-[#d4deda] hover:border-[#27564d] rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between gap-6 group min-h-[172px]"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] group-hover:bg-[#27564d] group-hover:text-white transition-colors">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#14221f]">Conferência de Viaturas</h2>
              <p className="text-sm text-[#556b65] leading-relaxed mt-1">
                Registro de hodômetro, checklist dos 11 sistemas da viatura, avarias abertas e observações gerais.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27564d] group-hover:translate-x-1 transition-transform">
            Iniciar recebimento veicular
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('relatorio')}
          className="text-left bg-white border border-[#d4deda] hover:border-[#27564d] rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between gap-6 group min-h-[172px]"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] group-hover:bg-[#27564d] group-hover:text-white transition-colors">
              <FileBarChart2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#14221f]">Relatório do Dia (CBU)</h2>
              <p className="text-sm text-[#556b65] leading-relaxed mt-1">
                Cobertura diária das unidades (hoje ou dia anterior), pendências vigentes e resumo para WhatsApp.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27564d] group-hover:translate-x-1 transition-transform">
            Visualizar relatório CBU
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        {opcoes?.p058Enabled && (
          <button
            type="button"
            onClick={() => onNavigate('servico')}
            className="text-left bg-white border border-[#d4deda] hover:border-[#27564d] rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between gap-6 group min-h-[172px]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] group-hover:bg-[#27564d] group-hover:text-white transition-colors">
                <Repeat className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-[#14221f]">Movimentações e Viaturas</h2>
                <p className="text-sm text-[#556b65] leading-relaxed mt-1">
                  Transferência temporária de materiais entre viaturas e alteração rápida de disponibilidade operacional.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27564d] group-hover:translate-x-1 transition-transform">
              Abrir controle de serviço
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('links')}
          className="text-left bg-white border border-[#d4deda] hover:border-[#27564d] rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between gap-6 group min-h-[172px]"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] group-hover:bg-[#27564d] group-hover:text-white transition-colors">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#14221f]">Links Úteis</h2>
              <p className="text-sm text-[#556b65] leading-relaxed mt-1">
                Telefones úteis, Permutas, Agenda O.S, Banco de horas e guias ou manuais operacionais em PDF.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27564d] group-hover:translate-x-1 transition-transform">
            Acessar links e documentos
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="text-left bg-white border border-[#d4deda] hover:border-[#27564d] rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between gap-6 group min-h-[172px]"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] border border-[#d4deda] flex items-center justify-center text-[#27564d] group-hover:bg-[#27564d] group-hover:text-white transition-colors">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#14221f]">Administração do Sistema</h2>
              <p className="text-sm text-[#556b65] leading-relaxed mt-1">
                Pendências, manutenção de viaturas, catálogo, transferências definitivas, efetivo e relatórios.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27564d] group-hover:translate-x-1 transition-transform">
            Entrar como administrador
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}
