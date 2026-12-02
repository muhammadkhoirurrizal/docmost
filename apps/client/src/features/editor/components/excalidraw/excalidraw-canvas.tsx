import "@excalidraw/excalidraw/index.css";
import { Excalidraw, useHandleLibrary } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { localStorageLibraryAdapter } from "@/features/editor/components/excalidraw/excalidraw-utils.ts";

interface ExcalidrawCanvasProps {
  excalidrawAPI: ExcalidrawImperativeAPI | null;
  onApiReady: (api: ExcalidrawImperativeAPI) => void;
  initialData: any;
  theme: "light" | "dark";
}

export default function ExcalidrawCanvas({
  excalidrawAPI,
  onApiReady,
  initialData,
  theme,
}: ExcalidrawCanvasProps) {
  useHandleLibrary({
    excalidrawAPI,
    adapter: localStorageLibraryAdapter,
  });

  return (
    <Excalidraw
      excalidrawAPI={onApiReady}
      initialData={initialData}
      theme={theme}
    />
  );
}
