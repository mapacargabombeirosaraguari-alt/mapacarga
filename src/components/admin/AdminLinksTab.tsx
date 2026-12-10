import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Loader2,
  Plus,
  TreePine,
  Upload,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { fmtDataHora, lerPdfParaDataUrl, traduzirErroAmigavel } from '../../lib/formatters';
import {
  alterarStatusLinkAdmin,
  listarLinksAdmin,
  salvarLinkAdmin,
} from '../../services/adminService';
import type { DocumentoLinkRecord } from '../../types/domain';
import { Modal } from '../Modal';

export function AdminLinksTab() {
  const [links, setLinks] = useState<DocumentoLinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [tipo, setTipo] = useState<'PDF_NUVEM' | 'LINK_EXTERNO' | 'PDF_LOCAL'>('PDF_NUVEM');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('Links Úteis');
  const [url, setUrl] = useState('');
  const [assetPath, setAssetPath] = useState('');
  const [pdfDataUrl, setPdfDataUrl] = useState<string | undefined>(undefined);
  const [pdfFileName, setPdfFileName] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listarLinksAdmin();
      setLinks(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirModalGuiaArvore = () => {
    const existente = links.find((l) => l.id === 'P060_GUIA_ARVORE');
    setEditId('P060_GUIA_ARVORE');
    setTipo('PDF_NUVEM');
    setTitulo(existente?.titulo || 'Guia V-Árvore — Consulta Rápida (ITO 06)');
    setDescricao(
      existente?.descricao ||
        'Guia visual de atendimento e conferência da ITO 06 disponível em Links Úteis.'
    );
    setCategoria(existente?.categoria || 'Instrução Técnica');
    setUrl('');
    setAssetPath('');
    setPdfDataUrl(undefined);
    setPdfFileName('');
    setModalOpen(true);
  };

  const abrirNovoItem = (novoTipo: 'PDF_NUVEM' | 'LINK_EXTERNO') => {
    setEditId(undefined);
    setTipo(novoTipo);
    setTitulo('');
    setDescricao('');
    setCategoria(novoTipo === 'LINK_EXTERNO' ? 'Sistemas / Escalas' : 'Manual / POP');
    setUrl('');
    setAssetPath('');
    setPdfDataUrl(undefined);
    setPdfFileName('');
    setModalOpen(true);
  };

  const abrirEdicao = (l: DocumentoLinkRecord) => {
    setEditId(l.id);
    setTipo(
      l.tipo === 'LINK_EXTERNO'
        ? 'LINK_EXTERNO'
        : l.tipo === 'PDF_LOCAL'
          ? 'PDF_LOCAL'
          : 'PDF_NUVEM'
    );
    setTitulo(l.titulo);
    setDescricao(l.descricao);
    setCategoria(l.categoria);
    setUrl(l.url || '');
    setAssetPath(l.asset_path || '');
    setPdfDataUrl(undefined);
    setPdfFileName('');
    setModalOpen(true);
  };

  const handleSelectPdf = async (file: File) => {
    setError('');
    try {
      const { dataUrl } = await lerPdfParaDataUrl(file);
      setPdfDataUrl(dataUrl);
      setPdfFileName(file.name);
      if (tipo === 'PDF_LOCAL') {
        setTipo('PDF_NUVEM');
      }
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    }
  };

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await salvarLinkAdmin({
        id: editId,
        titulo,
        descricao,
        categoria,
        ativo: 'SIM',
        tipo,
        url: tipo === 'LINK_EXTERNO' ? url : undefined,
        pdfDataUrl: tipo === 'PDF_NUVEM' ? pdfDataUrl : undefined,
      });
      setModalOpen(false);
      setFeedback(
        editId === 'P060_GUIA_ARVORE'
          ? 'Guia V-Árvore (ITO 06) salvo e publicado em Links Úteis!'
          : 'Item salvo com sucesso em Links Úteis.'
      );
      await carregar();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const togglePublicado = async (l: DocumentoLinkRecord) => {
    setBusy(true);
    setError('');
    try {
      await alterarStatusLinkAdmin(l.id, l.ativo !== 'SIM');
      await carregar();
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setBusy(false);
    }
  };

  const guiaArvore = links.find((l) => l.id === 'P060_GUIA_ARVORE');

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#27564d] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#27564d]">
            <TreePine className="w-5 h-5" />
            <h3 className="font-bold text-base text-[#14221f]">
              Links Úteis e Documentos Operacionais
            </h3>
          </div>
          <p className="text-xs text-[#556b65]">
            {guiaArvore?.temArquivo
              ? `Guia V-Árvore publicado em Links Úteis (atualizado em ${fmtDataHora(guiaArvore.atualizado_em)}).`
              : 'Gerencie os links externos (Permutas, Agenda O.S, Banco de horas), Telefones Úteis e PDFs como o Guia V-Árvore.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={abrirModalGuiaArvore}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-4"
          >
            <Upload className="w-4 h-4" />
            {guiaArvore?.temArquivo ? 'Atualizar PDF V-Árvore' : 'Enviar PDF V-Árvore'}
          </button>
          <button
            type="button"
            onClick={() => abrirNovoItem('LINK_EXTERNO')}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-3.5"
          >
            <Globe className="w-4 h-4" />
            Novo Link Externo
          </button>
          <button
            type="button"
            onClick={() => abrirNovoItem('PDF_NUVEM')}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#d4deda] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-3.5"
          >
            <Plus className="w-4 h-4" />
            Novo PDF
          </button>
        </div>
      </div>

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

      {loading ? (
        <div className="bg-white border border-[#d4deda] rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-[#556b65]">
          <Loader2 className="w-4 h-4 animate-spin" />
          Carregando links úteis...
        </div>
      ) : links.length === 0 ? (
        <div className="bg-white border border-[#d4deda] rounded-xl p-8 text-center text-sm text-[#556b65]">
          Nenhum link ou documento cadastrado ainda.
        </div>
      ) : (
        <div className="space-y-2.5">
          {links.map((l) => {
            const isExterno = l.tipo === 'LINK_EXTERNO' || Boolean(l.url);
            return (
              <div
                key={l.id}
                className="bg-white border border-[#d4deda] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-num px-2 py-0.5 rounded bg-[#f4f7f5] border border-[#d4deda]">
                      {l.id}
                    </span>
                    {l.categoria && (
                      <span className="px-2 py-0.5 rounded bg-[#f4f7f5] text-[#27564d] font-semibold">
                        {l.categoria}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        l.ativo === 'SIM'
                          ? 'bg-emerald-50 text-[#1b5e3d]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {l.ativo === 'SIM' ? 'PUBLICADO' : 'OCULTO'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#f4f7f5] text-[#556b65] font-medium">
                      {isExterno ? 'Link Externo' : l.tipo === 'PDF_LOCAL' ? 'PDF Padrão' : 'PDF'}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#14221f] flex items-center gap-1.5">
                    {isExterno ? (
                      <ExternalLink className="w-4 h-4 text-[#27564d] shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-[#27564d] shrink-0" />
                    )}
                    <span className="truncate">{l.titulo}</span>
                  </h4>
                  {l.descricao && <p className="text-xs text-[#556b65]">{l.descricao}</p>}
                  {l.url && (
                    <p className="text-[11px] font-mono-num text-[#27564d] truncate">{l.url}</p>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => abrirEdicao(l)}
                    className="min-h-[38px] rounded-lg border border-[#d4deda] px-3 text-xs font-medium hover:bg-[#f4f7f5]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => togglePublicado(l)}
                    className="min-h-[38px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] px-3 text-xs font-medium hover:bg-[#f4f7f5]"
                  >
                    {l.ativo === 'SIM' ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Ocultar
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Publicar
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={
          editId === 'P060_GUIA_ARVORE'
            ? 'Publicar Guia V-Árvore (ITO 06)'
            : editId
              ? 'Editar Link / Documento'
              : tipo === 'LINK_EXTERNO'
                ? 'Novo Link Externo'
                : 'Novo Documento PDF'
        }
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={salvar} className="space-y-3">
          {editId !== 'P060_GUIA_ARVORE' && (
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">Tipo</label>
              <select
                value={tipo === 'PDF_LOCAL' ? 'PDF_LOCAL' : tipo}
                onChange={(e) => setTipo(e.target.value as 'PDF_NUVEM' | 'LINK_EXTERNO' | 'PDF_LOCAL')}
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] bg-white px-3 text-sm"
              >
                <option value="PDF_NUVEM">Arquivo PDF (upload)</option>
                <option value="LINK_EXTERNO">Link Externo (URL https://)</option>
                {tipo === 'PDF_LOCAL' && <option value="PDF_LOCAL">PDF embutido padrão</option>}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Título</label>
            <input
              type="text"
              required
              maxLength={120}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Categoria</label>
            <input
              type="text"
              maxLength={80}
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14221f] mb-1">Descrição</label>
            <textarea
              rows={2}
              maxLength={450}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full rounded-lg border border-[#d4deda] p-2.5 text-sm"
            />
          </div>

          {tipo === 'LINK_EXTERNO' ? (
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Endereço URL (https://...)
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[42px] rounded-lg border border-[#d4deda] px-3 text-sm font-mono-num"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#14221f] mb-1">
                Arquivo PDF (máximo 680 KB para armazenamento gratuito no Firestore)
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleSelectPdf(f);
                }}
                className="w-full text-xs"
              />
              {pdfFileName && (
                <p className="text-xs text-[#1b5e3d] mt-1 font-medium">
                  PDF pronto para envio: {pdfFileName}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] rounded-lg border border-[#d4deda] px-4 text-xs font-semibold text-[#556b65]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[40px] rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white px-4 text-xs font-semibold"
            >
              {busy ? 'Salvando...' : 'Salvar e Publicar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
