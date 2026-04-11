import styles from "./Logo.module.css";

interface LogoProps {

  size?: number;

  withText?: boolean;
}

export function Logo({ size = 30, withText = true }: LogoProps) {
  return (
    <div className={styles.wrap}>
      <span className={styles.mark} aria-hidden="true">
        <img
          src="/logo.svg"
          alt="Crydera"
          width={size}
          height={size}
          draggable={false}
        />
      </span>
      {withText && <span className={styles.text}>Crydera</span>}
    </div>
  );
}
