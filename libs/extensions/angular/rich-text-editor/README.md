# Rich text editor

A Tiptap-based rich text editor with Kirby controls and HTML input/output. Supports headings, bold, italic, underline, and ordered and unordered lists.

## Usage

Import the component into your Angular component or module:

```ts
import { CardComponent } from '@kirbydesign/designsystem/card';
import {
  RichTextEditorComponent,
  RichTextEditorConfig,
  richTextToolbar,
} from '@kirbydesign/extensions-angular/rich-text-editor';
```

Define the controls and their labels on your component:

```ts
readonly config: RichTextEditorConfig = {
  toolbarItems: [
    richTextToolbar.bold('Bold'),
    richTextToolbar.bulletList('Unordered list'),
  ],
};
```

Bind HTML content using `value` and `valueChange`:

```html
<kirby-card>
  <kirby-x-rich-text-editor
    [(value)]="message"
    [config]="config"
    [labels]="{ editor: 'Message' }"
  />
</kirby-card>
```

Omit `config.toolbarItems` for no controls. Only selected controls need labels; Kirby supplies their icons and shortcuts. Configuration is initialization-only; recreate the editor to apply changes.

Use `inputFormatting: ['markdown', 'smileys']` and `pasteFormatting: ['markdown', 'smileys']` to independently enable automatic transformations while typing and pasting. Omit either array or use `[]` to disable those rules without affecting toolbar controls. Kirby defines the smiley mappings; smileys only convert when they stand alone, so text like `Mode:Production` is left unchanged. Markdown uses Tiptap's supported shortcuts, not a full Markdown parser; paste rules do not control formatting preserved from copied HTML.

Place the editor in a `kirby-card` for background, rounded corners and elevation. Use the card's `variant` to choose a surface. Without a card, the editor is transparent and inherits the surrounding surface.

### Send button

To add a Send button, place it in a `kirby-card-footer` after the editor. Import `ButtonComponent` and `CardFooterComponent` in your component:

```ts
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { CardFooterComponent } from '@kirbydesign/designsystem/card';
```

```html
<kirby-card>
  <kirby-x-rich-text-editor [(value)]="message" [config]="config" />
  <kirby-card-footer>
    <button kirby-button (click)="send()">Send</button>
  </kirby-card-footer>
</kirby-card>
```

### Attach button

To add an attach button, place it in a `kirby-card-footer` after the editor. Import `ButtonComponent`, `CardFooterComponent` and `IconComponent` in your component:

```ts
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { CardFooterComponent } from '@kirbydesign/designsystem/card';
import { IconComponent } from '@kirbydesign/designsystem/icon';
```

```html
<kirby-card>
  <kirby-x-rich-text-editor [(value)]="message" [config]="config" />
  <kirby-card-footer>
    <button
      kirby-button
      size="sm"
      [noDecoration]="true"
      aria-label="Attach file"
      title="Attach file"
      (click)="openFilePicker()"
    >
      <kirby-icon name="attach" size="sm" />
    </button>
  </kirby-card-footer>
</kirby-card>
```

For installation and setup, see [Using Kirby Extensions](../README.md#using-kirby-extensions).

## Documentation

Open **Components / Rich Text Editor / Docs** in the Extensions Storybook for the full API and examples.
