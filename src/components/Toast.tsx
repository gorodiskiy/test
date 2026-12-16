import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { copyText } from '../lib/clipboard';
import { Icon } from './Icon';

interface ToastApi {
  /** Show a short confirmation at the bottom of the screen (2.2s). */
  toast: (msg: string) => void;
  /** Copy text to the clipboard and confirm with a toast. */
  copy: (text: string, msg?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const timer = useRef<number>();
  const raf = useRef<number>();

  const toast = useCallback((m: string) => {
    setMsg(m);
    cancelAnimationFrame(raf.current ?? 0);
    raf.current = requestAnimationFrame(() => setShow(true));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShow(false), 2200);
  }, []);
  const copy = useCallback(
    (text: string, m = 'Copied to clipboard') => {
      copyText(text);
      toast(m);
    },
    [toast],
  );
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      cancelAnimationFrame(raf.current ?? 0);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toast, copy }}>
      {children}
      {msg !== null &&
        createPortal(
          <div className={show ? 'toast show' : 'toast'} role="status" aria-live="polite">
            <span className="ck">
              <Icon name="check" className="xs" />
            </span>
            {msg}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast() must be used inside <ToastProvider>');
  return ctx;
}
