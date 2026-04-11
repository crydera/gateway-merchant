import { Globe } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Logo } from "@/components/Logo";

import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;

  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const { t, i18n } = useTranslation();
  const toggleLang = () => {
    void i18n.changeLanguage(i18n.language.startsWith("ru") ? "en" : "ru");
  };

  return (
    <div className={styles.root}>
      <div className={styles.bgGlow} aria-hidden />
      <div className={styles.shell}>
        <header className={styles.header}>
          <Logo />
          <button className={styles.langBtn} onClick={toggleLang} title={t("common.language")}>
            <Globe size={14} />
            {i18n.language.startsWith("ru") ? "RU" : "EN"}
          </button>
        </header>

        <div className={styles.card}>
          <div className={styles.titleBlock}>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {children}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>

        <p className={styles.tag}>{t("common.tagline")}</p>
      </div>
    </div>
  );
}
