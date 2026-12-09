import { Text, MantineSize, SegmentedControl } from "@mantine/core";
import { useAtom } from "jotai";
import { userAtom } from "@/features/user/atoms/current-user-atom.ts";
import { updateUser } from "@/features/user/services/user-service.ts";
import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { PageEditMode } from "@/features/user/types/user.types.ts";
import {
  ResponsiveSettingsRow,
  ResponsiveSettingsContent,
  ResponsiveSettingsControl,
} from "@/components/ui/responsive-settings-row";
import { localPageEditModeAtom } from "@/features/editor/atoms/editor-atoms.ts";

export default function PageStatePref() {
  const { t } = useTranslation();

  return (
    <ResponsiveSettingsRow>
      <ResponsiveSettingsContent>
        <Text size="md">{t("Default page edit mode")}</Text>
        <Text size="sm" c="dimmed">
          {t("Choose your preferred page edit mode. Avoid accidental edits.")}
        </Text>
      </ResponsiveSettingsContent>

      <ResponsiveSettingsControl>
        <PageStateSegmentedControl />
      </ResponsiveSettingsControl>
    </ResponsiveSettingsRow>
  );
}

interface PageStateSegmentedControlProps {
  size?: MantineSize;
  pageId?: string;
}

export function PageStateSegmentedControl({
  size,
  pageId,
}: PageStateSegmentedControlProps) {
  const { t } = useTranslation();
  const [user, setUser] = useAtom(userAtom);
  const [localPageEditMode, setLocalPageEditMode] = useAtom(
    localPageEditModeAtom,
  );

  const defaultPageEditMode =
    (user?.settings?.preferences?.pageEditMode as PageEditMode) ??
    PageEditMode.Read;

  const value = pageId
    ? (localPageEditMode[pageId] ?? defaultPageEditMode)
    : defaultPageEditMode;

  const handleChange = useCallback(
    async (newValue: string) => {
      const mode = newValue as PageEditMode;

      // In page header: keep Edit/Read local to this browser tab so split tabs
      // do not conflict or trigger manual REST saves over Yjs autosave.
      if (pageId) {
        setLocalPageEditMode((prev) => ({
          ...prev,
          [pageId]: mode,
        }));
        return;
      }

      // In User Settings: persist as user's default preference.
      const updatedUser = await updateUser({ pageEditMode: mode });
      setUser(updatedUser);
    },
    [pageId, setLocalPageEditMode, setUser],
  );

  return (
    <SegmentedControl
      size={size}
      value={value}
      onChange={handleChange}
      data={[
        { label: t("Edit"), value: PageEditMode.Edit },
        { label: t("Read"), value: PageEditMode.Read },
      ]}
    />
  );
}
