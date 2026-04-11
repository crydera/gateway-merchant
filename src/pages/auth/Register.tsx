import { Building2, Lock, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";

import { extractErrorMessage } from "@/api/client";
import { Button, Input } from "@/components/ui";
import { useAuthStore } from "@/store/auth";

import { AuthLayout } from "./AuthLayout";
import styles from "./forms.module.css";

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);

  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(t("auth.passwordsMismatch"));
      return;
    }
    if (password.length < 8) {
      setError(t("auth.passwordTooShort"));
      return;
    }
    setLoading(true);
    try {
      await register({ email, password, company });
      navigate("/", { replace: true });
    } catch (err) {
      setError(t(extractErrorMessage(err, "errors.generic")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t("auth.registerTitle")}
      subtitle={t("auth.registerSubtitle")}
      footer={
        <span>
          {t("auth.haveAccount")}{" "}
          <Link to="/login">{t("auth.signIn")}</Link>
        </span>
      }
    >
      <form className={styles.form} onSubmit={onSubmit}>
        <Input
          name="company"
          label={t("auth.company")}
          iconLeft={<Building2 size={16} />}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
        />
        <Input
          name="email"
          type="email"
          label={t("auth.email")}
          iconLeft={<Mail size={16} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Input
          name="password"
          type="password"
          label={t("auth.password")}
          iconLeft={<Lock size={16} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <Input
          name="passwordConfirm"
          type="password"
          label={t("auth.passwordConfirm")}
          iconLeft={<Lock size={16} />}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />

        {error && <div className={styles.errorBanner}>{error}</div>}

        <Button type="submit" loading={loading} fullWidth size="lg">
          {t("auth.signUp")}
        </Button>

        <p className={styles.demo}>{t("auth.agreement")}</p>
      </form>
    </AuthLayout>
  );
}
