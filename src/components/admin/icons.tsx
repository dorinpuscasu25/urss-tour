import { BookOpen, CalendarCheck, ChartNoAxesCombined, Cookie, CircleHelp, ClipboardList, Columns3, Compass, Heading, Image, Images, LayoutGrid, ListChecks, ListOrdered, Mail, MapPin, Megaphone, MousePointerClick, MoveVertical, Newspaper, Palette, PanelBottom, PanelLeft, PanelTop, Play, Quote, Route, Tags, Text, TextCursorInput, Type, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = { BookOpen, CalendarCheck, ChartNoAxesCombined, Cookie, CircleHelp, ClipboardList, Columns3, Compass, Heading, Image, Images, LayoutGrid, ListChecks, ListOrdered, Mail, MapPin, Megaphone, MousePointerClick, MoveVertical, Newspaper, Palette, PanelBottom, PanelLeft, PanelTop, Play, Quote, Route, Tags, Text, TextCursorInput, Type };
export function DefIcon({ name, size = 20 }: { name: string; size?: number }) {
  const Icon = icons[name] ?? LayoutGrid;
  return <Icon size={size} strokeWidth={1.7} aria-hidden />;
}
