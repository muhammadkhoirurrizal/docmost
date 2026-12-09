import { useEffect, useRef } from "react";
import { Editor } from "@tiptap/core";
import { isChangeOrigin } from "@tiptap/extension-collaboration";
import { useDeleteCommentMutation } from "@/features/comment/queries/comment-query";
import { useQueryEmit } from "@/features/websocket/use-query-emit";

function collectCommentIds(editor: Editor): Set<string> {
  const ids = new Set<string>();
  editor.state.doc.descendants((node) => {
    if (!node.marks || node.marks.length === 0) return;
    for (const mark of node.marks) {
      if (mark.type.name === "comment" && mark.attrs?.commentId) {
        ids.add(String(mark.attrs.commentId));
      }
    }
  });
  return ids;
}

/**
 * Deletes orphaned comments when their anchored text is removed from the editor.
 * Uses a 2-second debounce so an immediate Ctrl+Z / Undo restores the comment
 * before deletion occurs.
 */
export function useCommentCleanup(
  editor: Editor | null,
  pageId: string,
  enabled: boolean,
) {
  const deleteCommentMutation = useDeleteCommentMutation(pageId);
  const emit = useQueryEmit();
  const prevIdsRef = useRef<Set<string> | null>(null);
  const pendingTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (!editor || !enabled) {
      prevIdsRef.current = null;
      return;
    }

    prevIdsRef.current = collectCommentIds(editor);

    const handleUpdate = ({ transaction }: { transaction: any }) => {
      const currentIds = collectCommentIds(editor);

      // Cancel pending deletion if the comment mark came back (e.g. Undo)
      for (const [id, timer] of pendingTimersRef.current.entries()) {
        if (currentIds.has(id)) {
          window.clearTimeout(timer);
          pendingTimersRef.current.delete(id);
        }
      }

      // Only the local editor that performed the deletion should trigger API cleanup
      if (!transaction.docChanged || isChangeOrigin(transaction)) {
        prevIdsRef.current = currentIds;
        return;
      }

      const prevIds = prevIdsRef.current;
      if (prevIds) {
        for (const id of prevIds) {
          if (!currentIds.has(id) && !pendingTimersRef.current.has(id)) {
            const timer = window.setTimeout(async () => {
              pendingTimersRef.current.delete(id);
              if (editor.isDestroyed) return;
              const latestIds = collectCommentIds(editor);
              if (latestIds.has(id)) return;

              try {
                await deleteCommentMutation.mutateAsync(id);
                emit({
                  operation: "invalidateComment",
                  pageId,
                });
              } catch {
                // Ignore if already deleted or lacking permission
              }
            }, 2000);

            pendingTimersRef.current.set(id, timer);
          }
        }
      }

      prevIdsRef.current = currentIds;
    };

    editor.on("update", handleUpdate);

    return () => {
      editor.off("update", handleUpdate);
      for (const timer of pendingTimersRef.current.values()) {
        window.clearTimeout(timer);
      }
      pendingTimersRef.current.clear();
    };
  }, [editor, pageId, enabled]);
}
