"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { deleteDemoAccount, saveProfile } from "@/app/actions/settings";
import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export type SettingsInitial = {
  fullName: string;
  username: string;
  headline: string;
  avatarUrl: string;
  publicVisible: boolean;
  notifications: boolean;
  githubConnected: boolean;
};

export function SettingsForm({ initial }: { initial: SettingsInitial }) {
  const t = useTranslations("settings");
  const common = useTranslations("common");
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSave = () =>
    startTransition(async () => {
      await saveProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    });

  const toggle = (key: "publicVisible" | "notifications") => (
    <button
      type="button"
      role="switch"
      aria-checked={form[key]}
      aria-label={key}
      onClick={() => setForm({ ...form, [key]: !form[key] })}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        form[key] ? "bg-accent" : "bg-border"
      }`}
    >
      <span
        className={`absolute top-0.5 size-5 rounded-full bg-white transition-transform ${
          form[key] ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h2 className="text-sm font-medium text-text">{t("profile")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("fullName")}</span>
            <Input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">{t("username")}</span>
            <Input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-muted">{t("headline")}</span>
            <Input
              value={form.headline}
              placeholder={t("headlinePlaceholder")}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-muted">{t("avatarUrl")}</span>
            <Input
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
            />
          </label>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
          <Button size="sm" disabled={pending} onClick={onSave}>
            {common("save")}
          </Button>
          {saved && <span className="text-xs text-emerald-400">{t("saved")}</span>}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-text">{t("publicProfile")}</p>
            <p className="mt-0.5 text-xs text-muted">{t("publicProfileText")}</p>
          </div>
          {toggle("publicVisible")}
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium text-text">{t("audioNotifications")}</p>
            <p className="mt-0.5 text-xs text-muted">{t("audioNotificationsText")}</p>
          </div>
          {toggle("notifications")}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-medium text-text">{t("github")}</h2>
        <div className="mt-3 flex items-center justify-between gap-4">
          <span className="text-sm text-muted">
            {form.githubConnected ? t("connected") : t("notConnected")}
          </span>
          <Button size="sm" variant="secondary" disabled>
            {t("connect")}
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-medium text-text">{t("account")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => signOut()}
          >
            {t("signOut")}
          </Button>
          {!confirming ? (
            <Button size="sm" variant="danger" onClick={() => setConfirming(true)}>
              {t("deleteAccount")}
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-400">{t("deleteConfirm")}</span>
              <Button
                size="sm"
                variant="danger"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    await deleteDemoAccount();
                    setConfirming(false);
                  })
                }
              >
                {common("delete")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                {common("cancel")}
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
