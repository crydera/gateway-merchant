import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { Layout } from "@/components/Layout";
import { ProtectedRoute, PublicOnlyRoute } from "@/components/ProtectedRoute";
import { ToastViewport } from "@/components/ui";
import { DashboardPage } from "@/pages/Dashboard";
import { SettingsPage } from "@/pages/Settings";
import { TransactionsPage } from "@/pages/Transactions";
import { WalletDetailsPage } from "@/pages/WalletDetails";
import { WalletsPage } from "@/pages/Wallets";
import { WithdrawPage } from "@/pages/Withdraw";
import { LoginPage } from "@/pages/auth/Login";
import { RegisterPage } from "@/pages/auth/Register";
import { useAuthStore } from "@/store/auth";

export default function App() {
  const refresh = useAuthStore((s) => s.refreshAccount);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <>
      <Routes>
        {}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/wallets" element={<WalletsPage />} />
            <Route path="/wallets/:id" element={<WalletDetailsPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/withdraw" element={<WithdrawPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastViewport />
    </>
  );
}
