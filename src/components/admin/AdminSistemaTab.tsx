import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Flag,
  History,
  Loader2,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { fmtDataHora, traduzirErroAmigavel } from '../../lib/formatters';
import {
  alterarFlagP058Admin,
  aplicarMarcoP057Admin,
  baixarBackupCompletoAdmin,
  BOOT_ADMIN_EMAIL,
  carregarAuditoriaRecenteAdmin,
  executarImportacaoOficialAdmin,
  executarLimpezaAnualAdmin,
  listarAdminsDirectory,
  obterPreviaImportacaoAdmin,
  preverLimpezaAnualAdmin,
  removerAdminDirectory,
  salvarAdminDirectory,
  sincronizarOpcoesPublicas,
  type ImportPreviewResult,
} from '../../services/adminService';
import type { AdminDirectoryEntry, AuditoriaRecord } from '../../types/domain';

interface AdminSistemaTabProps {
  p058Enabled: boolean;
  p057Marco: string;
  onRefreshGlobal: () => Promise<void>;
}

export function AdminSistemaTab({
  p058Enabled,
  p057Marco,
  onRefreshGlobal,
}: AdminSistemaTabProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Importação oficial
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);

  // Backup & Limpeza Anual
  const [backupSha256, setBackupSha256] = useState('');
  const [backupDataIso, setBackupDataIso] = useState('');
  const [limpezaPrevia, setLimpezaPrevia] = useState<Awaited<
    ReturnType<typeof preverLimpezaAnualAdmin>
  > | null>(null);
  const [confirmLimpeza, setConfirmLimpeza] = useState('');
  const [incluirRawImport, setIncluirRawImport] = useState(false);

  // Marco P057
  const [confirmP057, setConfirmP057] = useState('');

  // Diretório de admins
  const [admins, setAdmins] = useState<AdminDirectoryEntry[]>([]);
  const [novoAdminEmail, setNovoAdminEmail] = useState('');
  const [novoAdminNome, setNovoAdminNome] = useState('');

  // Auditoria
  const [auditoria, setAuditoria] = useState<AuditoriaRecord[]>([]);

  const carregar = useCallback(async () => {
    setError('');
    try {
      const [prev, admList, audList] = await Promise.all([
        obterPreviaImportacaoAdmin().catch(() => null),
        listarAdminsDirectory().catch(() => []),
        carregarAuditoriaRecenteAdmin(40).catch(() => []),
      ]);
      setPreview(prev);
      setAdmins(admList);
      setAuditoria(audList);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const importarBase = async () => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await executarImportacaoOficialAdmin(false);
      await sincronizarOpcoesPublicas();
      await onRefreshGlobal();
      await carregar();
      setFeedback(
        res.alreadyImported
          ? 'A base oficial já estava importada. Cache público sincronizado.'
          : `Importação oficial concluída: ${res.summary?.totalDataRows || 1888} registros em ${res.summary?.totalSheets || 31} tabelas!`
      );
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const baixarBackup = async () => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await baixarBackupCompletoAdmin();
      const jsonText = JSON.stringify(res.backup, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-mapa-carga-${res.exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setBackupSha256(res.sha256);
      setBackupDataIso(res.exportedAt);
      setFeedback(
        `Backup JSON completo baixado (SHA-256: ${res.sha256.slice(0, 16)}...). Retenção anual liberada nesta sessão.`
      );
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const calcularPreviaLimpeza = async () => {
    setBusy(true);
    setError('');
    try {
      const prev = await preverLimpezaAnualAdmin();
      setLimpezaPrevia(prev);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const executarLimpeza = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await executarLimpezaAnualAdmin({
        confirmacao: confirmLimpeza,
        backupSha256,
        incluirRawImport,
      });
      setConfirmLimpeza('');
      setLimpezaPrevia(null);
      setFeedback(`Limpeza anual concluída: ${res.removidos} documentos encerrados (>365 dias) removidos.`);
      await carregar();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleP058 = async () => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await alterarFlagP058Admin(!p058Enabled);
      await onRefreshGlobal();
      setFeedback(
        !p058Enabled
          ? 'Menu "Movimentações e Situação" (P058) habilitado no menu público.'
          : 'Menu P058 recolhido novamente para o público.'
      );
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmarMarcoP057 = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await aplicarMarcoP057Admin(confirmP057);
      setConfirmP057('');
      await onRefreshGlobal();
      setFeedback(`Marco visual P057 aplicado em ${fmtDataHora(res.marco)} sem apagar histórico.`);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const adicionarAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await salvarAdminDirectory({
        email: novoAdminEmail,
        nome: novoAdminNome,
        active: true,
      });
      setNovoAdminEmail('');
      setNovoAdminNome('');
      setFeedback('Administrador adicionado! Ele já pode criar sua senha na tela de login administrativo.');
      await carregar();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#a62626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-sm text-[#1b5e3d]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      {/* 1. Importação Base Oficial */}
      <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#27564d]">
              <Database className="w-5 h-5" />
              <h3 className="font-bold text-base text-[#14221f]">
                Base Oficial Importada (Arquivos 04–10)
              </h3>
            </div>
            <p className="text-xs text-[#556b65]">
              {preview?.alreadyImported
                ? `Importada em ${fmtDataHora(preview.migrationStatus?.imported_at)} por ${preview.migrationStatus?.imported_by} (${preview.migrationStatus?.total_records} registros).`
                : `Pronta para importação determinística: ${preview?.summary.totalDataRows || 1888} registros em ${preview?.summary.totalSheets || 31} planilhas.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!preview?.alreadyImported && (
              <button
                type="button"
                disabled={busy}
                onClick={importarBase}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                Importar Base Oficial Agora
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await sincronizarOpcoesPublicas();
                  await onRefreshGlobal();
                  setFeedback('Cache público de opções sincronizado com o Firestore.');
                } catch (err) {
                  setError(traduzirErroAmigavel(err));
                } finally {
                  setBusy(false);
                }
              }}
              className="min-h-[42px] rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-3.5"
            >
              Ressincronizar Cache Público
            </button>
          </div>
        </div>
      </section>

      {/* 2. Backup JSON & Limpeza Anual (Spark Free Tier) */}
      <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#27564d]">
            <Download className="w-5 h-5" />
            <h3 className="font-bold text-base text-[#14221f]">
              Backup Completo e Limpeza Anual Seletiva (&gt; 365 dias)
            </h3>
          </div>
          <p className="text-xs text-[#556b65] leading-relaxed">
            Mapas oficiais, pendências abertas, acautelamentos ativos, lacres, efetivo e links nunca são removidos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={baixarBackup}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
          >
            <Download className="w-4 h-4" />
            1. Baixar Backup JSON Completo
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={calcularPreviaLimpeza}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-4"
          >
            2. Simular Prévia de Retenção (&gt;365 dias)
          </button>
        </div>

        {backupSha256 && (
          <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-[#1b5e3d]">
            Backup gerado em {fmtDataHora(backupDataIso)} • SHA-256:{' '}
            <span className="font-mono-num">{backupSha256}</span>
          </div>
        )}

        {limpezaPrevia && (
          <form
            onSubmit={executarLimpeza}
            className="bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-4 space-y-3 text-xs"
          >
            <p className="font-bold text-sm text-[#14221f]">
              Prévia encontrada (anteriores a {fmtDataHora(limpezaPrevia.cutoffIso)}):{' '}
              <span className="font-mono-num">{limpezaPrevia.totalElegiveis} documentos elegíveis</span>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-num">
              <div>Receb. Mat: {limpezaPrevia.recebimentosElegiveis.length}</div>
              <div>Receb. Vtr: {limpezaPrevia.viaturaRecebimentosElegiveis.length}</div>
              <div>Verificações: {limpezaPrevia.verificacoesElegiveis.length}</div>
              <div>Anexos Mat: {limpezaPrevia.anexosElegiveis.length}</div>
              <div>Acomp. Vtr: {limpezaPrevia.acompsElegiveis.length}</div>
              <div>Anexos Vtr: {limpezaPrevia.vanexosElegiveis.length}</div>
              <div>Auditoria: {limpezaPrevia.auditoriaElegivel.length}</div>
              <div>Raw Import: {limpezaPrevia.rawImportAntigo.length}</div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={incluirRawImport}
                onChange={(e) => setIncluirRawImport(e.target.checked)}
              />
              Incluir camada raw_import antiga na limpeza ({limpezaPrevia.rawImportAntigo.length} docs)
            </label>
            <div className="flex flex-wrap gap-2 items-center">
              <input
                type="text"
                disabled={!backupSha256}
                value={confirmLimpeza}
                onChange={(e) => setConfirmLimpeza(e.target.value)}
                placeholder="Digite: CONFIRMAR LIMPEZA ANUAL 365 DIAS"
                className="flex-1 min-w-[260px] min-h-[40px] rounded-lg border border-[#d4deda] bg-white px-3 text-xs font-mono-num disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={busy || !backupSha256 || limpezaPrevia.totalElegiveis === 0}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#a62626] hover:bg-red-800 text-white px-4 text-xs font-semibold disabled:opacity-40"
              >
                <Trash2 className="w-4 h-4" />
                Executar Limpeza Anual
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 3. Flags Operacionais P058 e Marco Visual P057 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#27564d]">
            <Flag className="w-4 h-4" />
            <h3 className="font-bold text-sm text-[#14221f]">Visibilidade do Módulo P058</h3>
          </div>
          <p className="text-xs text-[#556b65]">
            Controla a exibição pública da aba &quot;Movimentações e Situação Operacional&quot;. Estado
            atual: <strong>{p058Enabled ? 'HABILITADO' : 'OCULTO (padrão P060)'}</strong>.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={toggleP058}
            className="min-h-[40px] rounded-lg border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#1b3d37] text-xs font-semibold px-4"
          >
            {p058Enabled ? 'Ocultar P058 no Menu Público' : 'Habilitar P058 no Menu Público'}
          </button>
        </section>

        <section className="bg-white border border-[#d4deda] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#27564d]">
            <History className="w-4 h-4" />
            <h3 className="font-bold text-sm text-[#14221f]">Marco Visual P057 (Opcional)</h3>
          </div>
          <p className="text-xs text-[#556b65]">
            Marco atual: <strong>{p057Marco ? fmtDataHora(p057Marco) : 'Nenhum marco (histórico completo visível)'}</strong>.
            Nunca apaga dados nem oculta pendências abertas.
          </p>
          <form onSubmit={confirmarMarcoP057} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={confirmP057}
              onChange={(e) => setConfirmP057(e.target.value)}
              placeholder="CONFIRMAR MARCO VISUAL P057"
              className="flex-1 min-w-[200px] min-h-[38px] rounded-lg border border-[#d4deda] px-3 text-xs font-mono-num"
            />
            <button
              type="submit"
              disabled={busy || confirmP057.trim() !== 'CONFIRMAR MARCO VISUAL P057'}
              className="min-h-[38px] rounded-lg border border-[#d4deda] bg-[#f4f7f5] px-3 text-xs font-semibold disabled:opacity-40"
            >
              Aplicar Marco
            </button>
          </form>
        </section>
      </div>

      {/* 4. Diretório de Administradores */}
      <section className="bg-white border border-[#d4deda] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 text-[#27564d]">
          <Shield className="w-5 h-5" />
          <h3 className="font-bold text-base text-[#14221f]">Administradores Autorizados</h3>
        </div>
        <p className="text-xs text-[#556b65]">
          O e-mail oficial <strong>{BOOT_ADMIN_EMAIL}</strong> possui acesso permanente. Adicione
          abaixo outros e-mails pessoais que poderão acessar com Conta Google ou criar senha própria.
        </p>

        <form onSubmit={adicionarAdmin} className="flex flex-wrap gap-2">
          <input
            type="email"
            required
            value={novoAdminEmail}
            onChange={(e) => setNovoAdminEmail(e.target.value)}
            placeholder="E-mail pessoal do administrador"
            className="flex-1 min-w-[220px] min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
          />
          <input
            type="text"
            required
            value={novoAdminNome}
            onChange={(e) => setNovoAdminNome(e.target.value)}
            placeholder="Nome / Posto"
            className="flex-1 min-w-[180px] min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
          >
            <UserPlus className="w-4 h-4" />
            Autorizar Admin
          </button>
        </form>

        <div className="divide-y divide-[#d4deda] border border-[#d4deda] rounded-lg">
          {admins.map((ad) => (
            <div
              key={ad.email}
              className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-semibold text-[#14221f]">
                  {ad.nome} <span className="font-mono-num text-[#556b65]">({ad.email})</span>
                </p>
                <p className="text-[#556b65]">
                  Papel: {ad.role} • {ad.active ? 'Ativo' : 'Inativo'}
                </p>
              </div>
              {ad.email !== BOOT_ADMIN_EMAIL && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await removerAdminDirectory(ad.email);
                      await carregar();
                    } catch (err) {
                      setError(traduzirErroAmigavel(err));
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="min-h-[34px] rounded border border-red-200 px-3 text-[#a62626] hover:bg-red-50 font-semibold"
                >
                  Remover
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Auditoria Recente */}
      <section className="bg-white border border-[#d4deda] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#d4deda] bg-[#f4f7f5]">
          <h3 className="font-bold text-sm text-[#14221f]">
            Trilha de Auditoria Recente ({auditoria.length})
          </h3>
        </div>
        <div className="divide-y divide-[#d4deda] max-h-80 overflow-y-auto">
          {auditoria.map((ev) => (
            <div key={ev.id} className="p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div>
                <span className="font-bold text-[#27564d]">{ev.evento}</span> •{' '}
                <span className="font-mono-num text-[#14221f]">
                  {ev.entidade}:{ev.entidade_id}
                </span>
              </div>
              <div className="text-[#556b65] font-mono-num">
                {ev.responsavel} • {fmtDataHora(ev.momento)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
