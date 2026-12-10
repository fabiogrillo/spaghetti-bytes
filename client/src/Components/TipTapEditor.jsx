import { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import Typography from '@tiptap/extension-typography';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight } from 'lowlight';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import html from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import python from 'highlight.js/lib/languages/python';
import {
  BiBold, BiItalic, BiStrikethrough, BiCode, BiCodeBlock, BiListUl, BiListOl,
  BiSolidQuoteAltLeft, BiImageAdd, BiLink, BiUndo, BiRedo, BiEraser, BiMinus,
} from 'react-icons/bi';
import ImageUploadModal from './ImageUploadModal';
import Dialog from './Dialog';
import { ARTICLE_PROSE } from '../utils/article';

// One text field in a dialog: used for links and for an image's alt text.
const TextFieldDialog = ({ open, onClose, onSubmit, title, label, hint, type = 'text', initial = '', removeLabel, multiline }) => {
  const [value, setValue] = useState(initial);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setValue(initial);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, initial]);

  const submit = (event) => {
    event.preventDefault();
    onSubmit(value.trim());
    onClose();
  };

  const Field = multiline ? 'textarea' : 'input';

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="editor-dialog-field" className="sb-label">{label}</label>
          <Field
            id="editor-dialog-field"
            ref={inputRef}
            type={multiline ? undefined : type}
            rows={multiline ? 3 : undefined}
            className="sb-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-describedby={hint ? 'editor-dialog-hint' : undefined}
          />
          {hint && <p id="editor-dialog-hint" className="sb-hint">{hint}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          {removeLabel && initial && (
            <button type="button" onClick={() => { onSubmit(''); onClose(); }} className="sb-block sb-press sb-btn mr-auto">
              {removeLabel}
            </button>
          )}
          <button type="button" onClick={onClose} className="sb-block sb-press sb-btn">Cancel</button>
          <button type="submit" className="sb-block sb-press sb-fill-ink sb-btn">Apply</button>
        </div>
      </form>
    </Dialog>
  );
};

const lowlight = createLowlight();
lowlight.register('javascript', javascript);
lowlight.register('typescript', typescript);
lowlight.register('html', html);
lowlight.register('css', css);
lowlight.register('python', python);

const ToolButton = ({ label, onClick, active, disabled, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    aria-pressed={active === undefined ? undefined : active}
    className={`inline-flex items-center justify-center min-w-9 h-9 px-2 rounded-block border-2 font-bold text-sm disabled:opacity-40 ${
      active ? 'sb-fill-ink' : 'border-transparent hover:border-[color:var(--sb-outline)]'
    }`}
    style={active ? { borderColor: 'var(--sb-outline)', background: 'var(--sb-block)' } : undefined}
  >
    {children}
  </button>
);

const Divider = () => <span aria-hidden="true" className="w-0.5 h-6 mx-1" style={{ background: 'var(--sb-muted)', opacity: 0.4 }} />;

const MenuBar = ({ editor, onImageClick, onLinkClick, onAltClick }) => {
  if (!editor) return null;
  const chain = () => editor.chain().focus();
  const can = () => editor.can().chain().focus();
  const imageSelected = editor.isActive('image');

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="sticky top-16 z-10 flex flex-wrap items-center gap-1 p-2 border-b-2 bg-base-100 rounded-t-block"
      style={{ borderColor: 'var(--sb-outline)' }}
    >
      <ToolButton label="Bold" onClick={() => chain().toggleBold().run()} disabled={!can().toggleBold().run()} active={editor.isActive('bold')}><BiBold size={18} /></ToolButton>
      <ToolButton label="Italic" onClick={() => chain().toggleItalic().run()} disabled={!can().toggleItalic().run()} active={editor.isActive('italic')}><BiItalic size={18} /></ToolButton>
      <ToolButton label="Strikethrough" onClick={() => chain().toggleStrike().run()} disabled={!can().toggleStrike().run()} active={editor.isActive('strike')}><BiStrikethrough size={18} /></ToolButton>
      <ToolButton label="Inline code" onClick={() => chain().toggleCode().run()} disabled={!can().toggleCode().run()} active={editor.isActive('code')}><BiCode size={18} /></ToolButton>
      <ToolButton label="Clear formatting" onClick={() => chain().clearNodes().unsetAllMarks().run()}><BiEraser size={18} /></ToolButton>
      <Divider />
      {[1, 2, 3].map((level) => (
        <ToolButton key={level} label={`Heading ${level}`} onClick={() => chain().toggleHeading({ level }).run()} active={editor.isActive('heading', { level })}>
          <span className="font-display">H{level}</span>
        </ToolButton>
      ))}
      <Divider />
      <ToolButton label="Bullet list" onClick={() => chain().toggleBulletList().run()} disabled={!can().toggleBulletList().run()} active={editor.isActive('bulletList')}><BiListUl size={18} /></ToolButton>
      <ToolButton label="Numbered list" onClick={() => chain().toggleOrderedList().run()} disabled={!can().toggleOrderedList().run()} active={editor.isActive('orderedList')}><BiListOl size={18} /></ToolButton>
      <ToolButton label="Code block" onClick={() => chain().toggleCodeBlock().run()} active={editor.isActive('codeBlock')}><BiCodeBlock size={18} /></ToolButton>
      <ToolButton label="Quote" onClick={() => chain().toggleBlockquote().run()} active={editor.isActive('blockquote')}><BiSolidQuoteAltLeft size={16} /></ToolButton>
      <ToolButton label="Divider line" onClick={() => chain().setHorizontalRule().run()}><BiMinus size={18} /></ToolButton>
      <Divider />
      <ToolButton label="Link" onClick={onLinkClick} active={editor.isActive('link')}><BiLink size={18} /></ToolButton>
      <ToolButton label="Insert image" onClick={onImageClick}><BiImageAdd size={18} /></ToolButton>
      {imageSelected && (
        <button
          type="button"
          onClick={onAltClick}
          className="sb-block sb-block-sm sb-press sb-btn sb-btn-sm ml-1"
        >
          {editor.getAttributes('image').alt ? 'Edit alt text' : 'Add alt text'}
        </button>
      )}
      <Divider />
      <ToolButton label="Undo" onClick={() => chain().undo().run()} disabled={!can().undo().run()}><BiUndo size={18} /></ToolButton>
      <ToolButton label="Redo" onClick={() => chain().redo().run()} disabled={!can().redo().run()}><BiRedo size={18} /></ToolButton>
    </div>
  );
};

const TipTapEditor = ({ value, onChange, readOnly = false, error }) => {
  const [dialog, setDialog] = useState(null); // 'image' | 'link' | 'alt' | null
  const [linkInitialUrl, setLinkInitialUrl] = useState('');
  const [altInitial, setAltInitial] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Highlight,
      Typography,
      Link.configure({ openOnClick: false }),
      Image.configure({ allowBase64: true }),
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: value,
    editable: !readOnly,
    // The toolbar reflects the selection (active marks, the alt text button)
    shouldRerenderOnTransaction: !readOnly,
    editorProps: readOnly ? {} : {
      attributes: { 'aria-label': 'Post text', 'aria-multiline': 'true', role: 'textbox', 'aria-labelledby': 'post-content-label' },
    },
    onUpdate: ({ editor }) => {
      if (onChange) onChange(editor.getHTML());
    },
  });

  // Read mode: the page that shows the post owns the typography
  // (StoryVisualizer's article wrapper); add nothing here.
  if (readOnly) return <EditorContent editor={editor} />;

  const handleImageSelect = ({ src, alt }) => {
    if (editor && src) editor.chain().focus().setImage({ src, alt }).run();
  };

  const openLink = () => {
    setLinkInitialUrl(editor?.getAttributes('link').href || '');
    setDialog('link');
  };

  const applyLink = (url) => {
    if (!editor) return;
    if (url === '') editor.chain().focus().extendMarkRange('link').unsetLink().run();
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const openAlt = () => {
    setAltInitial(editor?.getAttributes('image').alt || '');
    setDialog('alt');
  };

  const applyAlt = (alt) => {
    editor?.chain().focus().updateAttributes('image', { alt }).run();
  };

  return (
    <>
      <div className="sb-block" style={error ? { borderColor: 'var(--sb-link)' } : undefined}>
        <MenuBar editor={editor} onImageClick={() => setDialog('image')} onLinkClick={openLink} onAltClick={openAlt} />
        <EditorContent
          editor={editor}
          className={`${ARTICLE_PROSE} mx-auto px-5 py-6
            [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[380px]
            [&_.ProseMirror_img.ProseMirror-selectednode]:outline [&_.ProseMirror_img.ProseMirror-selectednode]:outline-4
            [&_.ProseMirror_img.ProseMirror-selectednode]:outline-offset-2 [&_.ProseMirror_img.ProseMirror-selectednode]:outline-[color:var(--sb-link)]`}
        />
      </div>

      <ImageUploadModal isOpen={dialog === 'image'} onClose={() => setDialog(null)} onImageSelect={handleImageSelect} />
      <TextFieldDialog
        open={dialog === 'link'}
        onClose={() => setDialog(null)}
        onSubmit={applyLink}
        title={linkInitialUrl ? 'Edit link' : 'Add a link'}
        label="Address"
        type="url"
        initial={linkInitialUrl}
        removeLabel="Remove link"
      />
      <TextFieldDialog
        open={dialog === 'alt'}
        onClose={() => setDialog(null)}
        onSubmit={applyAlt}
        title="Alt text"
        label="Describe the image"
        hint="What it shows and why it's there. Leave empty only if it's purely decorative."
        initial={altInitial}
        multiline
      />
    </>
  );
};

export default TipTapEditor;
