import { Loader2 } from "lucide-react";

import styles from "./Spinner.module.css";

interface SpinnerProps {
  size?: number;
  centered?: boolean;
  label?: string;
}

export function Spinner({ size = 20, centered, label }: SpinnerProps) {
  const inner = (
    <span className={styles.inline}>
      <Loader2 size={size} className={styles.spin} />
      {label && <span className={styles.label}>{label}</span>}
    </span>
  );
  if (centered) {
    return <div className={styles.wrap}>{inner}</div>;
  }
  return inner;
}
