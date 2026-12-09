"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Material 3 modal bottom sheet: scrim, drag handle, swipe-down to dismiss,
 * closes on the Android back gesture/button, and locks page scroll while open.
 */
export function AppBottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const drag = useRef<{ startY: number; active: boolean }>({ startY: 0, active: false });
  const closedByBack = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => setMounted(true), []);

  // open/close animation + scroll lock + back-button handling
  useEffect(() => {
    if (!open) {
      setVisible(false);
      return;
    }
    setDragY(0);
    const frame = requestAnimationFrame(() => setVisible(true));
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    closedByBack.current = false;
    window.history.pushState({ ...(window.history.state ?? {}), mdSheet: true }, "", window.location.href);
    const onPop = () => {
      closedByBack.current = true;
      onCloseRef.current();
    };
    window.addEventListener("popstate", onPop);

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      window.removeEventListener("popstate", onPop);
      // closed from the UI: drop the history entry we pushed
      if (!closedByBack.current && window.history.state?.mdSheet) window.history.back();
    };
  }, [open]);

  if (!mounted || !open) return null;

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { startY: e.clientY, active: true };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (drag.current.active) setDragY(Math.max(0, e.clientY - drag.current.startY));
  };
  const onPointerUp = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    if (dragY > 90) onClose();
    else setDragY(0);
  };

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className="relative flex max-h-[88dvh] w-full max-w-[640px] flex-col rounded-t-[28px] bg-[#f6f8fc] pb-[var(--safe-bottom,0px)] shadow-[0_-4px_24px_rgba(0,0,0,.18)]"
        style={{
          transform: visible ? `translateY(${dragY}px)` : "translateY(100%)",
          transition: drag.current.active ? "none" : "transform .32s cubic-bezier(.2,0,0,1)",
        }}
      >
        <div
          className="shrink-0 cursor-grab touch-none select-none px-6 pb-2 pt-3"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className="mx-auto block h-1 w-8 rounded-full bg-navy-300" />
          <div className="mt-4">{title}</div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
