import {
  ActionIcon,
  Collapse,
  Group,
  Menu,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import {
  IconArchive,
  IconArrowDown,
  IconChevronDown,
  IconChevronUp,
  IconDots,
  IconFileDescription,
  IconFileExport,
  IconFolder,
  IconHome,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import classes from "./space-sidebar.module.css";
import React from "react";
import { ErrorBoundary } from "react-error-boundary";
import { FavoriteSidebarList } from "./favorite-sidebar-list";
import { useAtom } from "jotai";
import { treeApiAtom } from "@/features/page/tree/atoms/tree-api-atom.ts";
import { TreeApi } from "react-arborist";
import { SpaceTreeNode } from "@/features/page/tree/types.ts";
import { Link, useLocation, useParams } from "react-router-dom";
import clsx from "clsx";
import { useDisclosure, useLocalStorage } from "@mantine/hooks";
import SpaceSettingsModal from "@/features/space/components/settings-modal.tsx";
import { useGetSpaceBySlugQuery } from "@/features/space/queries/space-query.ts";
import { getSpaceUrl } from "@/lib/config.ts";
import SpaceTree from "@/features/page/tree/components/space-tree.tsx";
import { useSpaceAbility } from "@/features/space/permissions/use-space-ability.ts";
import {
  SpaceCaslAction,
  SpaceCaslSubject,
} from "@/features/space/permissions/permissions.type.ts";
import PageImportModal from "@/features/page/components/page-import-modal.tsx";
import { useTranslation } from "react-i18next";
import { SwitchSpace } from "./switch-space";
import ExportModal from "@/components/common/export-modal";
import { mobileSidebarAtom } from "@/components/layouts/global/hooks/atoms/sidebar-atom.ts";
import { useToggleSidebar } from "@/components/layouts/global/hooks/hooks/use-toggle-sidebar.ts";
import { searchSpotlight } from "@/features/search/constants";
import useUserRole from "@/hooks/use-user-role";

export function SpaceSidebar() {
  const { t } = useTranslation();
  const [tree] = useAtom(treeApiAtom);
  const location = useLocation();
  const [opened, { open: openSettings, close: closeSettings }] =
    useDisclosure(false);
  const [isTopMenuCollapsed, setIsTopMenuCollapsed] = useLocalStorage<boolean>({
    key: "docmost.sidebarTopCollapsed",
    defaultValue: false,
  });
  const [topAreaMaxHeight, setTopAreaMaxHeight] = useLocalStorage<
    number | null
  >({
    key: "docmost.sidebarTopMaxHeight",
    defaultValue: null,
  });
  const topAreaRef = React.useRef<HTMLDivElement>(null);

  const handleDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight =
      topAreaRef.current?.getBoundingClientRect().height ??
      topAreaMaxHeight ??
      220;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const nextHeight = Math.round(
        Math.min(520, Math.max(56, startHeight + (moveEvent.clientY - startY))),
      );
      setTopAreaMaxHeight(nextHeight);
    };

    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };
  const [mobileSidebarOpened] = useAtom(mobileSidebarAtom);
  const toggleMobileSidebar = useToggleSidebar(mobileSidebarAtom);
  const userRole = useUserRole();

  const { spaceSlug } = useParams();
  const { data: space } = useGetSpaceBySlugQuery(spaceSlug);

  const spaceRules = space?.membership?.permissions;
  const spaceAbility = useSpaceAbility(spaceRules);

  if (!space) {
    return <></>;
  }

  function handleCreatePage() {
    tree?.create({ parentId: null, type: "internal", index: 0 });
  }

  function handleCreateFolder() {
    tree?.create({ parentId: null, type: "folder" as any, index: 0 });
  }

  return (
    <>
      <div className={classes.navbar}>
        <div
          className={classes.section}
          style={{
            border: "none",
            marginTop: 2,
            marginBottom: 3,
          }}
        >
          <SwitchSpace
            spaceName={space?.name}
            spaceSlug={space?.slug}
            spaceIcon={space?.logo}
          />
        </div>

        <div
          ref={topAreaRef}
          className={classes.topAreaContainer}
          style={
            topAreaMaxHeight !== null
              ? { maxHeight: `${topAreaMaxHeight}px` }
              : undefined
          }
        >
          <div className={classes.section} style={{ borderBottom: "none", marginBottom: 4 }}>
            <div className={classes.topToggleRow}>
              <Text size="xs" fw={500} c="dimmed">
                {t("Menu")}
              </Text>
              <Tooltip
                label={isTopMenuCollapsed ? t("Expand menu") : t("Collapse menu")}
                withArrow
                position="right"
              >
                <ActionIcon
                  variant="subtle"
                  size={18}
                  color="gray"
                  aria-label={
                    isTopMenuCollapsed ? t("Expand menu") : t("Collapse menu")
                  }
                  onClick={() => setIsTopMenuCollapsed((v) => !v)}
                >
                  {isTopMenuCollapsed ? (
                    <IconChevronDown size={14} />
                  ) : (
                    <IconChevronUp size={14} />
                  )}
                </ActionIcon>
              </Tooltip>
            </div>

            <Collapse in={!isTopMenuCollapsed}>
              <div className={classes.menuItems}>
            <UnstyledButton
              component={Link}
              to={getSpaceUrl(spaceSlug)}
              className={clsx(
                classes.menu,
                location.pathname.toLowerCase() === getSpaceUrl(spaceSlug)
                  ? classes.activeButton
                  : ""
              )}
            >
              <div className={classes.menuItemInner}>
                <IconHome
                  size={18}
                  className={classes.menuItemIcon}
                  stroke={2}
                />
                <span>{t("Overview")}</span>
              </div>
            </UnstyledButton>

            <UnstyledButton
              className={classes.menu}
              onClick={searchSpotlight.open}
            >
              <div className={classes.menuItemInner}>
                <IconSearch
                  size={18}
                  className={classes.menuItemIcon}
                  stroke={2}
                />
                <span>{t("Search")}</span>
              </div>
            </UnstyledButton>

            {!userRole.isVisitor && (
              <>
                <UnstyledButton className={classes.menu} onClick={openSettings}>
                  <div className={classes.menuItemInner}>
                    <IconSettings
                      size={18}
                      className={classes.menuItemIcon}
                      stroke={2}
                    />
                    <span>{t("Space settings")}</span>
                  </div>
                </UnstyledButton>

                {spaceAbility.can(
                  SpaceCaslAction.Manage,
                  SpaceCaslSubject.Page
                ) && (
                  <>
                    <UnstyledButton
                      component={Link}
                      to={`/s/${spaceSlug}/archive`}
                      className={clsx(
                        classes.menu,
                        location.pathname.toLowerCase() === `/s/${spaceSlug}/archive`.toLowerCase()
                          ? classes.activeButton
                          : ""
                      )}
                    >
                      <div className={classes.menuItemInner}>
                        <IconArchive
                          size={18}
                          className={classes.menuItemIcon}
                          stroke={2}
                        />
                        <span>{t("Archive")}</span>
                      </div>
                    </UnstyledButton>

                    <UnstyledButton
                      component={Link}
                      to={`/s/${spaceSlug}/trash`}
                      className={clsx(
                        classes.menu,
                        location.pathname.toLowerCase() === `/s/${spaceSlug}/trash`.toLowerCase()
                          ? classes.activeButton
                          : ""
                      )}
                    >
                      <div className={classes.menuItemInner}>
                        <IconTrash
                          size={18}
                          className={classes.menuItemIcon}
                          stroke={2}
                        />
                        <span>{t("Trash")}</span>
                      </div>
                    </UnstyledButton>
                  </>
                  )}
              </>
            )}
              </div>
            </Collapse>
          </div>

          <FavoriteSidebarList spaceId={space.id} spaceSlug={space.slug} />
        </div>

        <Tooltip
          label={t("Drag to resize · Double-click to reset")}
          openDelay={500}
          withArrow
          position="right"
        >
          <div
            className={classes.resizeDivider}
            onPointerDown={handleDividerPointerDown}
            onDoubleClick={() => setTopAreaMaxHeight(null)}
          />
        </Tooltip>

        <div className={clsx(classes.section, classes.sectionPages)}>
          <Group className={classes.pagesHeader} justify="space-between">
            <Text size="xs" fw={500} c="dimmed">
              {t("Pages")}
            </Text>

            {!userRole.isVisitor &&
              spaceAbility.can(
                SpaceCaslAction.Manage,
                SpaceCaslSubject.Page
              ) && (
                <Group gap="xs">
                  <SpaceMenu
                    spaceId={space.id}
                    onSpaceSettings={openSettings}
                    tree={tree}
                  />

                  <Menu shadow="md" width={200} position="right-start" withArrow>
                    <Menu.Target>
                      <Tooltip label={t("Create page or folder")} withArrow position="right">
                        <ActionIcon
                          variant="default"
                          size={18}
                          aria-label={t("Create page or folder")}
                        >
                          <IconPlus />
                        </ActionIcon>
                      </Tooltip>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<IconFileDescription size={16} />}
                        onClick={handleCreatePage}
                      >
                        {t("New page")}
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<IconFolder size={16} />}
                        onClick={handleCreateFolder}
                      >
                        {t("New folder")}
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Group>
              )}
          </Group>

          <div className={classes.pages}>
            <SpaceTree
              spaceId={space.id}
              readOnly={spaceAbility.cannot(
                SpaceCaslAction.Manage,
                SpaceCaslSubject.Page
              )}
            />
          </div>
        </div>
      </div>

      <SpaceSettingsModal
        opened={opened}
        onClose={closeSettings}
        spaceId={space?.slug}
      />
    </>
  );
}

interface SpaceMenuProps {
  spaceId: string;
  onSpaceSettings: () => void;
  tree: TreeApi<SpaceTreeNode> | null;
}
function SpaceMenu({ spaceId, onSpaceSettings, tree: _tree }: SpaceMenuProps) {
  const { t } = useTranslation();
  const { spaceSlug } = useParams();
  const [importOpened, { open: openImportModal, close: closeImportModal }] =
    useDisclosure(false);
  const [exportOpened, { open: openExportModal, close: closeExportModal }] =
    useDisclosure(false);

  return (
    <>
      <Menu width={200} shadow="md" withArrow>
        <Menu.Target>
          <Tooltip
            label={t("Import pages & space settings")}
            withArrow
            position="top"
          >
            <ActionIcon
              variant="default"
              size={18}
              aria-label={t("Space menu")}
            >
              <IconDots />
            </ActionIcon>
          </Tooltip>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Item
            onClick={openImportModal}
            leftSection={<IconArrowDown size={16} />}
          >
            {t("Import pages")}
          </Menu.Item>

          <Menu.Item
            onClick={openExportModal}
            leftSection={<IconFileExport size={16} />}
          >
            {t("Export space")}
          </Menu.Item>

          <Menu.Divider />

          <Menu.Item
            onClick={onSpaceSettings}
            leftSection={<IconSettings size={16} />}
          >
            {t("Space settings")}
          </Menu.Item>

          <Menu.Item
            component={Link}
            to={`/s/${spaceSlug}/archive`}
            leftSection={<IconArchive size={16} />}
          >
            {t("Archive")}
          </Menu.Item>

          <Menu.Item
            component={Link}
            to={`/s/${spaceSlug}/trash`}
            leftSection={<IconTrash size={16} />}
          >
            {t("Trash")}
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>

      <PageImportModal
        spaceId={spaceId}
        open={importOpened}
        onClose={closeImportModal}
      />

      <ExportModal
        type="space"
        id={spaceId}
        open={exportOpened}
        onClose={closeExportModal}
      />
    </>
  );
}
