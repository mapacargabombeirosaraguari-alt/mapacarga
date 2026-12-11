import {
  AlertCircle,
  Calendar,
  Image as ImageIcon,
  Loader2,
  Printer,
  Search,
} from 'lucide-react';
import React, { useState } from 'react';
import { diaCivilBrt, fmtDataHora, traduzirErroAmigavel } from '../../lib/formatters';
import { abrirFotoAdmin, consultarRelatorioPeriodoAdmin } from '../../services/adminService';
import type { UnidadeRecord } from '../../types/domain';
import { Modal } from '../Modal';

interface AdminRelatorioTabProps {
  unidades: UnidadeRecord[];
  alas: { id: string; nome: string }[];
}

export function AdminRelatorioTab({ unidades, alas }: AdminRelatorioTabProps) {
  const hoje = diaCivilBrt().chave;
  const seteDiasAtras = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return diaCivilBrt(d).chave;
  })();

  const [inicio, setInicio] = useState(seteDiasAtras);
  const [fim, setFim] = useState(hoje);
  const [unidade, setUnidade] = useState('');
  const [alaId, setAlaId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<Awaited<
    ReturnType<typeof consultarRelatorioPeriodoAdmin>
  > | null>(null);
  const [fotoModal, setFotoModal] = useState<{ titulo: string; dataUrl: string } | null>(null);

  const consultar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await consultarRelatorioPeriodoAdmin({ inicio, fim, unidade, alaId });
      setResultado(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  };

  const verFoto = async (modalidade: string, id: string, titulo: string) => {
    setError('');
    try {
      const tipo = modalidade === 'VIATURA' ? 'viatura' : 'evidencia';
      const dataUrl = await abrirFotoAdmin(tipo, id);
      setFotoModal({ titulo, dataUrl });
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={consultar}
        className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3 no-print"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#27564d]" />
              <h3 className="font-bold text-base text-[#14221f]">
                Relatório Administrativo por Período (até 90 dias)
              </h3>
            </div>
            <p className="text-xs text-[#556b65] mt-0.5">
              Abrange recebimentos, hodômetros, alterações, conferências de pendências, movimentações temporárias, situações, lacres, transferências e auditoria administrativa (exceto acautelamentos).
            </p>
          </div>
          {resultado && (
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] px-3 text-xs font-semibold text-[#14221f]"
            >
              <Printer className="w-4 h-4" />
              Imprimir Relatório
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Data inicial</label>
            <input
              type="date"
              required
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Data final</label>
            <input
              type="date"
              required
              value={fim}
              onChange={(e) => setFim(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Unidade</label>
            <select
              value={unidade}
              onChange={(e) => setUnidade(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
            >
              <option value="">Todas as unidades</option>
              {unidades
                .filter((u) => !u.oculto)
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Ala</label>
            <select
              value={alaId}
              onChange={(e) => setAlaId(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm bg-white"
            >
              <option value="">Todas as alas</option>
              {alas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-4 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Consultar
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#a62626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {resultado && (
        <div className="space-y-4">
          {resultado.inicioHistorico && (
            <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl px-4 py-2.5 text-xs text-[#27564d]">
              <strong>Marco histórico oficial ativo:</strong> exibindo registros a partir de{' '}
              <span className="font-mono-num">{fmtDataHora(resultado.inicioHistorico)}</span> (acautelamentos omitidos deste relatório).
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Recebimentos</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.recebimentos.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Alterações / Gerais</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.alteracoes.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Conferências de Pendências</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.acompanhamentos.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Movimentações Temporárias</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.movimentacoes.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Situações de Viaturas</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.situacoes.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Lacres de Conjuntos</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.lacres.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Transferências Definitivas</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.transferencias.length}
              </p>
            </div>
            <div className="bg-white border border-[#d4deda] rounded-xl p-3.5 print-card">
              <p className="text-xs text-[#556b65]">Eventos / Auditoria Admin</p>
              <p className="text-2xl font-bold font-mono-num text-[#14221f]">
                {resultado.auditoria.length}
              </p>
            </div>
          </div>

          {/* 1. Recebimentos */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                1. Recebimentos no Período ({resultado.recebimentos.length})
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f4f7f5] text-[#556b65] border-b border-[#d4deda]">
                  <tr>
                    <th className="py-2.5 px-3">Data/Hora</th>
                    <th className="py-2.5 px-3">Unidade</th>
                    <th className="py-2.5 px-3">Modalidade</th>
                    <th className="py-2.5 px-3">Hodômetro</th>
                    <th className="py-2.5 px-3">Militar</th>
                    <th className="py-2.5 px-3">Ala</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4deda]">
                  {resultado.recebimentos.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 px-3 text-center text-[#556b65]">
                        Nenhum recebimento no intervalo selecionado.
                      </td>
                    </tr>
                  ) : (
                    resultado.recebimentos.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 px-3 font-mono-num">{fmtDataHora(r.quando)}</td>
                        <td className="py-2 px-3 font-semibold">{r.unidade}</td>
                        <td className="py-2 px-3">{r.modalidade}</td>
                        <td className="py-2 px-3 font-mono-num">
                          {r.hodometro !== null && r.hodometro !== undefined
                            ? `${r.hodometro.toLocaleString('pt-BR')} km`
                            : '—'}
                        </td>
                        <td className="py-2 px-3">{r.militar}</td>
                        <td className="py-2 px-3">{r.ala}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Alterações e Gerais */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                2. Alterações, Avarias, Gerais e Não-Verificados no Período ({resultado.alteracoes.length})
              </h4>
            </div>
            <div className="divide-y divide-[#d4deda]">
              {resultado.alteracoes.length === 0 ? (
                <p className="p-4 text-xs text-center text-[#556b65]">
                  Nenhuma alteração encontrada neste filtro.
                </p>
              ) : (
                resultado.alteracoes.map((a) => (
                  <div key={a.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#14221f]">
                        {a.unidade} ({a.modalidade}) — {a.item}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] font-semibold">
                        {a.status}
                      </span>
                    </div>
                    <p className="text-[#14221f] whitespace-pre-line">
                      {a.descricao}
                      {a.quantidade ? ` (Qtd: ${a.quantidade})` : ''}
                    </p>
                    {a.decisao && (
                      <p className="text-[#27564d] whitespace-pre-line">
                        <strong>Decisão admin:</strong> {a.decisao}
                        {a.analisadoEm ? ` (${fmtDataHora(a.analisadoEm)})` : ''}
                      </p>
                    )}
                    <p className="text-[#556b65]">
                      {a.militar || '—'} ({a.ala || '—'}) • {fmtDataHora(a.quando)}
                    </p>
                    {a.fotos && a.fotos.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1 no-print">
                        {a.fotos.map((f, i) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => verFoto(a.modalidade, f.id, `${a.unidade} — Foto ${i + 1}`)}
                            className="inline-flex items-center gap-1 rounded border border-[#d4deda] px-2 py-1 text-[11px] hover:bg-[#f4f7f5]"
                          >
                            <ImageIcon className="w-3 h-3 text-[#27564d]" />
                            {f.origem === 'LEGADO_NAO_MIGRADO' ? `Legado Drive ${i + 1}` : `Foto ${i + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 3. Acompanhamentos e Conferências de Pendências */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                3. Conferências e Atualizações de Pendências no Período ({resultado.acompanhamentos.length})
              </h4>
            </div>
            <div className="divide-y divide-[#d4deda]">
              {resultado.acompanhamentos.length === 0 ? (
                <p className="p-4 text-xs text-center text-[#556b65]">
                  Nenhuma conferência de pendência registrada no período.
                </p>
              ) : (
                resultado.acompanhamentos.map((ac) => (
                  <div key={ac.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#14221f]">
                        {ac.unidade} ({ac.modalidade}) — {ac.item}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda] font-semibold">
                        {ac.resultado}
                      </span>
                    </div>
                    <p className="text-[#14221f] whitespace-pre-line">
                      {ac.observacao || '—'}
                      {ac.quantidade ? ` (Qtd: ${ac.quantidade})` : ''}
                    </p>
                    <p className="text-[#556b65]">
                      {ac.militar || '—'} ({ac.ala || '—'}) • {fmtDataHora(ac.quando)}
                    </p>
                    {ac.fotos && ac.fotos.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1 no-print">
                        {ac.fotos.map((f, i) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => verFoto(ac.modalidade, f.id, `${ac.unidade} — Evidência ${i + 1}`)}
                            className="inline-flex items-center gap-1 rounded border border-[#d4deda] px-2 py-1 text-[11px] hover:bg-[#f4f7f5]"
                          >
                            <ImageIcon className="w-3 h-3 text-[#27564d]" />
                            {f.origem === 'LEGADO_NAO_MIGRADO' ? `Legado Drive ${i + 1}` : `Foto ${i + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 4. Movimentações Temporárias */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                4. Movimentações Temporárias de Materiais ({resultado.movimentacoes.length})
              </h4>
            </div>
            <div className="divide-y divide-[#d4deda]">
              {resultado.movimentacoes.length === 0 ? (
                <p className="p-4 text-xs text-center text-[#556b65]">
                  Nenhuma movimentação temporária no período.
                </p>
              ) : (
                resultado.movimentacoes.map((m) => (
                  <div key={m.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#14221f]">
                        {m.origem} → {m.destino}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#9e5a08] font-semibold">
                        {m.status} ({m.itensDetalhes?.length || m.ids?.length || 0} item(ns))
                      </span>
                    </div>
                    {m.motivo && <p className="text-[#14221f]">Motivo: {m.motivo}</p>}
                    {m.itensDetalhes && m.itensDetalhes.length > 0 && (
                      <p className="text-[#27564d]">
                        Itens: {m.itensDetalhes.map((it) => `${it.nome} (${it.grupo})`).join(', ')}
                      </p>
                    )}
                    <p className="text-[#556b65]">
                      {m.militar_nome} ({m.ala_nome}) • {fmtDataHora(m.criado_em)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 5. Mudanças de Situação Operacional */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                5. Mudanças de Situação Operacional das Viaturas ({resultado.situacoes.length})
              </h4>
            </div>
            <div className="divide-y divide-[#d4deda]">
              {resultado.situacoes.length === 0 ? (
                <p className="p-4 text-xs text-center text-[#556b65]">
                  Nenhuma mudança de disponibilidade registrada no período.
                </p>
              ) : (
                resultado.situacoes.map((s) => (
                  <div key={s.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#14221f]">
                        {s.unidade}: {s.situacao_anterior} → {s.situacao_nova}
                      </span>
                      <span className="font-mono-num text-[#556b65]">{fmtDataHora(s.criado_em)}</span>
                    </div>
                    {s.motivo && <p className="text-[#14221f]">Motivo: {s.motivo}</p>}
                    <p className="text-[#556b65]">
                      {s.militar_nome} ({s.ala_nome})
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 6. Lacres de Conjuntos */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                6. Lacres de Conjuntos no Período ({resultado.lacres.length})
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f4f7f5] text-[#556b65] border-b border-[#d4deda]">
                  <tr>
                    <th className="py-2.5 px-3">Registro</th>
                    <th className="py-2.5 px-3">Unidade</th>
                    <th className="py-2.5 px-3">Conjunto</th>
                    <th className="py-2.5 px-3">Lacre #</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Militar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4deda]">
                  {resultado.lacres.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 px-3 text-center text-[#556b65]">
                        Nenhum registro ou troca de lacre no período.
                      </td>
                    </tr>
                  ) : (
                    resultado.lacres.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 px-3 font-mono-num">{fmtDataHora(l.criadoEm)}</td>
                        <td className="py-2 px-3 font-semibold">{l.unidade}</td>
                        <td className="py-2 px-3">{l.conjunto}</td>
                        <td className="py-2 px-3 font-mono-num">#{l.numero}</td>
                        <td className="py-2 px-3">
                          {l.status}
                          {l.substituidoEm ? ` (${fmtDataHora(l.substituidoEm)})` : ''}
                        </td>
                        <td className="py-2 px-3">{l.militar}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 7. Transferências Definitivas */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                7. Transferências Definitivas entre Mapas ({resultado.transferencias.length})
              </h4>
            </div>
            <div className="divide-y divide-[#d4deda]">
              {resultado.transferencias.length === 0 ? (
                <p className="p-4 text-xs text-center text-[#556b65]">
                  Nenhuma transferência definitiva realizada no período.
                </p>
              ) : (
                resultado.transferencias.map((t) => (
                  <div key={t.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#14221f]">
                        {t.origem} → {t.destino} ({t.itens.length} material(is))
                      </span>
                      <span className="font-mono-num text-[#556b65]">{fmtDataHora(t.quando)}</span>
                    </div>
                    <p className="text-[#27564d]">
                      Materiais:{' '}
                      {t.itens
                        .map((it) => `${it.nome}${it.grupoDestino ? ` [${it.grupoDestino}]` : ''}`)
                        .join(', ')}
                    </p>
                    {t.pendenciasCount > 0 && (
                      <p className="text-[#556b65]">
                        Pendências transferidas em conjunto: {t.pendenciasCount}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 8. Auditoria Administrativa, Edições e Manutenção */}
          <div className="bg-white border border-[#d4deda] rounded-xl overflow-hidden print-card">
            <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
              <h4 className="font-bold text-sm text-[#14221f]">
                8. Eventos Administrativos, Edições de Mapa e Manutenção Preventiva ({resultado.auditoria.length})
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f4f7f5] text-[#556b65] border-b border-[#d4deda]">
                  <tr>
                    <th className="py-2.5 px-3">Momento</th>
                    <th className="py-2.5 px-3">Evento</th>
                    <th className="py-2.5 px-3">Unidade / Alvo</th>
                    <th className="py-2.5 px-3">Responsável</th>
                    <th className="py-2.5 px-3">Resumo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4deda]">
                  {resultado.auditoria.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-4 px-3 text-center text-[#556b65]">
                        Nenhum evento administrativo registrado neste filtro.
                      </td>
                    </tr>
                  ) : (
                    resultado.auditoria.map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-2 px-3 font-mono-num whitespace-nowrap">{fmtDataHora(ev.momento)}</td>
                        <td className="py-2 px-3 font-semibold">{ev.evento}</td>
                        <td className="py-2 px-3">{ev.unidade || ev.entidadeId || ev.entidade}</td>
                        <td className="py-2 px-3">{ev.responsavel}</td>
                        <td className="py-2 px-3">{ev.resumo || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(fotoModal)}
        title={fotoModal?.titulo || 'Evidência'}
        onClose={() => setFotoModal(null)}
        maxWidthClass="max-w-3xl"
      >
        {fotoModal && (
          <img
            src={fotoModal.dataUrl}
            alt={fotoModal.titulo}
            className="w-full max-h-[75vh] object-contain rounded-lg border border-[#d4deda]"
          />
        )}
      </Modal>
    </div>
  );
}
