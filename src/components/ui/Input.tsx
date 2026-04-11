import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

import styles from "./Input.module.css";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, iconLeft, iconRight, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <div className={[styles.wrap, className].filter(Boolean).join(" ")}>
      {label && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className={[styles.field, error && styles.errorField].filter(Boolean).join(" ")}>
        {iconLeft && <span className={styles.iconLeft}>{iconLeft}</span>}
        <input ref={ref} id={inputId} className={styles.input} {...rest} />
        {iconRight && <span className={styles.iconRight}>{iconRight}</span>}
      </div>
      {error ? (
        <span className={styles.error}>{error}</span>
      ) : hint ? (
        <span className={styles.hint}>{hint}</span>
      ) : null}
    </div>
  );
});
