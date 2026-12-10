import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado ao renderizar a interface.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f4f7f5] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-[#d4deda] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-[#a62626]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="font-bold text-lg text-[#14221f]">
                Ocorreu uma falha na tela
              </h2>
            </div>
            <p className="text-sm text-[#556b65] leading-relaxed">
              Os dados enviados anteriormente permanecem salvos. Recarregue a página para continuar a conferência.
            </p>
            <div className="bg-[#f4f7f5] border border-[#d4deda] rounded-lg p-3 text-xs font-mono-num text-[#14221f] break-words">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#27564d] hover:bg-[#1b3d37] text-white text-sm font-semibold px-4 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Recarregar aplicação
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
