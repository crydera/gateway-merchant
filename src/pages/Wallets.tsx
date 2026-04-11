import { Copy, Info, Pencil, Plus, Wallet as WalletIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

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
import type { Blockchain, Wallet } from "@/types";
import { formatCrypto, formatUsd, isStablecoin, shortAddress } from "@/utils/format";

import styles from "./Wallets.module.css";

const BLOCKCHAINS: Blockchain[] = ["USDT_TRC20"];

export function WalletsPage() {
  const { t } = useTranslation();
  const [wallets, setWallets] = useState<Wallet[] | null>(null);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Wallet | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const list = await walletsApi.list();
      setWallets(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const onCreated = (wallet: Wallet) => {
    setWallets((prev) => (prev ? [wallet, ...prev] : [wallet]));
    toast.success(`${t("wallets.create")} ✓`);
  };

  const onRenamed = (wallet: Wallet) => {
    setWallets((prev) => prev?.map((w) => (w.id === wallet.id ? wallet : w)) ?? null);
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title={t("wallets.title")}
        subtitle={t("wallets.subtitle")}
        actions={
          <Button iconLeft={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
            {t("wallets.create")}
          </Button>
        }
      />

      <div className={styles.notice} role="note">
        <Info size={16} className={styles.noticeIcon} />
        <span>{t("wallets.trc20Notice")}</span>
      </div>

      {loading ? (
        <Spinner centered />
      ) : !wallets || wallets.length === 0 ? (
        <Card>
          <EmptyState
            icon={<WalletIcon size={26} />}
            title={t("wallets.noWallets")}
            description={t("wallets.createFirst")}
            action={
              <Button iconLeft={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
                {t("wallets.create")}
              </Button>
            }
          />
        </Card>
      ) : (
        <div className={styles.grid}>
          {wallets.map((w) => (
            <WalletCard
              key={w.id}
              wallet={w}
              onRename={() => setRenameTarget(w)}
            />
          ))}
        </div>
      )}

      <CreateWalletModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={onCreated}
      />
      <RenameWalletModal
        wallet={renameTarget}
        onClose={() => setRenameTarget(null)}
        onRenamed={onRenamed}
      />
    </div>
  );
}

function WalletCard({ wallet, onRename }: { wallet: Wallet; onRename: () => void }) {
  const { t } = useTranslation();
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(wallet.address);
      toast.success(t("common.copied"));
    } catch {
      toast.error(t("errors.generic"));
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardTop}>
        <BlockchainIcon blockchain={wallet.blockchain} size={40} />
        <div className={styles.cardHead}>
          <span className={styles.label}>{wallet.label}</span>
          <span className={styles.network}>{blockchainTicker(wallet.blockchain)}</span>
        </div>
        <button className={styles.iconBtn} onClick={onRename} aria-label="rename">
          <Pencil size={14} />
        </button>
      </div>

      <div className={styles.balance}>
        <span className={styles.balanceMain}>{formatCrypto(wallet.balance, wallet.blockchain)}</span>
        {}
        {!isStablecoin(wallet.blockchain) && (
          <span className={styles.balanceUsd}>{formatUsd(wallet.balanceUsd)}</span>
        )}
      </div>

      <div className={styles.address}>
        <span className="mono">{shortAddress(wallet.address, 8, 8)}</span>
        <button className={styles.iconBtn} onClick={copyAddress} aria-label="copy">
          <Copy size={14} />
        </button>
      </div>

      <div className={styles.cardFoot}>
        <span className={styles.statText}>
          {wallet.incomeCount} {t("transactions.income").toLowerCase()}
        </span>
        <Link to={`/wallets/${wallet.id}`} className={styles.detailsLink}>
          {t("wallets.details")} →
        </Link>
      </div>
    </div>
  );
}

function CreateWalletModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (w: Wallet) => void;
}) {
  const { t } = useTranslation();
  const [blockchain, setBlockchain] = useState<Blockchain>("USDT_TRC20");
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setBlockchain("USDT_TRC20");
      setLabel("");
      setError(null);
    }
  }, [open]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const wallet = await walletsApi.create({ blockchain, label: label || undefined });
      onCreated(wallet);
      onClose();
    } catch (err) {
      setError(t(extractErrorMessage(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("wallets.createTitle")}
      description={t("wallets.createDescription")}
    >
      <form className={styles.form} onSubmit={onSubmit}>
        <Select
          name="blockchain"
          label={t("wallets.network")}
          value={blockchain}
          onChange={(e) => setBlockchain(e.target.value as Blockchain)}
          options={BLOCKCHAINS.map((b) => ({ value: b, label: t(`blockchain.${b}`) }))}
          hint={t("wallets.onlyTrc20")}
          disabled={BLOCKCHAINS.length === 1}
        />
        <Input
          name="label"
          label={t("wallets.label")}
          placeholder={t("wallets.labelPlaceholder")}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.modalActions}>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" loading={loading}>
            {t("common.create")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function RenameWalletModal({
  wallet,
  onClose,
  onRenamed,
}: {
  wallet: Wallet | null;
  onClose: () => void;
  onRenamed: (w: Wallet) => void;
}) {
  const { t } = useTranslation();
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (wallet) setLabel(wallet.label);
  }, [wallet]);

  if (!wallet) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await walletsApi.rename({ id: wallet.id, label });
      onRenamed(updated);
      onClose();
    } catch (err) {
      toast.error(t(extractErrorMessage(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={Boolean(wallet)} onClose={onClose} title={t("wallets.renameTitle")}>
      <form className={styles.form} onSubmit={onSubmit}>
        <Input
          name="label"
          label={t("wallets.label")}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          autoFocus
        />
        <div className={styles.modalActions}>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" loading={loading}>
            {t("common.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
