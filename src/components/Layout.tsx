import { Outlet } from "react-router-dom";

import { Header } from "./Header";
import styles from "./Layout.module.css";
import { Sidebar } from "./Sidebar";

export function Layout() {
  return (
    <div className={styles.root}>
      <Sidebar />
      <div className={styles.main}>
        <Header />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
