import { AlertCircle, ExternalLink, Eye, FileText, Link2, Loader2, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { fmtDataHora, traduzirErroAmigavel } from '../lib/formatters';
import { carregarLinksPublicos, visualizarLinkPublico } from '../services/publicService';
import type { DocumentoLinkRecord } from '../types/domain';
import { Modal } from './Modal';
import { PdfZoomViewer } from './PdfZoomViewer';

export function LinksView() {
  const [links, setLinks] = useState<DocumentoLinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [pdfModal, setPdfModal] = useState<{ titulo: string; dataUrl: string } | null>(null);

  const carregar = async () => {
    setLoading(true);
    setError('');
    try {
      const lista = await carregarLinksPublicos();
      setLinks(lista);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const abrirPdf = async (id: string) => {
    setOpeningId(id);
    setError('');
    try {
      const res = await visualizarLinkPublico(id);
      setPdfModal(res);
    } catch (err) {
      setError(traduzirErroAmigavel(err));
    } finally {
      setOpeningId(null);
    }
  };

  const linksOrdenados = [...links].sort((a, b) => {
    if (a.id === 'P060_GUIA_ARVORE') return -1;
    if (b.id === 'P060_GUIA_ARVORE') return 1;
    if (a.id === 'BUILTIN_TELEFONES_UTEIS') return -1;
    if (b.id === 'BUILTIN_TELEFONES_UTEIS') return 1;
    return a.titulo.localeCompare(b.titulo, 'pt-BR');
  });

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#d4deda] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#27564d]">
            Acesso Rápido & Documentação
          </span>
          <h2 className="text-2xl font-bold text-[#14221f] tracking-tight mt-0.5">Links Úteis</h2>
          <p className="text-sm text-[#556b65] mt-1">
            Telefones de apoio, sistemas operacionais da companhia, manuais em PDF e Guia V-Árvore para consulta direta na tela.
          </p>
        </div>
        <button
          type="button"
          onClick={carregar}
          disabled={loading}
          className="min-h-[44px] shrink-0 inline-flex items-center gap-2 rounded-xl border border-[#d4deda] bg-white hover:bg-[#f4f7f5] text-[#14221f] text-sm font-medium px-4 transition-colors shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Atualizar Lista
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-sm text-[#a62626]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#d4deda] rounded-2xl p-10 flex items-center justify-center gap-2 text-sm text-[#556b65]">
          <Loader2 className="w-5 h-5 animate-spin text-[#27564d]" />
          Carregando links e documentos...
        </div>
      ) : linksOrdenados.length === 0 ? (
        <div className="bg-white border border-[#d4deda] rounded-2xl p-8 text-center space-y-2">
          <FileText className="w-8 h-8 mx-auto text-[#556b65]" />
          <p className="font-semibold text-[#14221f]">Nenhum item publicado</p>
          <p className="text-sm text-[#556b65]">
            A Administração pode publicar links externos e documentos PDF a qualquer momento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {linksOrdenados.map((item) => {
            const isExterno = item.tipo === 'LINK_EXTERNO' && Boolean(item.url);
            return (
              <div
                key={item.id}
                className="bg-white border border-[#d4deda] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs hover:border-[#27564d] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.categoria && (
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#f4f7f5] text-[#27564d] border border-[#d4deda]">
                        {item.categoria}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {isExterno ? <Link2 className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                      {isExterno ? 'Link externo' : 'PDF interativo'}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-[#14221f]">{item.titulo}</h3>
                  {item.descricao && <p className="text-sm text-[#556b65] leading-relaxed">{item.descricao}</p>}
                  {!item.builtin && (
                    <p className="text-xs text-[#556b65] font-mono-num pt-1">
                      Atualizado em {fmtDataHora(item.atualizado_em)}
                    </p>
                  )}
                </div>

                {isExterno ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-4 transition-colors shadow-xs"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Acessar link externo
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => abrirPdf(item.id)}
                    disabled={openingId === item.id}
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#27564d] bg-[#f4f7f5] hover:bg-[#e6efec] text-[#1b3d37] text-sm font-semibold px-4 transition-colors disabled:opacity-60 shadow-xs"
                  >
                    {openingId === item.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    Visualizar PDF na tela
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(pdfModal)}
        title={pdfModal?.titulo || 'Documento PDF'}
        onClose={() => setPdfModal(null)}
        maxWidthClass="max-w-5xl"
      >
        {pdfModal && <PdfZoomViewer source={pdfModal.dataUrl} titulo={pdfModal.titulo} />}
      </Modal>
    </div>
  );
}
