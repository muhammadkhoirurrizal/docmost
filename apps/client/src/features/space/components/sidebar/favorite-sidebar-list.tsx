import {
  ActionIcon,
  Box,
  Collapse,
  Group,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFavoritesQuery } from "@/features/favorite/queries/favorite-query";
import { PageListIcon } from "@/components/common/page-list-icon";
import { buildPageUrl, getPageTitle } from "@/features/page/page.utils";
import classes from "./space-sidebar.module.css";
import clsx from "clsx";

export function FavoriteSidebarList({
  spaceId,
  spaceSlug,
}: {
  spaceId: string;
  spaceSlug: string;
}) {
  const { t } = useTranslation();
  const location = useLocation();
  const { data } = useFavoritesQuery("page", spaceId);
  const [isFavoritesCollapsed, setIsFavoritesCollapsed] =
    useLocalStorage<boolean>({
      key: "docmost.sidebarFavoritesCollapsed",
      defaultValue: false,
    });

  const favorites = data?.pages.flatMap((p) => p.items) ?? [];

  if (favorites.length === 0) {
    return null;
  }

  return (
    <div className={clsx(classes.section, classes.sectionFavorites)}>
      <Group className={classes.pagesHeader} justify="space-between">
        <Text size="xs" fw={500} c="dimmed">
          {t("Favorites")}
        </Text>
        <Tooltip
          label={
            isFavoritesCollapsed
              ? t("Expand favorites")
              : t("Collapse favorites")
          }
          withArrow
          position="right"
        >
          <ActionIcon
            variant="subtle"
            size={18}
            color="gray"
            aria-label={
              isFavoritesCollapsed
                ? t("Expand favorites")
                : t("Collapse favorites")
            }
            onClick={() => setIsFavoritesCollapsed((v) => !v)}
          >
            {isFavoritesCollapsed ? (
              <IconChevronDown size={14} />
            ) : (
              <IconChevronUp size={14} />
            )}
          </ActionIcon>
        </Tooltip>
      </Group>

      <Collapse in={!isFavoritesCollapsed}>
        <div className={classes.favoritesList}>
          {favorites.map((fav) => {
            if (!fav.page) return null;

            const isActive =
              location.pathname.toLowerCase() ===
              buildPageUrl(spaceSlug, fav.page.slugId, fav.page.title).toLowerCase();

            return (
              <UnstyledButton
                key={fav.id}
                component={Link}
                to={buildPageUrl(spaceSlug, fav.page.slugId, fav.page.title)}
                className={clsx(
                  classes.pageLink,
                  isActive ? classes.activeButton : "",
                )}
                style={{ display: "flex", alignItems: "center" }}
              >
                <Box
                  style={{
                    marginRight: 8,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <PageListIcon icon={fav.page.icon} isBase={fav.page.isBase} />
                </Box>
                <Text size="sm" fw={500} lineClamp={1} style={{ flex: 1 }}>
                  {getPageTitle(fav.page.title, fav.page.isBase, t)}
                </Text>
              </UnstyledButton>
            );
          })}
        </div>
      </Collapse>
    </div>
  );
}
