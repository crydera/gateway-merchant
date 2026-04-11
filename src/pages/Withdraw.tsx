import { ArrowDownToLine, AlertTriangle } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { extractErrorMessage } from "@/api/client";
import { walletsApi } from "@/api/wallets";
import { BlockchainIcon, blockchainTicker } from "@/components/BlockchainIcon";
import { PageHeader } from "@/components/PageHeader";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Spinner,
  toast,
} from "@/components/ui";
import type { Wallet } from "@/types";
import { formatCrypto, formatUsd } from "@/utils/format";

import styles from "./Withdraw.module.css";

export function WithdrawPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [wallets, setWallets] = useState<Wallet[] | null>(null);
  const [loading, setLoading] = useState(true);

  const [walletId, setWalletId] = useState("");
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await walletsApi.list();
        if (cancelled) return;
        setWallets(list);
        if (list.length) setWalletId(list[0].id);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = useMemo(
    () => wallets?.find((w) => w.id === walletId) ?? null,
    [wallets, walletId],
  );

  const validate = (): string | null => {
    if (!selected) return t("common.error");
    if (!destination.trim()) return t("errors.validation");
    const num = Number(amount);
    if (!num || num <= 0) return t("errors.validation");
    if (num > selected.balance) return t("withdraw.insufficient");
    return null;
  };

  const onPreview = (e: FormEvent) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError(null);
    setConfirmOpen(true);
  };

  const onConfirm = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await walletsApi.withdraw({
        walletId: selected.id,
        destination: destination.trim(),
        amount: Number(amount),
      });
      toast.success(t("withdraw.success"));
      setConfirmOpen(false);
      navigate("/transactions");
    } catch (err) {
      setError(t(extractErrorMessage(err)));
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner centered />;

  return (
    <div className={styles.page}>
      <PageHeader title={t("withdraw.title")} subtitle={t("withdraw.subtitle")} />

      {!wallets || wallets.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ArrowDownToLine size={26} />}
            title={t("wallets.noWallets")}
            description={t("wallets.createFirst")}
          />
        </Card>
      ) : (
        <div className={styles.grid}>
          <Card>
            <form className={styles.form} onSubmit={onPreview}>
              <Select
                label={t("withdraw.fromWallet")}
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                options={wallets.map((w) => ({
                  value: w.id,
                  label: `${w.label} — ${formatCrypto(w.balance, w.blockchain)}`,
                }))}
              />

              <Input
                label={t("withdraw.destination")}
                placeholder={t("withdraw.destinationPlaceholder")}
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />

              <div>
                <Input
                  label={t("withdraw.amount")}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  iconRight={
                    selected && (
                      <button
                        type="button"
                        className={styles.maxBtn}
                        onClick={() => setAmount(String(selected.balance))}
                      >
                        {t("withdraw.max")}
                      </button>
                    )
                  }
                />
                {selected && (
                  <span className={styles.hint}>
                    {t("withdraw.amountAvailable", {
                      amount: formatCrypto(selected.balance, selected.blockchain),
                    })}
                  </span>
                )}
              </div>

              <div className={styles.feeNote}>
                <AlertTriangle size={14} /> {t("withdraw.feeNote")}
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <Button type="submit" size="lg" iconLeft={<ArrowDownToLine size={16} />}>
                {t("withdraw.submit")}
              </Button>
            </form>
          </Card>

          <Card>
            <h3 className={styles.summaryTitle}>{t("withdraw.title")}</h3>
            {selected && (
              <div className={styles.summaryBox}>
                <div className={styles.summaryRow}>
                  <BlockchainIcon blockchain={selected.blockchain} size={36} />
                  <div>
                    <div className={styles.summaryLabel}>{selected.label}</div>
                    <div className={styles.summarySub}>
                      {blockchainTicker(selected.blockchain)} · {formatCrypto(selected.balance, selected.blockchain)}
                    </div>
                  </div>
                </div>

                <div className={styles.kv}>
                  <span>{t("withdraw.amount")}</span>
                  <strong>
                    {amount ? formatCrypto(Number(amount), selected.blockchain) : "—"}
                  </strong>
                </div>
                <div className={[styles.kv, styles.kvTotal].join(" ")}>
                  <span>USD</span>
                  <strong>
                    {amount && Number(amount) > 0 && selected.balance > 0
                      ? formatUsd(
                          (Number(amount) / selected.balance) * selected.balanceUsd,
                        )
                      : formatUsd(0)}
                  </strong>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("withdraw.confirmTitle")}
        description={t("withdraw.confirmDescription")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={onConfirm} loading={submitting}>
              {t("common.confirm")}
            </Button>
          </>
        }
      >
        {selected && amount && (
          <div className={styles.summaryBox}>
            <div className={styles.kv}>
              <span>{t("transactions.from")}</span>
              <strong>{selected.label}</strong>
            </div>
            <div className={styles.kv}>
              <span>{t("transactions.to")}</span>
              <strong className="mono">{destination}</strong>
            </div>
            <div className={styles.kv}>
              <span>{t("withdraw.amount")}</span>
              <strong>{formatCrypto(Number(amount), selected.blockchain)}</strong>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
