import { ArrowDownRight, ArrowUpRight, Receipt, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { transactionsApi, type TransactionsQuery } from "@/api/transactions";
import { walletsApi } from "@/api/wallets";
import { BlockchainIcon } from "@/components/BlockchainIcon";
import { PageHeader } from "@/components/PageHeader";
import { Badge, Card, EmptyState, Input, Select, Spinner } from "@/components/ui";
import type { Transaction, Wallet } from "@/types";
import { formatCrypto, formatDateTime, formatUsd, isStablecoin, shortAddress } from "@/utils/format";

import styles from "./Transactions.module.css";

type FilterType = "all" | "income" | "withdrawal";

export function TransactionsPage() {
  const { t, i18n } = useTranslation();
  const [type, setType] = useState<FilterType>("all");
  const [walletId, setWalletId] = useState<string>("");
  const [q, setQ] = useState<string>("");
  const [debounced, setDebounced] = useState<string>("");

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [items, setItems] = useState<Transaction[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void walletsApi.list().then(setWallets);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const query: TransactionsQuery = {
      type,
      walletId: walletId || undefined,
      q: debounced || undefined,
      limit: 100,
    };
    transactionsApi
      .list(query)
      .then((r) => {
        if (!cancelled) setItems(r.items);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [type, walletId, debounced]);

  const totalUsd = useMemo(() => {
    if (!items) return 0;
    return items.reduce(
      (acc, x) => acc + (x.type === "income" ? x.amountUsd : -x.amountUsd),
      0,
    );
  }, [items]);

  const walletLabels = useMemo(
    () => new Map(wallets.map((wallet) => [wallet.id, wallet.label])),
    [wallets],
  );

  return (
    <div className={styles.page}>
      <PageHeader
        title={t("transactions.title")}
        subtitle={t("transactions.subtitle")}
        actions={
          <div className={styles.summary}>
            <span className={styles.summaryLabel}>{t("dashboard.totalIncome")}</span>
            <span className={styles.summaryValue}>{formatUsd(totalUsd)}</span>
          </div>
        }
      />

      <Card>
        <div className={styles.filters}>
          <Input
            iconLeft={<Search size={15} />}
            placeholder={t("transactions.search")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={styles.searchInput}
          />
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as FilterType)}
            options={[
              { value: "all", label: t("common.all") },
              { value: "income", label: t("transactions.income") },
              { value: "withdrawal", label: t("transactions.withdrawal") },
            ]}
            className={styles.filterSelect}
          />
          <Select
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
            options={[
              { value: "", label: t("common.all") },
              ...wallets.map((w) => ({ value: w.id, label: w.label })),
            ]}
            className={styles.filterSelect}
          />
        </div>

        {loading ? (
          <Spinner centered />
        ) : !items || items.length === 0 ? (
          <EmptyState icon={<Receipt size={26} />} title={t("transactions.empty")} />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t("transactions.type")}</th>
                  <th>{t("transactions.amount")}</th>
                  <th>{t("transactions.wallet")}</th>
                  <th>{t("transactions.from")} / {t("transactions.to")}</th>
                  <th>{t("transactions.txHash")}</th>
                  <th>{t("transactions.status")}</th>
                  <th>{t("transactions.date")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <span
                        className={[
                          styles.typeIcon,
                          tx.type === "income" ? styles.in : styles.out,
                        ].join(" ")}
                      >
                        {tx.type === "income" ? (
                          <ArrowDownRight size={14} />
                        ) : (
                          <ArrowUpRight size={14} />
                        )}
                      </span>
                    </td>
                    <td>
                      <div className={styles.amountCell}>
                        <BlockchainIcon blockchain={tx.blockchain} size={20} />
                        <div>
                          <div className={styles.amount}>
                            {tx.type === "income" ? "+" : "−"}
                            {formatCrypto(tx.amount, tx.blockchain)}
                          </div>
                          {
}
                          {!isStablecoin(tx.blockchain) && (
                            <div className={styles.amountUsd}>{formatUsd(tx.amountUsd)}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={styles.walletLabel}>
                        {walletLabels.get(tx.walletId) ?? tx.walletLabel ?? tx.walletId}
                      </span>
                    </td>
                    <td>
                      <span className={`mono ${styles.tableMono}`}>
                        {shortAddress(tx.counterparty, 6, 6)}
                      </span>
                    </td>
                    <td>
                      <span className={`mono ${styles.tableMono}`}>
                        {shortAddress(tx.txHash, 6, 6)}
                      </span>
                    </td>
                    <td>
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
                    </td>
                    <td>
                      <span className={styles.date}>
                        {formatDateTime(tx.createdAt, i18n.language)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
