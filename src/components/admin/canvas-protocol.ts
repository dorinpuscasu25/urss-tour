import type { RawTour } from "@/lib/site";
import type { DocContent, Kind, Locale } from "@/lib/types";

/** Mesajele dintre editor și pagina afișată în mijloc (iframe). */
export type CanvasState = { doc: DocContent; kind: Kind; locale: Locale; selected: string | null; tours: RawTour[]; articles: RawTour[]; settings: Record<string, unknown> };
export type BlockAction = "up" | "down" | "duplicate" | "delete" | "hide";
export type FromCanvas =
  | { type: "ready" }
  | { type: "select"; id: string | null; path?: string }
  | { type: "text"; block: string; path: string; value: string }
  | { type: "image"; block: string; path: string }
  | { type: "action"; id: string; action: BlockAction }
  | { type: "insert"; index: number }
  | { type: "drop"; index: number; add?: string; move?: string }
  | { type: "site"; part: "header" | "footer" }
  | { type: "key"; key: "undo" | "redo" };
export type ToCanvas = { type: "state"; state: CanvasState } | { type: "scroll"; id: string };
export const DRAG_ADD = "application/x-rr-add";
export const DRAG_MOVE = "application/x-rr-move";
