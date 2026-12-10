import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ANIMATION_MODULE_TYPE,
  Component,
  computed,
  contentChild,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
} from '@angular/core';
import { UniqueIdGenerator } from '@kirbydesign/designsystem/helpers';
import { SidebarMenuSubContentDirective } from '../../public-directives/sidebar-menu-sub-content';
import { SidebarComponent } from '../sidebar';
import { SidebarMenuItemComponent } from '../sidebar-menu-item';

// As the sidebar menu has always expanded and collapsed its submenus.
const ANIMATION: KeyframeAnimationOptions = { duration: 300, easing: 'ease' };

const DEPTH_PROPERTY = '--kirby-x-sidebar-menu-sub-depth';

/**
 * A submenu, which expands and collapses. Put it in a `kirby-x-sidebar-menu-item`, after the menu
 * button, with items of its own:
 *
 * ```html
 * <li kirby-x-sidebar-menu-item>
 *   <button kirby-x-sidebar-menu-button kirbyXSidebarMenuSubTrigger>
 *     <kirby-icon name="accounts"></kirby-icon>
 *     Accounts
 *   </button>
 *   <ul kirby-x-sidebar-menu-sub [(open)]="accountsOpen">
 *     <li kirby-x-sidebar-menu-item>…</li>
 *   </ul>
 * </li>
 * ```
 *
 * Toggle it with `kirbyXSidebarMenuSubTrigger`, which toggles the submenu in its item by default.
 * Two-way bind `[(open)]` to keep the state. Wrap the items in `<ng-template
 * kirbyXSidebarMenuSubContent>` to only render them once the submenu first expands, e.g. in large
 * menus.
 *
 * While collapsed, it's hidden and inert. It's collapsed in a `kirby-x-sidebar` collapsed to icons
 * as well, and expands again with the sidebar.
 *
 * It indents its items inside their buttons, so they're highlighted across the whole width, by
 * `--kirby-x-sidebar-menu-sub-indent` for each level it's nested. That defaults to the room for an
 * icon and the gap after it, so the items start where the text of the item above does. Its items are
 * a step smaller. Style the rest with plain CSS on the submenu, and set the custom properties of
 * `kirby-x-sidebar-menu-button` on it to style its items.
 *
 * It sets `--kirby-x-sidebar-menu-sub-depth` on itself to how deeply it's nested: 1 in a top-level
 * item, 2 in an item of a submenu, etc., e.g. to place guide lines.
 */
@Component({
  selector: 'ul[kirby-x-sidebar-menu-sub]',
  template: `
    <ng-content />
    @if (rendered()) {
      <ng-container [ngTemplateOutlet]="lazyContent()?.template ?? null" />
    }
  `,
  styleUrl: './sidebar-menu-sub.component.scss',
  imports: [NgTemplateOutlet],
  host: {
    '[attr.id]': 'id()',
    '[attr.hidden]': 'hidden() ? "" : null',
    '[attr.inert]': 'expanded() ? null : ""',
  },
})
export class SidebarMenuSubComponent {
  /** Whether the submenu is open. Can be two-way bound. */
  readonly open = model(false);

  /** The element's id, which triggers point `aria-controls` at. Generated unless set. */
  readonly id = input(UniqueIdGenerator.scopedTo('kirby-x-sidebar-menu-sub').next());

  /** Whether the submenu shows: when it's open, unless the sidebar is collapsed to icons. */
  readonly expanded = computed(() => this.open() && this.sidebar?.state() !== 'icon');

  private readonly sidebar = inject(SidebarComponent, { optional: true });
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly lazyContent = contentChild(SidebarMenuSubContentDirective, {
    descendants: false,
  });

  // Once rendered, the lazy content is kept.
  protected readonly rendered = linkedSignal<boolean, boolean>({
    source: this.expanded,
    computation: (expanded, previous) => expanded || !!previous?.value,
  });

  // Hidden once collapsed, after the animation.
  protected readonly hidden = linkedSignal<boolean, boolean>({
    source: this.expanded,
    computation: (expanded, previous) => !expanded && (previous?.value ?? true),
  });

  private readonly animate = this.injectCanAnimate();

  constructor() {
    // Counted in the page rather than through dependency injection, which follows where templates are
    // declared rather than rendered, so it's right in trees rendered by recursive templates as well.
    // Set directly, as it's read from the page after rendering anyway.
    afterNextRender({
      earlyRead: () => {
        let depth = 1;
        const parentOf = (element: Element) =>
          element.parentElement?.closest('[kirby-x-sidebar-menu-sub]');
        for (let parent = parentOf(this.element); parent; parent = parentOf(parent)) depth++;
        return depth;
      },
      write: (depth) => this.element.style.setProperty(DEPTH_PROPERTY, `${depth}`),
    });
    const item = inject(SidebarMenuItemComponent, { optional: true });
    if (item) inject(DestroyRef).onDestroy(item.register(this));

    // Animates the height from and to 0, as it can't be transitioned to and from auto in all browsers.
    let wasExpanded: boolean | undefined;
    let running: Animation | undefined;
    afterRenderEffect(() => {
      const expanded = this.expanded();
      const changed = wasExpanded !== undefined && wasExpanded !== expanded;
      wasExpanded = expanded;
      if (!changed) return;

      if (!this.animate()) {
        running?.cancel();
        if (!expanded) this.hidden.set(true);
        return;
      }

      // Continues from where an animation in the other direction got to. The height includes any
      // padding and borders, which are clipped along with the items.
      const current = this.element.getBoundingClientRect().height;
      running?.cancel();
      const from = running || !expanded ? current : 0;
      const to = expanded ? this.element.getBoundingClientRect().height : 0;

      const animation = this.element.animate(
        [
          { height: `${from}px`, overflow: 'hidden' },
          { height: `${to}px`, overflow: 'hidden' },
        ],
        ANIMATION
      );
      running = animation;
      animation.onfinish = () => {
        running = undefined;
        if (!expanded) this.hidden.set(true);
      };
    });
  }

  /** Opens the submenu if it's closed, and closes it if it's open. */
  toggle(): void {
    this.open.update((open) => !open);
  }

  private injectCanAnimate() {
    const noop = inject(ANIMATION_MODULE_TYPE, { optional: true }) === 'NoopAnimations';
    const window = inject(DOCUMENT).defaultView;
    return () =>
      !noop &&
      typeof this.element.animate === 'function' &&
      !window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }
}
