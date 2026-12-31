"use client";
import type { ReactNode } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

const texts = {
  screenReaderInstructions: { draggable: "Apasă spațiu ca să ridici elementul, săgețile ca să îl muți și spațiu ca să îl lași." },
  announcements: { onDragStart: () => "Element ridicat.", onDragOver: () => "Element mutat.", onDragEnd: () => "Element lăsat.", onDragCancel: () => "Mutare anulată." },
};
/** Listă care se reordonează cu mouse-ul, cu degetul sau de la tastatură. */
export function Sortable({ id, ids, onMove, children }: { id: string; ids: string[]; onMove: (from: number, to: number) => void; children: ReactNode }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  return <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} accessibility={texts} onDragEnd={({ active, over }) => { if (over && active.id !== over.id) onMove(ids.indexOf(String(active.id)), ids.indexOf(String(over.id))); }}>
    <SortableContext items={ids} strategy={verticalListSortingStrategy}>{children}</SortableContext>
  </DndContext>;
}
export function SortableRow({ id, className, children }: { id: string; className?: string; children: (handle: ReactNode) => ReactNode }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id });
  return <div ref={setNodeRef} className={`${className ?? ""} ${isDragging ? "is-dragging" : ""}`} style={{ transform: CSS.Translate.toString(transform), transition }}>
    {children(<button type="button" className="ad-grip" aria-label="Trage ca să muți" title="Trage ca să muți" {...attributes} {...listeners}><GripVertical size={17} /></button>)}
  </div>;
}
export { arrayMove };
