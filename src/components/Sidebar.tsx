import {
  ArrowDownToLine,
  LayoutDashboard,
  Receipt,
  Settings,
  Wallet,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";

import { Logo } from "./Logo";
import styles from "./Sidebar.module.css";

export function Sidebar() {
  const { t } = useTranslation();

  const items = [
    { to: "/", icon: <LayoutDashboard size={18} />, label: t("nav.dashboard"), end: true },
    { to: "/wallets", icon: <Wallet size={18} />, label: t("nav.wallets") },
    { to: "/transactions", icon: <Receipt size={18} />, label: t("nav.transactions") },
    { to: "/withdraw", icon: <ArrowDownToLine size={18} />, label: t("nav.withdraw") },
    { to: "/settings", icon: <Settings size={18} />, label: t("nav.settings") },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <Logo />
      </div>
      <nav className={styles.nav}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [styles.link, isActive && styles.active].filter(Boolean).join(" ")
            }
          >
            <span className={styles.icon}>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
