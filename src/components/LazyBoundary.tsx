import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { Language } from '../game/types';

interface LazyBoundaryProps {
  lang: Language;
  children: ReactNode;
  onClose?: () => void;
  inline?: boolean;
}

interface LazyBoundaryState {
  hasError: boolean;
}

const COPY = {
  tr: {
    loading: 'Yükleniyor…',
    title: 'Ekran yüklenemedi',
    retry: 'Tekrar Dene',
    close: 'Kapat',
  },
  en: {
    loading: 'Loading…',
    title: 'Could not load view',
    retry: 'Retry',
    close: 'Close',
  },
} as const;

export class LazyBoundary extends Component<LazyBoundaryProps, LazyBoundaryState> {
  public state: LazyBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): LazyBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled via localized retry fallback UI to keep the main app mounted.
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    const t = COPY[this.props.lang];
    const fallbackUI = this.props.inline ? (
      <div className="flex items-center justify-center w-full h-full text-xs font-display font-bold text-[#756250]">
        {t.loading}
      </div>
    ) : (
      <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
        <div className="px-4 py-2 rounded-2xl bg-[#FFFDF8]/95 border border-[#D8C9B5] text-xs font-display font-bold text-[#52351F] shadow-sm">
          {t.loading}
        </div>
      </div>
    );

    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className={
            this.props.inline
              ? 'flex flex-col items-center justify-center gap-2.5 p-6 text-center'
              : 'absolute inset-0 z-50 flex items-center justify-center bg-[#2E2219]/48 safe-modal-pad'
          }
        >
          <div className="w-full max-w-[280px] rounded-2xl bg-[#FFFDF8] border-2 border-[#8A6848] p-4 shadow-lg flex flex-col items-center gap-3 text-center">
            <p className="font-display text-sm font-extrabold text-[#3A2F26]">{t.title}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="px-3.5 py-2 rounded-xl bg-[#3D7A55] text-[#FFFDF8] font-display text-xs font-bold cursor-pointer"
              >
                {t.retry}
              </button>
              {this.props.onClose && (
                <button
                  type="button"
                  onClick={this.props.onClose}
                  className="px-3.5 py-2 rounded-xl bg-[#EFE6D8] text-[#4C3C2F] font-display text-xs font-bold cursor-pointer"
                >
                  {t.close}
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return <Suspense fallback={fallbackUI}>{this.props.children}</Suspense>;
  }
}
