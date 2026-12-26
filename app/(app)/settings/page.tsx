import { getTranslations } from "next-intl/server";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { getStateForUser, isDemoMode } from "@/lib/demo/store";

export const instant = false;

export default async function SettingsPage() {
  const t = await getTranslations("settings");
  const { profile } = await getStateForUser();
  const demo = await isDemoMode();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
      </div>
      <SettingsForm
        initial={{
          fullName: profile.fullName,
          username: profile.username,
          headline: profile.headline,
          avatarUrl: profile.avatarUrl,
          publicVisible: profile.publicVisible,
          notifications: profile.notifications,
          githubConnected: profile.githubConnected,
        }}
        isDemo={demo}
      />
    </div>
  );
}
