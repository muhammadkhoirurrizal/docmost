import { ActionIcon, Badge, Group, Loader, Menu, Text, Tooltip } from "@mantine/core";
import { useEditorState } from "@tiptap/react";
import {
  IconArchive,
  IconArrowRight,
  IconArrowsHorizontal,
  IconBulb,
  IconCloudCheck,
  IconCloudOff,
  IconCloudUpload,
  IconDots,
  IconFileExport,
  IconFiles,
  IconHistory,
  IconLink,
  IconList,
  IconMessage,
  IconPrinter,
  IconTrash,
  IconWifiOff,
  IconStar,
  IconStarFilled,
  IconInfoCircle,
} from "@tabler/icons-react";
import { WebSocketStatus } from "@hocuspocus/provider";
import React, { useEffect, useState } from "react";
import useToggleAside from "@/hooks/use-toggle-aside.tsx";
import { useAtom, useAtomValue } from "jotai";
import { historyAtoms } from "@/features/page-history/atoms/history-atoms.ts";
import {
  useDisclosure,
  useHotkeys,
} from "@mantine/hooks";
import { useNavigate, useParams } from "react-router-dom";
import {
  usePageQuery,
  useArchivePageMutation,
  useUnarchivePageMutation,
  useCreatePageMutation,
  useGetChildrenContentQuery,
} from "@/features/page/queries/page-query.ts";
import { buildPageUrl } from "@/features/page/page.utils.ts";
import { buildRollupContent } from "@/features/page/utils/build-rollup-content.ts";
import { notifications } from "@mantine/notifications";
import { getAppUrl, getSpaceUrl } from "@/lib/config.ts";
import { extractPageSlugId } from "@/lib";
import { copyToClipboard } from "@/features/editor/utils/clipboard";
import { treeApiAtom } from "@/features/page/tree/atoms/tree-api-atom.ts";
import { useDeletePageModal } from "@/features/page/hooks/use-delete-page-modal.tsx";
import { PageWidthToggle } from "@/features/user/components/page-width-pref.tsx";
import { Trans, useTranslation } from "react-i18next";
import ExportModal from "@/components/common/export-modal";
import {
  pageEditorAtom,
  pageSyncStatusAtom,
  yjsConnectionStatusAtom,
  yjsReconnectFnAtom,
} from "@/features/editor/atoms/editor-atoms.ts";
import { formattedDate } from "@/lib/time.ts";
import { PageStateSegmentedControl } from "@/features/user/components/page-state-pref.tsx";
import MovePageModal from "@/features/page/components/move-page-modal.tsx";
import { useTimeAgo } from "@/hooks/use-time-ago.tsx";
import ShareModal from "@/features/share/components/share-modal.tsx";
import { useUserRole } from "@/hooks/use-user-role";
import {
  useFavoriteIds,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
} from "@/features/favorite/queries/favorite-query";
import { usePageSuggestionsQuery } from "@/features/suggestion/queries/suggestion-query";
import { SuggestionStatus } from "@/features/suggestion/types/suggestion.types";


interface PageHeaderMenuProps {
  readOnly?: boolean;
}
export default function PageHeaderMenu({ readOnly }: PageHeaderMenuProps) {
  const { t } = useTranslation();
  const toggleAside = useToggleAside();
  const userRole = useUserRole();
  const [yjsConnectionStatus] = useAtom(yjsConnectionStatusAtom);
  const pageSyncStatus = useAtomValue(pageSyncStatusAtom);
  const yjsReconnectFn = useAtomValue(yjsReconnectFnAtom);
  const { pageSlug } = useParams();
  const slugId = extractPageSlugId(pageSlug);
  const { data: page } = usePageQuery({ pageId: slugId });
  const currentPageId = page?.id ?? slugId;
  const { data: suggestions } = usePageSuggestionsQuery(currentPageId);
  const pendingCount = (suggestions ?? []).filter(
    (s) => s.status === SuggestionStatus.PENDING,
  ).length;

  useHotkeys(
    [
      [
        "mod+F",
        () => {
          const event = new CustomEvent("openFindDialogFromEditor", {});
          document.dispatchEvent(event);
        },
      ],
      [
        "Escape",
        () => {
          const event = new CustomEvent("closeFindDialogFromEditor", {});
          document.dispatchEvent(event);
        },
      ],
    ],
    []
  );

  return (
    <>
      {yjsConnectionStatus === WebSocketStatus.Connecting && (
        <Tooltip
          label={t("Reconnecting to real-time editor...")}
          openDelay={250}
          withArrow
        >
          <ActionIcon variant="default" c="yellow" style={{ border: "none" }}>
            <Loader size={16} color="yellow" />
          </ActionIcon>
        </Tooltip>
      )}
      {yjsConnectionStatus === WebSocketStatus.Disconnected && (
        <Tooltip
          label={t("Real-time editor connection lost. Click to retry.")}
          openDelay={250}
          withArrow
        >
          <ActionIcon
            variant="default"
            c="red"
            style={{ border: "none" }}
            onClick={() => yjsReconnectFn.fn?.()}
            aria-label={t("Retry connection")}
          >
            <IconWifiOff size={20} stroke={2} />
          </ActionIcon>
        </Tooltip>
      )}
      {!userRole.isVisitor && !readOnly && pageSyncStatus === "saving" && (
        <Tooltip label={t("Syncing changes...")} openDelay={250} withArrow>
          <Group gap={4} wrap="nowrap" c="dimmed">
            <IconCloudUpload size={16} stroke={1.8} />
            <Text size="xs">{t("Syncing...")}</Text>
          </Group>
        </Tooltip>
      )}
      {!userRole.isVisitor && !readOnly && pageSyncStatus === "saved" && (
        <Tooltip label={t("All changes synced")} openDelay={250} withArrow>
          <Group gap={4} wrap="nowrap" c="dimmed">
            <IconCloudCheck size={16} stroke={1.8} />
          </Group>
        </Tooltip>
      )}
      {!userRole.isVisitor && !readOnly && pageSyncStatus === "offline" && (
        <Tooltip
          label={t("Offline — changes will sync when reconnected")}
          openDelay={250}
          withArrow
        >
          <Group gap={4} wrap="nowrap" c="orange">
            <IconCloudOff size={16} stroke={1.8} />
            <Text size="xs">{t("Offline")}</Text>
          </Group>
        </Tooltip>
      )}
      {!userRole.isVisitor && !readOnly && (
        <>
          <PageStateSegmentedControl size="xs" pageId={currentPageId} />
          <ShareModal readOnly={readOnly} />
        </>
      )}

      <Tooltip label={t("Comments")} openDelay={250} withArrow>
        <ActionIcon
          variant="default"
          style={{ border: "none" }}
          onClick={() => toggleAside("comments")}
        >
          <IconMessage size={20} stroke={2} />
        </ActionIcon>
      </Tooltip>

      <Tooltip label={t("Suggestions")} openDelay={250} withArrow>
        <ActionIcon
          variant="default"
          style={{ border: "none", position: "relative" }}
          onClick={() => toggleAside("suggestions")}
        >
          <IconBulb size={20} stroke={2} />
          {pendingCount > 0 && (
            <Badge
              size="xs"
              color="yellow"
              variant="filled"
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                minWidth: 16,
                height: 16,
                padding: "0 3px",
                pointerEvents: "none",
              }}
            >
              {pendingCount}
            </Badge>
          )}
        </ActionIcon>
      </Tooltip>

      <Tooltip label={t("Table of contents")} openDelay={250} withArrow>
        <ActionIcon
          variant="default"
          style={{ border: "none" }}
          onClick={() => toggleAside("toc")}
        >
          <IconList size={20} stroke={2} />
        </ActionIcon>
      </Tooltip>
      <PageActionMenu readOnly={readOnly} />
    </>
  );
}

interface PageActionMenuProps {
  readOnly?: boolean;
}
function PageActionMenu({ readOnly }: PageActionMenuProps) {
  const { t } = useTranslation();
  const toggleAside = useToggleAside();
  const [, setHistoryModalOpen] = useAtom(historyAtoms);
  const { spaceSlug, pageSlug } = useParams();
  const navigate = useNavigate();
  const { data: page, isLoading: _isLoading } = usePageQuery({
    pageId: extractPageSlugId(pageSlug),
  });
  const { openDeleteModal } = useDeletePageModal();
  const archivePageMutation = useArchivePageMutation();
  const unarchivePageMutation = useUnarchivePageMutation();
  const createPageMutation = useCreatePageMutation();
  const { data: childrenContent, refetch: refetchChildrenContent } =
    useGetChildrenContentQuery(page?.id);

  const favoriteIds = useFavoriteIds("page", page?.spaceId);
  const addFavoriteMutation = useAddFavoriteMutation();
  const removeFavoriteMutation = useRemoveFavoriteMutation();
  const isFavorited = page?.id ? favoriteIds.has(page.id) : false;

  const handleToggleFavorite = () => {
    if (!page) return;
    const params = { type: "page" as const, pageId: page.id };
    if (isFavorited) {
      removeFavoriteMutation.mutate(params);
    } else {
      addFavoriteMutation.mutate(params);
    }
  };

  const handleArchive = async () => {
    await archivePageMutation.mutateAsync(page.id);
    navigate(getSpaceUrl(spaceSlug));
  };

  const handleUnarchive = async () => {
    await unarchivePageMutation.mutateAsync(page.id);
    // Optional: could redirect or stay, but if archived page was being viewed (e.g. from Archive list),
    // redirecting to space home might be safer to refresh sidebar
    navigate(getSpaceUrl(spaceSlug));
  };
  const [tree] = useAtom(treeApiAtom);
  const [exportOpened, { open: openExportModal, close: closeExportModal }] =
    useDisclosure(false);
  const [
    movePageModalOpened,
    { open: openMovePageModal, close: closeMoveSpaceModal },
  ] = useDisclosure(false);
  const pageEditor = useAtomValue(pageEditorAtom);
  const wordCount = useEditorState({
    editor: pageEditor,
    selector: ({ editor }) => editor?.storage?.characterCount?.words?.() ?? 0,
  }) ?? 0;
  const isOnline = useAtomValue(yjsConnectionStatusAtom) === WebSocketStatus.Connected;
  const userRole = useUserRole();
  const pageUpdatedAt = useTimeAgo(page?.updatedAt);

  const handleCopyLink = async () => {
    const pageUrl =
      getAppUrl() + buildPageUrl(spaceSlug, page.slugId, page.title);

    const success = await copyToClipboard(pageUrl);
    if (success) {
      notifications.show({ message: t("Link copied") });
    } else {
      notifications.show({
        message: t("Failed to copy link"),
        color: "red",
      });
    }
  };

  const handleGenerateRollup = async () => {
    if (!page) return;

    const descendants =
      childrenContent ?? (await refetchChildrenContent()).data;

    if (!descendants?.length) {
      notifications.show({
        message: t("No subpages to rollup"),
        color: "orange",
      });
      return;
    }

    const rollupContent = buildRollupContent(page.title, descendants);

    createPageMutation.mutate(
      {
        title: `${page.title} - ${t("All Content")}`,
        parentPageId: page.id,
        spaceId: page.spaceId,
        content: rollupContent,
        icon: "📑",
      } as any,
      {
        onSuccess: (createdPage) => {
          navigate(
            buildPageUrl(spaceSlug, createdPage.slugId, createdPage.title),
          );
        },
      },
    );
  };

  const openHistoryModal = () => {
    setHistoryModalOpen(true);
  };

  const handleDeletePage = () => {
    openDeleteModal({ onConfirm: () => tree?.delete(page.id) });
  };

  return (
    <>
      <Menu
        shadow="xl"
        position="bottom-end"
        offset={20}
        width={230}
        withArrow
        arrowPosition="center"
      >
        <Menu.Target>
          <ActionIcon variant="default" style={{ border: "none" }}>
            <IconDots size={20} />
          </ActionIcon>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Item
            leftSection={<IconLink size={16} />}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleCopyLink();
            }}
          >
            {t("Copy link")}
          </Menu.Item>

          <Menu.Item
            leftSection={
              isFavorited ? (
                <IconStarFilled size={16} style={{ color: "var(--mantine-color-yellow-filled)" }} />
              ) : (
                <IconStar size={16} />
              )
            }
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleToggleFavorite();
            }}
          >
            {isFavorited ? t("Remove from favorites") : t("Add to favorites")}
          </Menu.Item>

          {page?.hasChildren && (
            <Menu.Item
              leftSection={<IconFiles size={16} />}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleGenerateRollup();
              }}
            >
              {t("Generate rollup page")}
            </Menu.Item>
          )}

          <Menu.Divider />

          <Menu.Item leftSection={<IconArrowsHorizontal size={16} />}>
            <Group wrap="nowrap">
              <PageWidthToggle label={t("Full width")} />
            </Group>
          </Menu.Item>
          {!userRole.isVisitor && (
            <>
              <Menu.Item
                leftSection={<IconHistory size={16} />}
                onClick={openHistoryModal}
              >
                {t("Page history")}
              </Menu.Item>

              <Menu.Item
                leftSection={<IconInfoCircle size={16} />}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleAside("details");
                }}
              >
                {t("Page details")}
              </Menu.Item>

              <Menu.Divider />

              {!readOnly && (
                <Menu.Item
                  leftSection={<IconArrowRight size={16} />}
                  onClick={openMovePageModal}
                >
                  {t("Move")}
                </Menu.Item>
              )}

              <Menu.Item
                leftSection={<IconFileExport size={16} />}
                onClick={openExportModal}
              >
                {t("Export")}
              </Menu.Item>

              {!readOnly && (
                <>
                  {page.archivedAt ? (
                    <Menu.Item
                      leftSection={<IconArchive size={16} />}
                      onClick={handleUnarchive}
                    >
                      {t("Unarchive")}
                    </Menu.Item>
                  ) : (
                    <Menu.Item
                      leftSection={<IconArchive size={16} />}
                      onClick={handleArchive}
                    >
                      {t("Archive")}
                    </Menu.Item>
                  )}
                  <Menu.Divider />
                  <Menu.Item
                    color={"red"}
                    leftSection={<IconTrash size={16} />}
                    onClick={handleDeletePage}
                  >
                    {t("Move to trash")}
                  </Menu.Item>
                </>
              )}
            </>
          )}


          <Menu.Divider />

          <>
            <Group px="sm" wrap="nowrap" style={{ cursor: "pointer" }}>
              <Tooltip
                label={t("Edited by {{name}} {{time}}", {
                  name: page.lastUpdatedBy.name,
                  time: pageUpdatedAt,
                })}
                position="left-start"
              >
                <div style={{ width: 210 }}>
                  <Text size="xs" c="dimmed" truncate="end">
                    {t("Word count: {{wordCount}}", {
                      wordCount: wordCount,
                    })}
                  </Text>

                  <Text size="xs" c="dimmed" lineClamp={1}>
                    <Trans
                      defaults="Created by: <b>{{creatorName}}</b>"
                      values={{ creatorName: page?.creator?.name }}
                      components={{ b: <Text span fw={500} /> }}
                    />
                  </Text>
                  <Text size="xs" c="dimmed" truncate="end">
                    {t("Created at: {{time}}", {
                      time: formattedDate(page.createdAt),
                    })}
                  </Text>
                </div>
              </Tooltip>
            </Group>
          </>
        </Menu.Dropdown>
      </Menu>

      <ExportModal
        type="page"
        id={page.id}
        open={exportOpened}
        onClose={closeExportModal}
      />

      <MovePageModal
        pageId={page.id}
        slugId={page.slugId}
        currentSpaceSlug={spaceSlug}
        onClose={closeMoveSpaceModal}
        open={movePageModalOpened}
      />
    </>
  );
}
