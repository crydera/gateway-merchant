import {
  ArrowDownToLine,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { transactionsApi } from "@/api/transactions";
import { walletsApi } from "@/api/wallets";
import { BlockchainIcon } from "@/components/BlockchainIcon";
import { PageHeader } from "@/components/PageHeader";
import { Badge, Button, Card, Spinner } from "@/components/ui";
import { useAuthStore } from "@/store/auth";
import type { Transaction, Wallet as WalletT } from "@/types";
import { formatCrypto, formatDateTime, formatUsd, isStablecoin, shortAddress } from "@/utils/format";

import styles from "./Dashboard.module.css";

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const account = useAuthStore((s) => s.account);

  const [wallets, setWallets] = useState<WalletT[] | null>(null);
  const [txs, setTxs] = useState<Transaction[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [w, tx] = await Promise.all([
          walletsApi.list(),
          transactionsApi.list({ type: "all", limit: 6 }),
        ]);
        if (cancelled) return;
        setWallets(w);
        setTxs(tx.items);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    if (!wallets || !txs) return null;
    const totalUsd = wallets.reduce((s, w) => s + w.balanceUsd, 0);

    const cutoff = Date.now() - 30 * 86_400_000;
    const recent = txs.filter((t) => +new Date(t.createdAt) >= cutoff);
    const incomes = recent.filter((t) => t.type === "income");
    const incomeUsd = incomes.reduce((s, t) => s + t.amountUsd, 0);
    const avgUsd = incomes.length ? incomeUsd / incomes.length : 0;
    return {
      totalUsd,
      incomeUsd,
      txCount: recent.length,
      avgUsd,
    };
  }, [wallets, txs]);

  const chartData = useMemo(() => {
    if (!txs) return [];

    const days = 14;
    const buckets: { day: string; usd: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      buckets.push({ day: key, usd: 0 });
    }
    const map = new Map(buckets.map((b) => [b.day, b]));
    for (const tx of txs) {
      if (tx.type !== "income") continue;
      const key = tx.createdAt.slice(0, 10);
      const slot = map.get(key);
      if (slot) slot.usd += tx.amountUsd;
    }
    return buckets.map((b) => ({
      day: new Date(b.day).toLocaleDateString(i18n.language, { day: "2-digit", month: "short" }),
      usd: Math.round(b.usd * 100) / 100,
    }));
  }, [txs, i18n.language]);

  if (loading) return <Spinner centered />;

  const firstName = account?.company?.split(" ")[0] || account?.email?.split("@")[0] || "";

  return (
    <div className={styles.page}>
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.welcome", { name: firstName })}
        actions={
          <>
            <Link to="/wallets">
              <Button variant="secondary" iconLeft={<Plus size={16} />}>
                {t("dashboard.createWallet")}
              </Button>
            </Link>
            <Link to="/withdraw">
              <Button iconLeft={<ArrowDownToLine size={16} />}>
                {t("dashboard.withdrawFunds")}
              </Button>
            </Link>
          </>
        }
      />

      {}
      <div className={styles.kpis}>
        <KpiCard
          icon={<Wallet size={18} />}
          label={t("dashboard.totalBalance")}
          value={formatUsd(stats?.totalUsd ?? 0)}
          tone="brand"
        />
        <KpiCard
          icon={<TrendingUp size={18} />}
          label={t("dashboard.totalIncome")}
          value={formatUsd(stats?.incomeUsd ?? 0)}
          delta="+12.4%"
        />
        <KpiCard
          icon={<Receipt size={18} />}
          label={t("dashboard.txCount")}
          value={String(stats?.txCount ?? 0)}
        />
        <KpiCard
          icon={<TrendingUp size={18} />}
          label={t("dashboard.avgCheck")}
          value={formatUsd(stats?.avgUsd ?? 0)}
        />
      </div>

      {}
      <div className={styles.grid}>
        <Card>
          <div className={styles.cardHead}>
            <h3>{t("dashboard.incomeChart")}</h3>
            <span className={styles.muted}>USD · 14d</span>
          </div>
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="cryArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3FE07A" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#3FE07A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2a24" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#5e7268"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis stroke="#5e7268" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "#0f1612",
                    border: "1px solid #2a3a32",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#93a89c" }}
                  formatter={(v: number) => [formatUsd(v), t("transactions.income")]}
                />
                <Area
                  type="monotone"
                  dataKey="usd"
                  stroke="#3FE07A"
                  fill="url(#cryArea)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className={styles.cardHead}>
            <h3>{t("dashboard.recentTx")}</h3>
            <Link to="/transactions" className={styles.linkBtn}>
              {t("dashboard.viewAll")}
            </Link>
          </div>
          <div className={styles.txList}>
            {(txs ?? []).slice(0, 6).map((tx) => (
              <div className={styles.txItem} key={tx.id}>
                <div
                  className={[
                    styles.txIcon,
                    tx.type === "income" ? styles.iconIn : styles.iconOut,
                  ].join(" ")}
                >
                  {tx.type === "income" ? (
                    <ArrowDownRight size={14} />
                  ) : (
                    <ArrowUpRight size={14} />
                  )}
                </div>
                <div className={styles.txMain}>
                  <div className={styles.txTop}>
                    <BlockchainIcon blockchain={tx.blockchain} size={20} />
                    <span className={styles.txAmount}>
                      {tx.type === "income" ? "+" : "−"}
                      {formatCrypto(tx.amount, tx.blockchain)}
                    </span>
                    {!isStablecoin(tx.blockchain) && (
                      <span className={styles.txUsd}>{formatUsd(tx.amountUsd)}</span>
                    )}
                  </div>
                  <div className={styles.txBottom}>
                    <span className="mono">{shortAddress(tx.counterparty)}</span>
                    <span className={styles.dot}>·</span>
                    <span>{formatDateTime(tx.createdAt, i18n.language)}</span>
                  </div>
                </div>
                <Badge
                  tone={
                    tx.status === "confirmed"
                      ? "success"
                      : tx.status === "pending"
                        ? "warning"
                        : "danger"
                  }
                >
                  {t(`transactions.${tx.status}`)}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  delta,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delta?: string;
  tone?: "brand";
}) {
  return (
    <div className={[styles.kpi, tone === "brand" && styles.kpiBrand].filter(Boolean).join(" ")}>
      <div className={styles.kpiIcon}>{icon}</div>
      <div className={styles.kpiLabel}>{label}</div>
      <div className={styles.kpiValue}>{value}</div>
      {delta && <div className={styles.kpiDelta}>{delta}</div>}
    </div>
  );
}
