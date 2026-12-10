import { useCallback, useRef, useState } from 'react';

// A confirm step for destructive actions, as a native <dialog> (focus trap,
// Escape cancels). Usage:
//   const [confirmDialog, confirm] = useConfirm();
//   if (await confirm({ title, body, action: 'Delete' })) { ... }
//   ...render {confirmDialog}
export const useConfirm = () => {
  const dialogRef = useRef(null);
  const resolverRef = useRef(null);
  const [copy, setCopy] = useState({ title: '', body: '', action: 'Confirm' });

  const confirm = useCallback((options) => {
    setCopy({ action: 'Confirm', body: '', ...options });
    dialogRef.current?.showModal();
    return new Promise((resolve) => { resolverRef.current = resolve; });
  }, []);

  const finish = (answer) => {
    dialogRef.current?.close();
    resolverRef.current?.(answer);
    resolverRef.current = null;
  };

  const dialog = (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      className="sb-block p-0 w-[min(26rem,calc(100vw-2rem))] text-base-content backdrop:bg-black/50"
      onCancel={(event) => { event.preventDefault(); finish(false); }}
    >
      <div className="p-6">
        <h2 id="confirm-title" className="font-display font-extrabold text-xl">{copy.title}</h2>
        {copy.body && <p className="mt-2" style={{ color: 'var(--sb-muted)' }}>{copy.body}</p>}
        <div className="flex flex-wrap justify-end gap-3 mt-6">
          <button type="button" autoFocus onClick={() => finish(false)} className="sb-block sb-press sb-btn">
            Cancel
          </button>
          <button type="button" onClick={() => finish(true)} className="sb-block sb-press sb-action sb-btn">
            {copy.action}
          </button>
        </div>
      </div>
    </dialog>
  );

  return [dialog, confirm];
};
