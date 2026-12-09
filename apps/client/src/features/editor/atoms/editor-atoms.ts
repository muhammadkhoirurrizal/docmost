import { atom } from "jotai";
import { Editor } from "@tiptap/core";
import { PageEditMode } from "@/features/user/types/user.types.ts";

export const pageEditorAtom = atom<Editor | null>(null);

export const titleEditorAtom = atom<Editor | null>(null);

export const readOnlyEditorAtom = atom<Editor | null>(null);

export const yjsConnectionStatusAtom = atom<string>("");

export const localPageEditModeAtom = atom<Record<string, PageEditMode>>({});

export type PageSyncStatus = "idle" | "saving" | "saved" | "offline";

export const pageSyncStatusAtom = atom<PageSyncStatus>("idle");

export const yjsReconnectFnAtom = atom<{ fn: (() => void) | null }>({
  fn: null,
});

export const unsavedPageChangesAtom = atom<Record<string, boolean>>({});

export type LastSavedPage = {
  id: string;
  title: string;
  savedAt: number;
};

export const lastSavedPageAtom = atom<LastSavedPage | null>(
  null as LastSavedPage | null,
);
