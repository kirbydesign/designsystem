import { Extension, textInputRule, textPasteRule } from '@tiptap/core';
import { RichTextEditorFormatting } from './rich-text-editor.types';

const smileys = {
  ':-)': '😊',
  ':)': '😊',
  ':-(': '😞',
  ':(': '😞',
  ':-D': '😃',
  ':D': '😃',
  ';-)': '😉',
  ';)': '😉',
  ':-P': '😛',
  ':P': '😛',
  ':-O': '😮',
  ':O': '😮',
  '<3': '❤️',
  ':-/': '😕',
  '>:|': '😠',
};

const smileyPatterns = Object.entries(smileys).map(([shortcut, replace]) => ({
  pattern: shortcut.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  replace,
}));

const smileyStart = '(?:^|\\s)';
const smileyBoundary = '[\\s.,!?]';
const smileyEnd = `(?=${smileyBoundary}|$)`;

export const smileyFormatting = Extension.create({
  name: 'smileys',
  addInputRules() {
    // Wait for a following space or punctuation, so typing e.g. ":drink" is left unchanged.
    return smileyPatterns.map(({ pattern, replace }) =>
      textInputRule({
        find: new RegExp(`${smileyStart}(${pattern})${smileyBoundary}$`, 'i'),
        replace,
      })
    );
  },
  addPasteRules() {
    return smileyPatterns.map(({ pattern, replace }) =>
      textPasteRule({ find: new RegExp(`${smileyStart}(${pattern})${smileyEnd}`, 'gi'), replace })
    );
  },
});

export function formattingRules(formatting: readonly RichTextEditorFormatting[] = []): string[] {
  if (!Array.isArray(formatting)) {
    throw new TypeError('Rich text editor formatting must be an array');
  }
  return formatting.flatMap((format) => {
    switch (format) {
      case 'markdown':
        return ['bold', 'italic', 'heading', 'bulletList', 'orderedList'];
      case 'smileys':
        return ['smileys'];
      default:
        throw new TypeError(`Unsupported rich text editor formatting: ${format}`);
    }
  });
}
