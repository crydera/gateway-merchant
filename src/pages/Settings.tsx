import { Copy, KeyRound, LogOut, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { extractErrorMessage } from "@/api/client";
import { PageHeader } from "@/components/PageHeader";
import { Button, Card, Input, toast } from "@/components/ui";
import { useAuthStore } from "@/store/auth";
import { formatDate, shortAddress } from "@/utils/format";

import styles from "./Settings.module.css";

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const account = useAuthStore((s) => s.account);
  const logout = useAuthStore((s) => s.logout);
  const changePassword = useAuthStore((s) => s.changePassword);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (next !== confirm) {
      setError(t("auth.passwordsMismatch"));
      return;
    }
    if (next.length < 8) {
      setError(t("auth.passwordTooShort"));
      return;
    }
    setLoading(true);
    try {
      await changePassword({ currentPassword: current, newPassword: next });
      setSuccess(true);
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success(t("auth.passwordChanged"));
    } catch (err) {
      setError(t(extractErrorMessage(err)));
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const copyApiKey = async () => {
    if (!account?.apiKey) return;
    try {
      await navigator.clipboard.writeText(account.apiKey);
      toast.success(t("common.copied"));
    } catch {
      toast.error(t("errors.generic"));
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader title={t("settings.title")} />

      <div className={styles.grid}>
        {}
        <Card>
          <h3 className={styles.heading}>{t("settings.profile")}</h3>
          <div className={styles.profile}>
            <div className={styles.avatar}>
              {(account?.company || account?.email || "?").charAt(0).toUpperCase()}
            </div>
            <div className={styles.profileInfo}>
              <div className={styles.profileName}>{account?.company || account?.email || ""}</div>
              <div className={styles.profileEmail}>{account?.email}</div>
            </div>
          </div>

          <div className={styles.kvList}>
            <KV icon={<Mail size={14} />} label={t("auth.email")} value={account?.email ?? "—"} />
            {account && (
              <KV
                icon={<KeyRound size={14} />}
                label={t("settings.memberSince")}
                value={formatDate(account.createdAt, i18n.language)}
              />
            )}
            {account?.apiKey && (
              <div className={styles.apiKey}>
                <div>
                  <div className={styles.apiLabel}>API key</div>
                  <span className="mono">{shortAddress(account.apiKey, 10, 6)}</span>
                </div>
                <button className={styles.iconBtn} onClick={copyApiKey}>
                  <Copy size={14} />
                </button>
              </div>
            )}
          </div>

          <div className={styles.profileActions}>
            <Button variant="ghost" iconLeft={<LogOut size={15} />} onClick={onLogout}>
              {t("common.logout")}
            </Button>
          </div>
        </Card>

        {}
        <Card>
          <h3 className={styles.heading}>{t("settings.security")}</h3>
          <p className={styles.sub}>{t("settings.changePassword")}</p>

          <form className={styles.form} onSubmit={onSubmit}>
            <Input
              type="password"
              label={t("auth.passwordCurrent")}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              autoComplete="current-password"
              required
            />
            <Input
              type="password"
              label={t("auth.passwordNew")}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              autoComplete="new-password"
              required
            />
            <Input
              type="password"
              label={t("auth.passwordConfirm")}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />

            {error && <div className={styles.error}>{error}</div>}
            {success && <div className={styles.success}>{t("auth.passwordChanged")} ✓</div>}

            <Button type="submit" loading={loading} fullWidth>
              {t("settings.changePassword")}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function KV({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className={styles.kv}>
      <span className={styles.kvLabel}>
        {icon} {label}
      </span>
      <span className={styles.kvValue}>{value}</span>
    </div>
  );
}
