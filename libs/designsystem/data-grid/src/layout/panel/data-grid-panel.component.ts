import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostBinding,
  HostListener,
  inject,
  Input,
  Output,
} from '@angular/core';
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { TranslationService } from '@kirbydesign/designsystem/shared';

/**
 * A side panel that opens from the right inside `kirby-data-grid` and pushes the toolbar, table
 * and footer narrower. The app owns its content and its open state.
 */
@Component({
  selector: 'kirby-data-grid-panel',
  templateUrl: './data-grid-panel.component.html',
  styleUrls: ['./data-grid-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, IconComponent],
})
export class DataGridPanelComponent {
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  readonly translations = inject(TranslationService);

  private _open = false;
  private focusBeforeOpen: HTMLElement | null = null;

  /** The panel's accessible name, for example "Payment details". */
  @HostBinding('attr.aria-label')
  @Input({ required: true })
  label: string;

  @Input()
  set open(value: boolean) {
    this.setOpen(value);
  }
  get open(): boolean {
    return this._open;
  }

  @Output() openChange = new EventEmitter<boolean>();

  @Input() showCloseButton = false;

  /** Slides the panel in and out. Always off for users who prefer reduced motion. */
  @HostBinding('class.animated')
  @Input()
  animated = true;

  /**
   * Keeps the content in view while the page scrolls past a long grid.
   * Experimental, to compare with the default; may become the default or be removed.
   */
  @HostBinding('class.sticky')
  @Input()
  sticky = false;

  @HostBinding('attr.role') readonly role = 'region';

  // Focusable from code only, for focus().
  @HostBinding('attr.tabindex') readonly tabIndex = -1;

  @HostBinding('class.open')
  get isOpen(): boolean {
    return this._open;
  }

  // A closed panel keeps its content in the DOM, so it must be unreachable.
  @HostBinding('attr.inert')
  get inert(): '' | null {
    return this._open ? null : '';
  }

  public show(): void {
    this.change(true);
  }

  public hide(): void {
    this.change(false);
  }

  public toggle(): void {
    this.change(!this._open);
  }

  /** Moves focus into the panel. Opening doesn't, because the app knows whether it should. */
  public focus(): void {
    this.element.focus();
  }

  @HostListener('keydown.escape')
  onEscape(): void {
    this.hide();
  }

  private change(open: boolean): void {
    if (open === this._open) return;
    this.setOpen(open);
    this.openChange.emit(open);
  }

  private setOpen(open: boolean): void {
    if (open === this._open) return;
    if (open) {
      this.focusBeforeOpen = document.activeElement as HTMLElement | null;
    } else {
      this.restoreFocus();
    }
    this._open = open;
  }

  // Closing makes the panel inert, which would drop focus inside it to the page. Only focus
  // inside the panel is moved; the app's focus elsewhere is left alone.
  private restoreFocus(): void {
    if (!this.element.contains(document.activeElement)) return;
    const target = this.focusBeforeOpen?.isConnected
      ? this.focusBeforeOpen
      : this.element.closest('kirby-data-grid')?.querySelector('table');
    if (!target) return;
    if (!target.hasAttribute('tabindex') && target instanceof HTMLTableElement) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus();
  }
}
