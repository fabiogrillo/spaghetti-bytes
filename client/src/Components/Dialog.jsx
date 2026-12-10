import { useEffect, useRef } from 'react';
import { BiX } from 'react-icons/bi';

// Modal shell on a native <dialog>: focus stays inside, Escape closes,
// focus returns to the opener on close.
const Dialog = ({ open, onClose, title, children, width = '32rem' }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="sb-dialog-title"
      className="sb-block p-0 text-base-content backdrop:bg-black/50"
      style={{ width: `min(${width}, calc(100vw - 2rem))` }}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      {open && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="sb-dialog-title" className="font-display font-extrabold text-xl">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="p-1 -m-1">
              <BiX aria-hidden="true" size={22} />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      )}
    </dialog>
  );
};

export default Dialog;
