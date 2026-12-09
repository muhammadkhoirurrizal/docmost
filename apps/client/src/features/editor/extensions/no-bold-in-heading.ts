import { Extension } from "@tiptap/core";
import { isChangeOrigin } from "@tiptap/extension-collaboration";
import { Plugin, PluginKey } from "@tiptap/pm/state";

/**
 * Prevents the `bold` mark from being applied inside `heading` nodes
 * (via shortcuts, markdown input rules, paste, or node conversion)
 * because headings already have bold styling by default.
 */
export const NoBoldInHeading = Extension.create({
  name: "noBoldInHeading",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("noBoldInHeading"),
        appendTransaction(transactions, _oldState, newState) {
          const boldMark = newState.schema.marks.bold;
          if (!boldMark) {
            return null;
          }

          const hasLocalDocChange = transactions.some(
            (tr) => tr.docChanged && !isChangeOrigin(tr),
          );
          const hasStoredBoldInHeading =
            newState.selection.$from.parent.type.name === "heading" &&
            Boolean(newState.storedMarks) &&
            Boolean(boldMark.isInSet(newState.storedMarks!));

          if (!hasLocalDocChange && !hasStoredBoldInHeading) {
            return null;
          }

          const tr = newState.tr;
          let modified = false;

          if (hasLocalDocChange) {
            newState.doc.descendants((node, pos) => {
              if (node.type.name === "heading") {
                node.forEach((child, offset) => {
                  if (child.isText && boldMark.isInSet(child.marks)) {
                    const from = pos + 1 + offset;
                    const to = from + child.nodeSize;
                    tr.removeMark(from, to, boldMark);
                    modified = true;
                  }
                });
                return false;
              }
            });
          }

          if (hasStoredBoldInHeading) {
            tr.removeStoredMark(boldMark);
            modified = true;
          }

          return modified ? tr : null;
        },
      }),
    ];
  },
});
