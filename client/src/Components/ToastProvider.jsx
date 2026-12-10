import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { BiCheck, BiX, BiInfoCircle, BiError } from 'react-icons/bi';

// Short confirmations for admin actions ("Saved", "Deleted"). Errors stay
// until dismissed; the rest leave on their own.
// API: const toast = useToast(); toast.success(msg) / .error / .info / .warning

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};

const KIND = {
  success: { Icon: BiCheck, fill: 'sb-topic-green', label: 'Done' },
  error: { Icon: BiX, fill: 'sb-action', label: 'Error' },
  info: { Icon: BiInfoCircle, fill: 'sb-topic-blue', label: 'Note' },
  warning: { Icon: BiError, fill: 'sb-topic-yellow', label: 'Warning' },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration) => {
    const id = ++nextId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    const ms = duration ?? (type === 'error' ? 0 : 3500);
    if (ms > 0) setTimeout(() => removeToast(id), ms);
    return id;
  }, [removeToast]);

  const [toast] = useState(() => ({}));
  Object.assign(toast, {
    success: (message, duration) => showToast(message, 'success', duration),
    error: (message, duration) => showToast(message, 'error', duration),
    info: (message, duration) => showToast(message, 'info', duration),
    warning: (message, duration) => showToast(message, 'warning', duration),
    remove: removeToast,
  });

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="fixed top-20 right-4 z-[80] flex flex-col gap-3 w-[min(22rem,calc(100vw-2rem))]">
        {toasts.map(({ id, message, type }) => {
          const { Icon, fill, label } = KIND[type] || KIND.info;
          return (
            <div key={id} role={type === 'error' ? 'alert' : 'status'} className="sb-block flex items-start gap-3 p-3">
              <span
                aria-hidden="true"
                className={`${fill} shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-block border-2`}
                style={{ background: 'var(--sb-block)', borderColor: 'var(--sb-outline)' }}
              >
                <Icon size={18} />
              </span>
              <p className="flex-1 text-sm font-bold pt-1">
                <span className="sr-only">{label}: </span>{message}
              </p>
              <button type="button" onClick={() => removeToast(id)} aria-label="Dismiss" className="shrink-0 p-1">
                <BiX aria-hidden="true" size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
