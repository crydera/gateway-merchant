import { LogOut, User, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "@/store/auth";

import styles from "./Header.module.css";

export function Header() {
  const { t, i18n } = useTranslation();
  const account = useAuthStore((s) => s.account);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const toggleLang = () => {
    const next = i18n.language.startsWith("ru") ? "en" : "ru";
    void i18n.changeLanguage(next);
  };

  return (
    <header className={styles.header}>
      <div />
      <div className={styles.right}>
        <button className={styles.langBtn} onClick={toggleLang} title={t("common.language")}>
          <Globe size={16} />
          <span>{i18n.language.startsWith("ru") ? "RU" : "EN"}</span>
        </button>

        <div className={styles.menu} ref={menuRef}>
          <button className={styles.userBtn} onClick={() => setMenuOpen((v) => !v)}>
            <span className={styles.avatar}>
              {(account?.company || account?.email || "?").charAt(0).toUpperCase()}
            </span>
            <span className={styles.userInfo}>
              <span className={styles.userName}>{account?.company || account?.email || ""}</span>
              <span className={styles.userEmail}>{account?.email}</span>
            </span>
          </button>
          {menuOpen && (
            <div className={styles.dropdown}>
              <button
                className={styles.dropItem}
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/settings");
                }}
              >
                <User size={15} />
                {t("settings.profile")}
              </button>
              <button className={[styles.dropItem, styles.danger].join(" ")} onClick={handleLogout}>
                <LogOut size={15} />
                {t("common.logout")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
