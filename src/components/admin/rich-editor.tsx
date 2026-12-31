"use client";
import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, RemoveFormatting, Underline } from "lucide-react";
import { normalizeLink } from "./link-input";

export function RichEditor({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ code: false, codeBlock: false, heading: { levels: [2, 3] }, link: { openOnClick: false, HTMLAttributes: { target: null, rel: null } } })],
    content: value, immediatelyRender: false,
    editorProps: { attributes: { "aria-label": label, role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });
  // Undo sau schimbarea limbii aduc text din afară.
  useEffect(() => {
    if (editor && !editor.isFocused && (editor.isEmpty ? "" : editor.getHTML()) !== value) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  return <div className="ad-rich">{editor && <Toolbar editor={editor} />}<EditorContent editor={editor} /></div>;
}

function Toolbar({ editor }: { editor: Editor }) {
  const [link, setLink] = useState<string | null>(null);
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({ bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), quote: e.isActive("blockquote"), link: e.isActive("link") }) });
  const c = () => editor.chain().focus();
  const tool = (title: string, active: boolean, Icon: typeof Bold, run: () => void) => <button type="button" title={title} aria-label={title} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={run}><Icon size={16} /></button>;
  return <>
    <div className="ad-rich-bar">
      {tool("Îngroșat", on.bold, Bold, () => c().toggleBold().run())}{tool("Înclinat", on.italic, Italic, () => c().toggleItalic().run())}{tool("Subliniat", on.underline, Underline, () => c().toggleUnderline().run())}
      {tool("Titlu", on.h2, Heading2, () => c().toggleHeading({ level: 2 }).run())}{tool("Subtitlu", on.h3, Heading3, () => c().toggleHeading({ level: 3 }).run())}
      {tool("Listă cu puncte", on.ul, List, () => c().toggleBulletList().run())}{tool("Listă numerotată", on.ol, ListOrdered, () => c().toggleOrderedList().run())}{tool("Citat", on.quote, Quote, () => c().toggleBlockquote().run())}
      {tool("Link", on.link, Link2, () => setLink(link === null ? (editor.getAttributes("link").href ?? "") : null))}{tool("Șterge formatarea", false, RemoveFormatting, () => c().unsetAllMarks().clearNodes().run())}
    </div>
    {link !== null && <form className="ad-rich-link" onSubmit={(e) => {
      e.preventDefault(); e.stopPropagation();
      const href = normalizeLink(link);
      if (href) c().extendMarkRange("link").setLink({ href }).run(); else c().extendMarkRange("link").unsetLink().run();
      setLink(null);
    }}><input autoFocus value={link} onChange={(e) => setLink(e.target.value)} placeholder="Adresa: /contact sau site.md" aria-label="Adresa linkului" /><button className="ad-button ad-button-small">Pune</button></form>}
  </>;
}
