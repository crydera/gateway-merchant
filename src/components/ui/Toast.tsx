import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { create } from "zustand";

import styles from "./Toast.module.css";

type ToastTone = "success" | "error" | "info";

interface ToastEntry {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastState {
  items: ToastEntry[];
  push: (tone: ToastTone, message: string) => void;
  dismiss: (id: number) => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set, get) => ({
  items: [],
  push(tone, message) {
    const id = ++counter;
    set({ items: [...get().items, { id, tone, message }] });
    setTimeout(() => get().dismiss(id), 4_000);
  },
  dismiss(id) {
    set({ items: get().items.filter((t) => t.id !== id) });
  },
}));

export const toast = {
  success: (msg: string) => useToastStore.getState().push("success", msg),
  error: (msg: string) => useToastStore.getState().push("error", msg),
  info: (msg: string) => useToastStore.getState().push("info", msg),
};

export function ToastViewport() {
  const items = useToastStore((s) => s.items);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className={styles.viewport}>
      {items.map((t) => {
        const Icon = t.tone === "success" ? CheckCircle2 : t.tone === "error" ? AlertCircle : Info;
        return (
          <div key={t.id} className={[styles.toast, styles[t.tone]].join(" ")}>
            <Icon size={18} />
            <span className={styles.msg}>{t.message}</span>
            <button onClick={() => dismiss(t.id)} className={styles.close} aria-label="Dismiss">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
