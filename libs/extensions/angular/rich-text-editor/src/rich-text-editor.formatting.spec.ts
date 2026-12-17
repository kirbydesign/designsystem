import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { formattingRules, smileyFormatting } from './rich-text-editor.formatting';

describe('Rich text smiley formatting', () => {
  let editor: Editor;

  beforeAll(() => {
    // jsdom lacks the clipboard APIs Tiptap uses to simulate paste events.
    globalThis.DataTransfer ??= class {
      setData = jest.fn();
    } as unknown as typeof DataTransfer;
    globalThis.ClipboardEvent ??= class extends Event {
      readonly clipboardData = new DataTransfer();
    } as unknown as typeof ClipboardEvent;
  });

  beforeEach(() => {
    editor = new Editor({
      extensions: [StarterKit, smileyFormatting],
      enableInputRules: formattingRules(['smileys']),
      enablePasteRules: formattingRules(['smileys']),
    });
  });

  afterEach(() => editor.destroy());

  function type(text: string): string {
    editor.commands.setContent('<p></p>');
    const { view } = editor;
    for (const char of text) {
      const { from, to } = view.state.selection;
      const insert = () => view.state.tr.insertText(char, from, to);
      const handled = view.someProp('handleTextInput', (handle) =>
        handle(view, from, to, char, insert)
      );
      if (!handled) view.dispatch(insert());
    }
    return editor.getText();
  }

  function paste(text: string): string {
    editor.commands.setContent('<p></p>');
    editor.commands.insertContent(text, { applyPasteRules: true });
    return editor.getText();
  }

  it.each([
    { text: ':) ', expected: '😊 ' },
    { text: 'Hi :-) there', expected: 'Hi 😊 there' },
    { text: 'Love you <3!', expected: 'Love you ❤️!' },
    { text: 'Hi :p ', expected: 'Hi 😛 ' },
    { text: 'Hi :-p.', expected: 'Hi 😛.' },
    { text: 'Hi :d,', expected: 'Hi 😃,' },
    { text: 'Hi :-o?', expected: 'Hi 😮?' },
  ])('replaces a standalone smiley when typing "$text"', ({ text, expected }) => {
    expect(type(text)).toBe(expected);
  });

  it.each([
    'Status:D ',
    'Mode:P ',
    'mode:p ',
    'status:d ',
    'x<3 ',
    'Hi :)',
    'Hi :drink',
    'Hi :pris',
    'Hi :ok',
  ])('keeps smiley-like text when typing "%s"', (text) => {
    expect(type(text)).toBe(text);
  });

  it.each([
    { text: 'Great :) see you ;-)', expected: 'Great 😊 see you 😉' },
    { text: ':) :D', expected: '😊 😃' },
    { text: 'Nice :).', expected: 'Nice 😊.' },
    { text: 'Ha :p! :d :o', expected: 'Ha 😛! 😃 😮' },
  ])('replaces standalone smileys in pasted "$text"', ({ text, expected }) => {
    expect(paste(text)).toBe(expected);
  });

  it.each([
    'Mode:Production',
    'NOTE:OK',
    'x<3',
    'ID:Doc',
    'path a:/b',
    ':)x',
    'Note:private',
    'note:ok',
  ])('keeps smiley-like text inside words in pasted "%s"', (text) => {
    expect(paste(text)).toBe(text);
  });
});
