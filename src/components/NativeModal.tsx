import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface NativeModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  accentColor?: string;
  children: React.ReactNode;
}

export const NativeModal: React.FC<NativeModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  accentColor = '#CCFF00',
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

    // Fallback for browsers where <dialog closedby="any"> is not yet natively supported
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        if (e.target === dialog) {
          pressedOutside = isOutside(e);
        } else {
          pressedOutside = false;
        }
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && e.target === dialog && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      className={`w-[calc(100%-1.5rem)] ${maxWidthClass} rounded-3xl border border-white/15 bg-[#111119] p-0 text-white shadow-2xl open:flex open:flex-col max-h-[88vh]`}
    >
      <div
        className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4"
        style={{
          background: `linear-gradient(135deg, ${accentColor}1f 0%, rgba(17,17,25,0.95) 65%)`,
        }}
      >
        <div>
          <h1 id={titleId} className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-xs sm:text-sm text-white/70">{subtitle}</p>}
        </div>
        <form method="dialog">
          <button
            type="submit"
            ref={(el) => {
              if (el && !el.hasAttribute('autofocus')) {
                el.setAttribute('autofocus', '');
              }
            }}
            aria-label="Tutup dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </form>
      </div>
      <div className="custom-scroll overflow-y-auto p-5">{children}</div>
    </dialog>
  );
};
