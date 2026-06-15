"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import CodeBlock from "@tiptap/extension-code-block";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold, Italic, UnderlineIcon, Heading1, Heading2,
  Quote, List, ListOrdered, Code, Minus, RotateCcw, RotateCw,
} from "lucide-react";
import type { JSONContent } from "@tiptap/react";

interface EntryEditorProps {
  content?: JSONContent;
  onChange?: (content: JSONContent, text: string) => void;
  editable?: boolean;
}

const ToolbarBtn = ({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="w-8 h-8 rounded flex items-center justify-center transition-colors"
    style={{
      background: active ? "var(--primary)" : "transparent",
      color: active ? "var(--primary-foreground)" : "var(--muted-foreground)",
    }}
    onMouseEnter={(e) => {
      if (!active) e.currentTarget.style.background = "var(--muted)";
    }}
    onMouseLeave={(e) => {
      if (!active) e.currentTarget.style.background = "transparent";
    }}
  >
    {children}
  </button>
);

export function EntryEditor({ content, onChange, editable = true }: EntryEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      CodeBlock,
      HorizontalRule,
      Placeholder.configure({ placeholder: "Mulai tulis catatan trading hari ini..." }),
    ],
    content: content || "",
    editable,
    onUpdate: ({ editor }) => {
      if (onChange) {
        onChange(editor.getJSON(), editor.getText());
      }
    },
  });

  if (!editor) return null;

  return (
    <div className="tiptap-editor">
      {editable && (
        <div
          className="sticky top-14 z-10 flex items-center gap-0.5 flex-wrap p-2 border-b mb-4"
          style={{ background: "var(--background)", borderColor: "var(--border)" }}
        >
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Bold">
            <Bold size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italic">
            <Italic size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline">
            <UnderlineIcon size={14} />
          </ToolbarBtn>

          <div className="w-px h-5 mx-1" style={{ background: "var(--border)" }} />

          <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive("heading", { level: 1 })} title="Heading 1">
            <Heading1 size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="Heading 2">
            <Heading2 size={14} />
          </ToolbarBtn>

          <div className="w-px h-5 mx-1" style={{ background: "var(--border)" }} />

          <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Quote">
            <Quote size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Bullet List">
            <List size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Ordered List">
            <ListOrdered size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Code Block">
            <Code size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} title="Divider">
            <Minus size={14} />
          </ToolbarBtn>

          <div className="w-px h-5 mx-1" style={{ background: "var(--border)" }} />

          <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} active={false} title="Undo">
            <RotateCcw size={14} />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} active={false} title="Redo">
            <RotateCw size={14} />
          </ToolbarBtn>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
