import { AlertCircle, Loader2, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import React, { useEffect, useRef, useState } from 'react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfZoomViewerProps {
  source: string;
  titulo: string;
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const idx = dataUrl.indexOf(',');
  const b64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export function PdfZoomViewer({ source, titulo }: PdfZoomViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState('');
  const [fitMode, setFitMode] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      setContainerWidth(Math.max(260, el.clientWidth - 24));
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

    const carregarPdf = async () => {
      setLoading(true);
      setError('');
      try {
        loadingTask = source.startsWith('data:')
          ? pdfjsLib.getDocument({ data: dataUrlToBytes(source) })
          : pdfjsLib.getDocument({ url: source });
        const loadedDoc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        setPdfDoc(loadedDoc);
        setNumPages(loadedDoc.numPages);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Não foi possível carregar o PDF na tela.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void carregarPdf();
    return () => {
      cancelled = true;
      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [source]);

  useEffect(() => {
    if (!pdfDoc || !canvasHostRef.current || containerWidth <= 0) return;
    let cancelled = false;
    const renderTasks: pdfjsLib.RenderTask[] = [];

    const renderAll = async () => {
      setRendering(true);
      const host = canvasHostRef.current;
      if (!host) return;
      host.innerHTML = '';

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      try {
        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          const baseViewport = page.getViewport({ scale: 1 });
          const fitScale = Math.max(0.4, containerWidth / baseViewport.width);
          const effectiveScale = fitMode ? fitScale : fitScale * zoom;
          const viewport = page.getViewport({ scale: effectiveScale });

          const wrapper = document.createElement('div');
          wrapper.className =
            'bg-white border border-[#d4deda] rounded-lg shadow-xs overflow-hidden shrink-0 mx-auto';
          wrapper.style.width = `${Math.floor(viewport.width)}px`;

          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.setAttribute('aria-label', `${titulo} - página ${pageNum}`);

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          wrapper.appendChild(canvas);
          host.appendChild(wrapper);

          const task = page.render({ canvasContext: ctx, viewport, canvas });
          renderTasks.push(task);
          await task.promise;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!cancelled && !msg.includes('Rendering cancelled')) {
          setError('Falha ao renderizar página do PDF.');
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    void renderAll();

    return () => {
      cancelled = true;
      renderTasks.forEach((t) => {
        try {
          t.cancel();
        } catch {
          // ignore
        }
      });
    };
  }, [pdfDoc, fitMode, zoom, containerWidth, titulo]);

  const zoomOut = () => {
    setFitMode(false);
    setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))));
  };

  const zoomIn = () => {
    setFitMode(false);
    setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
  };

  const fitToScreen = () => {
    setFitMode(true);
    setZoom(1);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#f4f7f5] border border-[#d4deda] rounded-xl p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={loading || (!fitMode && zoom <= 0.75)}
            className="min-h-[38px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-3 transition-colors disabled:opacity-40"
            title="Reduzir zoom"
          >
            <ZoomOut className="w-4 h-4" />
            <span className="hidden sm:inline">Diminuir</span>
          </button>
          <span className="min-w-[66px] text-center text-xs font-mono-num font-bold text-[#14221f] px-2">
            {fitMode ? 'Ajustado' : `${Math.round(zoom * 100)}%`}
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={loading || (!fitMode && zoom >= 3)}
            className="min-h-[38px] inline-flex items-center gap-1 rounded-lg border border-[#d4deda] bg-white hover:bg-[#e6efec] text-[#14221f] text-xs font-semibold px-3 transition-colors disabled:opacity-40"
            title="Ampliar tabela / zoom"
          >
            <ZoomIn className="w-4 h-4" />
            <span className="hidden sm:inline">Ampliar</span>
          </button>
          <button
            type="button"
            onClick={fitToScreen}
            disabled={loading || fitMode}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#27564d] bg-white hover:bg-[#e6efec] text-[#1b3d37] text-xs font-semibold px-3 transition-colors disabled:opacity-50"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Ajustar à tela
          </button>
        </div>
        <div className="flex items-center gap-2">
          {numPages > 0 && (
            <span className="text-xs text-[#556b65] font-mono-num">
              {numPages} {numPages === 1 ? 'página' : 'páginas'}
            </span>
          )}
          <a
            href={source}
            download={`${titulo.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`}
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-xs font-semibold px-3.5 transition-colors"
          >
            Baixar PDF
          </a>
        </div>
      </div>

      {!fitMode && (
        <p className="text-[11px] text-[#556b65]">
          Modo ampliado ativo: arraste na horizontal e vertical para ler colunas e tabelas com conforto.
        </p>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-xs text-[#a62626]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div
        ref={containerRef}
        className="relative h-[68vh] overflow-auto touch-pan-x touch-pan-y bg-[#e9efec] border border-[#d4deda] rounded-xl p-3"
      >
        {(loading || rendering) && (
          <div className="sticky top-2 z-10 mb-2 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 border border-[#d4deda] px-3 py-1.5 text-xs font-medium text-[#27564d] shadow-xs">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {loading ? 'Carregando PDF...' : 'Ajustando nitidez...'}
            </span>
          </div>
        )}
        <div ref={canvasHostRef} className="flex flex-col gap-3 w-max min-w-full items-start" />
      </div>
    </div>
  );
}
