"use client";
import { createContext, useContext } from "react";
import type { Kind } from "@/lib/types";

export type FieldData = {
  links: { url: string; label: string; kind: Kind }[];
  anchors: { url: string; label: string }[];
  tours: { id: string; title: string }[];
  articles: { id: string; title: string }[];
  categories: { id: string; label: string }[];
};
const Context = createContext<FieldData>({ links: [], anchors: [], tours: [], articles: [], categories: [] });
export const FieldDataProvider = Context.Provider;
export const useFieldData = () => useContext(Context);
