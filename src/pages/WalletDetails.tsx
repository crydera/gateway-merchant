import { ArrowDownRight, ArrowLeft, ArrowUpRight, Copy } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";

import { transactionsApi } from "@/api/transactions";
import { walletsApi } from "@/api/wallets";
import { BlockchainIcon, blockchainTicker } from "@/components/BlockchainIcon";
import { PageHeader } from "@/components/PageHeader";
import { Badge, Card, EmptyState, Spinner, toast } from "@/components/ui";
import type { Transaction, Wallet } from "@/types";
import { formatCrypto, formatDateTime, formatUsd, isStablecoin, shortAddress } from "@/utils/format";

import styles from "./WalletDetails.module.css";

export function WalletDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [txs, setTxs] = useState<Transaction[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [w, list] = await Promise.all([
          walletsApi.details(id),
          transactionsApi.list({ walletId: id, limit: 30 }),
        ]);
        if (cancelled) return;
        setWallet(w);
        setTxs(list.items);
      } catch {
        if (!cancelled) setError(t("errors.notFound"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t("common.copied"));
    } catch {
      toast.error(t("errors.generic"));
    }
  };

  if (loading) return <Spinner centered />;
  if (error || !wallet) {
    return (
      <Card>
        <EmptyState title={t("errors.notFound")} />
      </Card>
    );
  }

  return (
    <div className={styles.page}>
      <Link to="/wallets" className={styles.back}>
        <ArrowLeft size={14} />
        {t("nav.wallets")}
      </Link>

      <PageHeader title={wallet.label} subtitle={t(`blockchain.${wallet.blockchain}`)} />

      <div className={styles.grid}>
        <Card>
          <div className={styles.head}>
            <BlockchainIcon blockchain={wallet.blockchain} size={48} />
            <div>
              <div className={styles.network}>{blockchainTicker(wallet.blockchain)}</div>
              <div className={styles.balance}>
                {formatCrypto(wallet.balance, wallet.blockchain)}
              </div>
              {!isStablecoin(wallet.blockchain) && (
                <div className={styles.balanceUsd}>{formatUsd(wallet.balanceUsd)}</div>
              )}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>{t("wallets.address")}</div>
            <div className={styles.addressRow}>
              <span className={`mono ${styles.addressFull}`}>{wallet.address}</span>
              <button
                className={styles.iconBtn}
                onClick={() => copy(wallet.address)}
                aria-label="copy"
              >
                <Copy size={14} />
              </button>
            </div>
          </div>

          <div className={styles.qrWrap}>
            <div className={styles.qrBox}>
              <QRCodeSVG
                value={wallet.address}
                size={150}
                bgColor="transparent"
                fgColor="#3FE07A"
                level="M"
              />
            </div>
          </div>
        </Card>

        <Card>
          <h3 className={styles.heading}>{t("transactions.title")}</h3>
          {!txs || txs.length === 0 ? (
            <EmptyState title={t("transactions.empty")} />
          ) : (
            <div className={styles.txList}>
              {txs.map((tx) => (
                <div key={tx.id} className={styles.txRow}>
                  <div
                    className={[
                      styles.txIcon,
                      tx.type === "income" ? styles.in : styles.out,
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
                      <span>·</span>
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
          )}
        </Card>
      </div>
    </div>
  );
}
