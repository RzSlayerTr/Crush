import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import {
  isChunkLoadError,
  recordChunkReloadAttempt,
  safeGetSessionStorage,
  shouldAutoReloadOnChunkError,
} from '../game/chunkRecovery';
import { Language } from '../game/types';

interface LazyBoundaryProps {
  lang: Language;
  children: ReactNode;
  onClose?: () => void;
  inline?: boolean;
  isGameplayActive?: boolean;
}

interface LazyBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

const COPY = {
  tr: {
    loading: 'Yükleniyor…',
    title: 'Ekran yüklenemedi',
    updateTitle: 'Yeni sürüm yayınlandı',
    updateBody: 'Güncel ekranı açmak için sayfayı yenileyin.',
    retry: 'Tekrar Dene',
    reload: 'Sayfayı Yenile',
    close: 'Kapat',
  },
  en: {
    loading: 'Loading…',
    title: 'Could not load view',
    updateTitle: 'New version available',
    updateBody: 'Reload the page to open the updated screen.',
    retry: 'Retry',
    reload: 'Reload Page',
    close: 'Close',
  },
} as const;

export class LazyBoundary extends Component<LazyBoundaryProps, LazyBoundaryState> {
  public state: LazyBoundaryState = { hasError: false, isChunkError: false };

  public static getDerivedStateFromError(error: Error): LazyBoundaryState {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
    };
  }

  public componentDidCatch(error: Error, _info: ErrorInfo): void {
    const storage = safeGetSessionStorage();
    const now = Date.now();
    if (
      shouldAutoReloadOnChunkError({
        isGameplayActive: Boolean(this.props.isGameplayActive),
        error,
        storage,
        nowMs: now,
      }) &&
      typeof window !== 'undefined'
    ) {
      recordChunkReloadAttempt(storage, now);
      window.location.reload();
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, isChunkError: false });
  };

  private handleReload = (): void => {
    if (typeof window !== 'undefined') {
      recordChunkReloadAttempt(safeGetSessionStorage(), Date.now());
      window.location.reload();
    }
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
      const heading = this.state.isChunkError ? t.updateTitle : t.title;
      return (
        <div
          role="alert"
          className={
            this.props.inline
              ? 'flex flex-col items-center justify-center gap-2.5 p-6 text-center'
              : 'absolute inset-0 z-50 flex items-center justify-center bg-[#2E2219]/48 safe-modal-pad'
          }
        >
          <div className="w-full max-w-[290px] rounded-2xl bg-[#FFFDF8] border-2 border-[#8A6848] p-4 shadow-lg flex flex-col items-center gap-2.5 text-center">
            <p className="font-display text-sm font-extrabold text-[#3A2F26]">{heading}</p>
            {this.state.isChunkError && (
              <p className="text-xs font-semibold text-[#6E5947] leading-snug">{t.updateBody}</p>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              {this.state.isChunkError ? (
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="px-3.5 py-2 rounded-xl bg-[#3D7A55] text-[#FFFDF8] font-display text-xs font-bold cursor-pointer"
                >
                  {t.reload}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={this.handleRetry}
                  className="px-3.5 py-2 rounded-xl bg-[#3D7A55] text-[#FFFDF8] font-display text-xs font-bold cursor-pointer"
                >
                  {t.retry}
                </button>
              )}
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
