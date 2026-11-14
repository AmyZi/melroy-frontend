"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "@/styles/styles.css";

export type ConfirmOptions = {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  hideCancel?: boolean;
};

type Ask = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Ask | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((result: boolean) => void) | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const ask = useCallback<Ask>((next) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current?.(false); // a newer question replaces an unanswered one
      resolverRef.current = resolve;
      setOptions(next);
    });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (options && dialog && !dialog.open) dialog.showModal();
  }, [options]);

  const finish = (result: boolean) => {
    dialogRef.current?.close();
    resolverRef.current?.(result);
    resolverRef.current = null;
    setOptions(null);
  };

  const tone = options?.tone ?? "default";

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <dialog
        ref={dialogRef}
        className={`confirm-dialog confirm-dialog--${tone}`}
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        onCancel={(event) => {
          event.preventDefault(); // Escape key
          finish(false);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) finish(false); // click on the backdrop
        }}
      >
        {options && (
          <div className="confirm-dialog__panel">
            <div className="confirm-dialog__icon" aria-hidden="true">
              {tone === "danger" ? "!" : "?"}
            </div>
            <h2 id="confirm-dialog-title" className="confirm-dialog__title">{options.title}</h2>
            <div id="confirm-dialog-message" className="confirm-dialog__message">{options.message}</div>
            <div className="confirm-dialog__actions">
              {!options.hideCancel && (
                <button type="button" className="btn btn-ghost" onClick={() => finish(false)}>
                  {options.cancelLabel ?? "Cancel"}
                </button>
              )}
              <button
                type="button"
                className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`}
                onClick={() => finish(true)}
              >
                {options.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Ask {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return ask;
}
