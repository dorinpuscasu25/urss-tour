"use client";
import { createContext, useContext } from "react";

export type FieldData = {
  links: { url: string; label: string; kind: "page" | "tour" }[];
  anchors: { url: string; label: string }[];
  tours: { id: string; title: string }[];
  categories: { id: string; label: string }[];
};
const Context = createContext<FieldData>({ links: [], anchors: [], tours: [], categories: [] });
export const FieldDataProvider = Context.Provider;
export const useFieldData = () => useContext(Context);
