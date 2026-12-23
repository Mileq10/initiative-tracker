import { useLayoutEffect, useRef, type ReactNode } from "react";

export function Modal({label, close, children}: {label: string; close: () => void; children: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={label} className="sheet-backdrop" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {children}
    </dialog>
  );
}
