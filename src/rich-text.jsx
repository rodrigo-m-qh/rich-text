import { RichTextEditor } from '@mantine/tiptap';
import { useEditor, ReactRenderer } from '@tiptap/react';
import { Extension } from '@tiptap/core';
import Suggestion from '@tiptap/suggestion';
import StarterKit from '@tiptap/starter-kit';
import tippy from 'tippy.js';
import MacroList from './MacroList';

// 1. Define the available dotPhrases and the content they insert
const MACROS = [
  { id: 'date', description: 'Current date', value: () => new Date().toLocaleDateString('en-US') },
  { id: 'user', description: 'Current user', value: () => 'Jane Doe' },
  { id: 'company', description: 'Company name', value: () => 'Acme Corp' },
];

// 2. Create the custom TipTap Extension backed by the Suggestion utility
const MacroExtension = Extension.create({
  name: 'macros',

  addOptions() {
    return {
      suggestion: {
        char: '.',
        startOfLine: false,

        items: ({ query }) =>
          MACROS.filter((macro) => macro.id.toLowerCase().startsWith(query.toLowerCase())),

        command: ({ editor, range, props }) => {
          editor
            .chain()
            .focus()
            .deleteRange(range)
            .insertContent({ type: 'text', text: props.value() })
            .run();
        },

        render: () => {
          let component;
          let popup;

          return {
            onStart: (props) => {
              component = new ReactRenderer(MacroList, {
                props,
                editor: props.editor,
              });

              if (!props.clientRect) return;

              popup = tippy('body', {
                getReferenceClientRect: props.clientRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              });
            },

            onUpdate(props) {
              component.updateProps(props);

              if (!props.clientRect) return;

              popup[0].setProps({
                getReferenceClientRect: props.clientRect,
              });
            },

            onKeyDown(props) {
              if (props.event.key === 'Escape') {
                popup[0].hide();
                return true;
              }

              return component.ref?.onKeyDown(props) ?? false;
            },

            onExit() {
              popup[0].destroy();
              component.destroy();
            },
          };
        },
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});

export default function RichText() {
  // 3. Register the extension in the useEditor hook
  const editor = useEditor({
    extensions: [
      StarterKit,
      MacroExtension, // <-- Add your macro engine here
    ],
    content: '<p>Try typing <strong>.date</strong>, <strong>.user</strong> or <strong>.company</strong>...</p>',
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
