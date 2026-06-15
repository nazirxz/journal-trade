"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import CodeBlock from "@tiptap/extension-code-block";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import type { JSONContent } from "@tiptap/react";

interface EntryReaderProps {
  content: JSONContent;
}

export function EntryReader({ content }: EntryReaderProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      CodeBlock,
      HorizontalRule,
    ],
    content,
    editable: false,
  });

  if (!editor) return null;

  return (
    <div
      className="tiptap-editor prose prose-lg max-w-none"
      style={{
        color: "var(--foreground)",
        fontFamily: "var(--font-family-serif)",
      }}
    >
      <EditorContent editor={editor} />
    </div>
  );
}
