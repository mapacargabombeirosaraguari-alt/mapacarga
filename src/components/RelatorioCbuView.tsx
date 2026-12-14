import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Loader2,
  Printer,
  RefreshCw,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import {
  diaAnteriorBrt,
  diaCivilBrt,
  fmtDataHora,
  fmtHora,
  formatarDiaIsoParaBr,
  traduzirErroAmigavel,
} from '../lib/formatters';
import {
  carregarRelatorioCBU,
  formatarResumoWhatsAppCBU,
  type RelatorioCbuData,
} from '../services/publicService';
import { ObservacaoTexto } from './ObservacaoTexto';

export function RelatorioCbuView() {
  const hojeBrt = diaCivilBrt();
  const ontemBrt = diaAnteriorBrt();

  const [modoDia, setModoDia] = useState<'HOJE' | 'ONTEM'>('HOJE');
  const [relatorio, setRelatorio] = useState<RelatorioCbuData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const diaSelecionado = modoDia === 'HOJE' ? hojeBrt.chave : ontemBrt.chave;

  const carregar = useCallback(async (diaTarget: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await carregarRelatorioCBU(diaTarget);
      setRelatorio(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void carregar(diaSelecionado);
  }, [carregar, diaSelecionado]);

  const copiarResumo = async () => {
    if (!relatorio) return;
    const texto = formatarResumoWhatsAppCBU(relatorio);
    try {
      await navigator.clipboard.writeText(texto);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Não foi possível copiar automaticamente. Use Imprimir / Salvar PDF.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#d4deda] rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#27564d]">
              Controle Diário de Chefe de Bombeiro de Unidade
            </p>
            <h2 className="text-xl font-bold text-[#14221f]">
              Relatório CBU {relatorio ? `— ${formatarDiaIsoParaBr(relatorio.dia)}` : ''}
            </h2>
            {relatorio && (
              <p className="text-xs text-[#556b65] font-mono-num">
                Gerado em {fmtDataHora(relatorio.geradoEm)} (horário de Brasília)
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button
              type="button"
              onClick={copiarResumo}
              disabled={!relatorio || loading}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-4 transition-colors disabled:opacity-50"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Resumo copiado' : 'Copiar para WhatsApp'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!relatorio || loading}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-[#14221f] text-sm font-medium px-3.5 transition-colors disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            <button
              type="button"
              onClick={() => void carregar(diaSelecionado)}
              disabled={loading}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-[#14221f] text-sm font-medium px-3.5 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#d4deda] no-print">
          <div className="inline-flex rounded-xl bg-[#f4f7f5] p-1 border border-[#d4deda]">
            <button
              type="button"
              onClick={() => setModoDia('HOJE')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                modoDia === 'HOJE'
                  ? 'bg-[#27564d] text-white shadow-xs'
                  : 'text-[#556b65] hover:text-[#14221f]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Hoje ({hojeBrt.rotulo.slice(0, 5)})
            </button>
            <button
              type="button"
              onClick={() => setModoDia('ONTEM')}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                modoDia === 'ONTEM'
                  ? 'bg-[#27564d] text-white shadow-xs'
                  : 'text-[#556b65] hover:text-[#14221f]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Dia Anterior ({ontemBrt.rotulo.slice(0, 5)})
            </button>
          </div>
          <p className="text-xs text-[#556b65]">
            {modoDia === 'ONTEM'
              ? `Exibindo o dia civil completo de ${ontemBrt.rotulo} (00h às 23h59 BRT) para fechamento após meia-noite.`
              : `Exibindo os registros do dia civil atual (${hojeBrt.rotulo}).`}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-sm text-[#a62626]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
          <Loader2 className="w-4 h-4 animate-spin" />
          Consolidando recebimentos de {formatarDiaIsoParaBr(diaSelecionado)}...
        </div>
      ) : relatorio ? (
        <div className="space-y-4">
          <section className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h3 className="font-bold text-sm text-[#14221f]">
                Cobertura de Recebimentos ({relatorio.cobertura.filter((c) => c.situacao === 'RECEBIDO').length}/
                {relatorio.cobertura.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#f4f7f5] text-xs uppercase text-[#556b65] border-b border-[#d4deda]">
                  <tr>
                    <th className="px-4 py-2.5">Unidade</th>
                    <th className="px-4 py-2.5">Modalidade</th>
                    <th className="px-4 py-2.5">Situação</th>
                    <th className="px-4 py-2.5">Militar / Ala</th>
                    <th className="px-4 py-2.5">Hora</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4deda]">
                  {relatorio.cobertura.map((c) => (
                    <tr key={`${c.unidade}-${c.modalidade}`} className="hover:bg-[#f4f7f5]/50">
                      <td className="px-4 py-2.5 font-medium text-[#14221f]">{c.nome}</td>
                      <td className="px-4 py-2.5 text-xs font-mono-num text-[#556b65]">{c.modalidade}</td>
                      <td className="px-4 py-2.5">
                        {c.situacao === 'RECEBIDO' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1c7c4d] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Recebido{c.total > 1 ? ` (${c.total}x)` : ''}
                          </span>
                        ) : c.situacao === 'SEM_MATERIAL' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#556b65] bg-[#f4f7f5] border border-[#d4deda] px-2 py-0.5 rounded">
                            <Info className="w-3.5 h-3.5" />
                            Sem material
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9e5a08] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            <Clock className="w-3.5 h-3.5" />
                            Não recebido
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-[#14221f]">
                        {c.militar ? `${c.militar} (${c.ala})` : '—'}
                      </td>
                      <td className="px-4 py-2.5 font-mono-num text-xs text-[#556b65]">
                        {c.quando ? fmtHora(c.quando) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3 print-card">
              <h3 className="font-bold text-sm text-[#14221f]">
                Alterações e Eventos Registrados ({relatorio.alteracoes.length})
              </h3>
              {relatorio.alteracoes.length === 0 ? (
                <p className="text-sm text-[#556b65]">Nenhuma ocorrência registrada nesta data.</p>
              ) : (
                <ul className="divide-y divide-[#d4deda] text-sm">
                  {relatorio.alteracoes.map((a, idx) => (
                    <li key={idx} className="py-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#14221f]">
                          [{a.unidade} • {a.modalidade}] {a.item}
                        </span>
                        <span className="text-xs font-mono-num text-[#556b65]">{fmtHora(a.quando)}</span>
                      </div>
                      <p className="text-[#14221f]">{a.descricao}</p>
                      <p className="text-xs text-[#556b65]">
                        Status: {a.status} • {a.militar} ({a.ala})
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3 print-card">
              <h3 className="font-bold text-sm text-[#14221f]">
                Pendências em Aberto das Unidades Recebidas ({relatorio.pendentesAtuais.length})
              </h3>
              {relatorio.pendentesAtuais.length === 0 ? (
                <p className="text-sm text-[#556b65]">
                  Nenhuma pendência em aberto nas unidades recebidas neste dia.
                </p>
              ) : (
                <ul className="divide-y divide-[#d4deda] text-sm">
                  {relatorio.pendentesAtuais.map((p, idx) => (
                    <li key={idx} className="py-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#14221f]">
                          [{p.unidade} • {p.modalidade}] {p.item}
                        </span>
                        <span className="text-xs font-mono-num text-[#9e5a08]">
                          {p.novaHoje ? 'Nova no dia' : 'Anterior'}
                        </span>
                      </div>
                      <p className="text-[#14221f]">{p.descricao}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3 print-card">
            <h3 className="font-bold text-sm text-[#14221f]">
              Observações Oficiais Vigentes nos Mapas ({relatorio.oficiaisAtuais.length})
            </h3>
            {relatorio.oficiaisAtuais.length === 0 ? (
              <p className="text-sm text-[#556b65]">Nenhuma observação oficial vigente.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm">
                {relatorio.oficiaisAtuais.map((o, idx) => (
                  <div key={idx} className="border border-[#d4deda] rounded-lg p-3 bg-[#f4f7f5]/50">
                    <p className="font-semibold text-[#14221f]">
                      [{o.unidade} • {o.modalidade}] {o.item}
                    </p>
                    <p className="text-[#556b65] mt-0.5 whitespace-pre-line">
                      <ObservacaoTexto texto={o.descricao} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {relatorio.movimentacoesAtuais.length > 0 && (
            <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3 print-card">
              <h3 className="font-bold text-sm text-[#14221f]">
                Materiais Deslocados Temporariamente ({relatorio.movimentacoesAtuais.length})
              </h3>
              <ul className="divide-y divide-[#d4deda] text-sm">
                {relatorio.movimentacoesAtuais.map((m) => (
                  <li key={m.id} className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <span className="font-medium text-[#14221f]">
                      {m.nome} ({m.grupo})
                    </span>
                    <span className="text-xs text-[#556b65]">
                      {m.origemNome} → <strong>{m.destinoNome}</strong> • {fmtDataHora(m.quando)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      ) : null}
    </div>
  );
}
