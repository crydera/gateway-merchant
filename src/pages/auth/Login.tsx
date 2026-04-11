import { Lock, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";

import { extractErrorMessage } from "@/api/client";
import { Button, Input } from "@/components/ui";
import { useAuthStore } from "@/store/auth";

import { AuthLayout } from "./AuthLayout";
import styles from "./forms.module.css";

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login({ email, password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(t(extractErrorMessage(err, "errors.generic")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t("auth.loginTitle")}
      subtitle={t("auth.loginSubtitle")}
      footer={
        <span>
          {t("auth.noAccount")}{" "}
          <Link to="/register">{t("auth.signUp")}</Link>
        </span>
      }
    >
      <form className={styles.form} onSubmit={onSubmit}>
        <Input
          name="email"
          type="email"
          label={t("auth.email")}
          placeholder="merchant@example.com"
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
          autoComplete="current-password"
          required
        />

        {error && <div className={styles.errorBanner}>{error}</div>}

        <Button type="submit" loading={loading} fullWidth size="lg">
          {t("auth.signIn")}
        </Button>
      </form>
    </AuthLayout>
  );
}
