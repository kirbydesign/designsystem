import { ChangeDetectorRef } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  createComponentFactory,
  createHostFactory,
  Spectator,
  SpectatorHost,
} from '@ngneat/spectator';

import { TestHelper } from '@kirbydesign/designsystem/testing';
import { DesignTokenHelper } from '@kirbydesign/designsystem/helpers';

import { PageProgressComponent, PageTitleComponent } from '@kirbydesign/designsystem/page';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { AlertHelper } from '../modal/services/alert.helper';
import { CanDismissHelper } from '../modal/services/can-dismiss.helper';
import { ModalComponent } from '../modal/modal-component/modal.component';
import { ModalFooterComponent } from '../modal/footer/modal-footer.component';
import { ModalNavigationService } from '../modal-navigation.service';
import { ModalWrapperComponent } from './modal-wrapper.component';

import {
  DynamicFooterEmbeddedComponent,
  DynamicPageProgressEmbeddedComponent,
  ModalWrapperTestBuilder,
  StaticFooterEmbeddedComponent,
  StaticPageProgressEmbeddedComponent,
  TitleEmbeddedComponent,
} from './modal-wrapper.testbuilder';

describe('ModalWrapperComponent + ModalFooterComponent', () => {
  const createComponent = createComponentFactory({
    component: ModalWrapperComponent,
    imports: [ModalFooterComponent, IconComponent],
    entryComponents: [StaticFooterEmbeddedComponent, DynamicFooterEmbeddedComponent],
    mocks: [CanDismissHelper],
    providers: [provideRouter([])],
  });

  let modalWrapperTestBuilder: ModalWrapperTestBuilder;
  let spectator: Spectator<ModalWrapperComponent>;

  beforeEach(() => {
    modalWrapperTestBuilder = new ModalWrapperTestBuilder(createComponent);
  });

  describe('when footer is static and embedded in component', () => {
    beforeEach(() => {
      spectator = modalWrapperTestBuilder.withStaticFooter().build();
      spectator.detectChanges();
      spectator.component['initialViewportHeight'] = window.innerHeight;
    });

    afterEach(() => {
      // Ensure any observers are destroyed:
      spectator.fixture.destroy();
    });

    it('should move embedded footer to wrapper component', () => {
      const ionContentElement = spectator.query('ion-content');
      const embeddedComponentElement = ionContentElement.firstElementChild;
      const embeddedFooter = embeddedComponentElement.querySelector('kirby-modal-footer');
      expect(embeddedFooter).toBeNull();
      const footerAsWrapperChild = spectator.element.querySelector(':scope > kirby-modal-footer');
      expect(footerAsWrapperChild).not.toBeNull();
    });

    describe('when the keyboard is shown', () => {
      const keyboardHeight = 400;
      const contentOverlapProperty = '--kirby-keyboard-content-overlap';

      it("should set the embedded footer's '--keyboard-offset'", () => {
        const kirbyModalFooter = spectator.element.querySelector<HTMLElement>(
          ':scope > kirby-modal-footer'
        );
        spectator.component._onKeyboardShow(keyboardHeight);
        expect(kirbyModalFooter.style.getPropertyValue('--keyboard-offset')).toBeDefined();
      });

      it('should set the offset to 0 when the footer does not overlap the keyboard', () => {
        const kirbyModalFooter = spectator.element.querySelector(':scope > kirby-modal-footer');
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = `${keyboardHeight + 200}px`;
        spectator.component._onKeyboardShow(keyboardHeight);
        const keyboardOverlap = 0;
        expect(kirbyModalFooter).toHaveComputedStyle({
          '--keyboard-offset': `${keyboardOverlap}px`,
        });
      });

      it('should set the offset to the overlap when the footer partially overlaps the keyboard', () => {
        const kirbyModalFooter = spectator.element.querySelector(':scope > kirby-modal-footer');
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = `${keyboardHeight - 200}px`;
        spectator.component._onKeyboardShow(keyboardHeight);
        const keyboardOverlap = 200;
        expect(kirbyModalFooter).toHaveComputedStyle({
          '--keyboard-offset': `${keyboardOverlap}px`,
        });
      });

      it('should set the offset to the keyboard height when the footer is fully overlapped', () => {
        const kirbyModalFooter = spectator.element.querySelector(':scope > kirby-modal-footer');
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = '0px';
        spectator.component._onKeyboardShow(keyboardHeight);
        const keyboardOverlap = keyboardHeight;
        expect(kirbyModalFooter).toHaveComputedStyle({
          '--keyboard-offset': `${keyboardOverlap}px`,
        });
      });

      it("should reserve scroll room equal to the keyboard's overlap with the content", () => {
        const ionContentElement = spectator.query<HTMLElement>('ion-content');
        ionContentElement.style.position = 'fixed';
        ionContentElement.style.bottom = `${keyboardHeight - 200}px`;
        spectator.component._onKeyboardShow(keyboardHeight);
        const contentOverlap = 200;
        expect(spectator.element.style.getPropertyValue(contentOverlapProperty)).toBe(
          `${contentOverlap}px`
        );
      });

      it('should reserve scroll room based on the wrapper when the footer snaps to the keyboard', () => {
        const footer = spectator.query(ModalFooterComponent);
        footer.snapToKeyboard = true;
        spectator.detectChanges();

        const ionContentElement = spectator.query<HTMLElement>('ion-content');
        ionContentElement.style.position = 'fixed';
        ionContentElement.style.bottom = `${keyboardHeight + 100}px`;
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = `${keyboardHeight - 200}px`;

        spectator.component._onKeyboardShow(keyboardHeight);

        expect(spectator.element.style.getPropertyValue(contentOverlapProperty)).toBe('200px');
      });

      it("should preserve scroll room when Ionic sets '--keyboard-offset'", async () => {
        const ionContentElement = spectator.query<HTMLElement>('ion-content');
        await TestHelper.whenReady(ionContentElement);
        ionContentElement.style.position = 'fixed';
        ionContentElement.style.bottom = `${keyboardHeight - 200}px`;
        ionContentElement.style.setProperty('--keyboard-offset', '300px');

        spectator.component._onKeyboardShow(keyboardHeight);

        const innerScrollElement =
          ionContentElement.shadowRoot?.querySelector<HTMLElement>('.inner-scroll');
        const expectedPaddingBottom = `${Number.parseFloat(DesignTokenHelper.size('m')) + 200}px`;

        expect(innerScrollElement).not.toBeNull();
        expect(getComputedStyle(innerScrollElement).paddingBottom).toBe(expectedPaddingBottom);
      });
    });

    describe('when the keyboard is hidden', () => {
      const keyboardHeight = 400;
      const contentOverlapProperty = '--kirby-keyboard-content-overlap';

      it('should reset the reserved scroll room to 0px', () => {
        spectator.component._onKeyboardShow(keyboardHeight);
        spectator.component._onKeyboardHide();
        expect(spectator.element.style.getPropertyValue(contentOverlapProperty)).toBe('0px');
      });
    });
  });

  describe('when footer is dynamic and embedded in component', () => {
    beforeEach(() => {
      spectator = modalWrapperTestBuilder.flavor('modal').withDynamicFooter().build();
      spectator.detectComponentChanges();
      spectator.component['initialViewportHeight'] = window.innerHeight;
    });

    afterEach(() => {
      // Ensure any observers are destroyed:
      spectator.fixture.destroy();
    });

    it('should move embedded footer to wrapper component when rendered', async () => {
      const footer = spectator.element.querySelector('kirby-modal-footer');
      expect(footer).toBeNull();

      const embeddedComponent = spectator.query(DynamicFooterEmbeddedComponent);
      embeddedComponent.showFooter.set(true);
      spectator.detectChanges();
      await TestHelper.waitForResizeObserver();

      const ionContentElement = spectator.query('ion-content');
      const embeddedComponentElement = ionContentElement.firstElementChild;
      const embeddedFooter = embeddedComponentElement.querySelector('kirby-modal-footer');
      expect(embeddedFooter).toBeNull();
      const footerAsWrapperChild = spectator.element.querySelector(':scope > kirby-modal-footer');
      expect(footerAsWrapperChild).not.toBeNull();
    });

    /* Move to modal footer integration tests */
    it('should remove embedded footer from wrapper component when not rendered', async () => {
      let footer = spectator.element.querySelector('kirby-modal-footer');
      expect(footer).toBeNull();

      const embeddedComponent = spectator.query(DynamicFooterEmbeddedComponent);
      embeddedComponent.showFooter.set(true);
      spectator.detectChanges();
      await TestHelper.waitForResizeObserver();

      const footerAsWrapperChild = spectator.element.querySelector(':scope > kirby-modal-footer');
      expect(footerAsWrapperChild).not.toBeNull();

      embeddedComponent.showFooter.set(false);
      spectator.detectChanges();
      footer = spectator.element.querySelector('kirby-modal-footer');
      expect(footer).toBeNull();
    });

    it("should reset '--footer-height' to 0px when the footer is removed", async () => {
      const embeddedComponent = spectator.query(DynamicFooterEmbeddedComponent);
      embeddedComponent.showFooter.set(true);
      spectator.detectChanges();
      await TestHelper.waitForResizeObserver();

      expect(spectator.element.style.getPropertyValue('--footer-height')).not.toBe('0px');

      embeddedComponent.showFooter.set(false);
      spectator.detectChanges();
      await TestHelper.waitForResizeObserver();

      expect(spectator.element.style.getPropertyValue('--footer-height')).toBe('0px');
    });

    it('should render changes to embedded footer inside wrapper component', async () => {
      const footer = spectator.element.querySelector('kirby-modal-footer');
      expect(footer).not.toHaveClass('enabled');
      const embeddedComponent = spectator.query(DynamicFooterEmbeddedComponent);
      embeddedComponent.showFooter.set(true);
      spectator.detectChanges();
      await TestHelper.waitForResizeObserver();

      const ionContentElement = spectator.query('ion-content');
      const embeddedComponentElement = ionContentElement.firstElementChild;
      const embeddedFooter = embeddedComponentElement.querySelector('kirby-modal-footer');
      expect(embeddedFooter).toBeNull();
      const footerAsWrapperChild = spectator.element.querySelector(':scope > kirby-modal-footer');
      expect(footerAsWrapperChild).not.toBeNull();

      embeddedComponent.isEnabled.set(true);
      spectator.detectChanges();
      expect(footerAsWrapperChild).toHaveClass('enabled');
    });

    describe('when the keyboard is shown', () => {
      const keyboardHeight = 400;

      beforeEach(async () => {
        const embeddedComponent = spectator.query(DynamicFooterEmbeddedComponent);
        embeddedComponent.showFooter.set(true);
        spectator.detectChanges();
        await TestHelper.waitForResizeObserver();
        TestHelper.scrollMainWindowToTop();
      });

      it("should set the embedded footer's '--keyboard-offset'", () => {
        const kirbyModalFooter = spectator.element.querySelector<HTMLElement>(
          ':scope > kirby-modal-footer'
        );
        spectator.component._onKeyboardShow(keyboardHeight);
        expect(kirbyModalFooter.style.getPropertyValue('--keyboard-offset')).toBeDefined();
      });

      it('should set the offset to 0 when the footer does not overlap the keyboard', () => {
        const kirbyModalFooter = spectator.element.querySelector(':scope > kirby-modal-footer');
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = `${keyboardHeight + 200}px`;
        spectator.component._onKeyboardShow(keyboardHeight);
        const keyboardOverlap = 0;
        expect(kirbyModalFooter).toHaveComputedStyle({
          '--keyboard-offset': `${keyboardOverlap}px`,
        });
      });

      it('should set the offset to the overlap when the footer partially overlaps the keyboard', () => {
        const kirbyModalFooter = spectator.element.querySelector(':scope > kirby-modal-footer');
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = `${keyboardHeight - 200}px`;
        spectator.component._onKeyboardShow(keyboardHeight);
        const keyboardOverlap = 200;
        expect(kirbyModalFooter).toHaveComputedStyle({
          '--keyboard-offset': `${keyboardOverlap}px`,
        });
      });

      it('should set the offset to the keyboard height when the footer is fully overlapped', () => {
        const kirbyModalFooter = spectator.element.querySelector(':scope > kirby-modal-footer');
        spectator.element.style.position = 'fixed';
        spectator.element.style.bottom = '0px';
        spectator.component._onKeyboardShow(keyboardHeight);
        const keyboardOverlap = keyboardHeight;
        expect(kirbyModalFooter).toHaveComputedStyle({
          '--keyboard-offset': `${keyboardOverlap}px`,
        });
      });
    });
  });
});

describe('ModalWrapperComponent + PageTitleComponent', () => {
  const createComponent = createComponentFactory({
    component: ModalWrapperComponent,
    imports: [PageTitleComponent],
    entryComponents: [TitleEmbeddedComponent],
    mocks: [CanDismissHelper],
    providers: [provideRouter([])],
  });

  let modalWrapperTestBuilder: ModalWrapperTestBuilder;
  let spectator: Spectator<ModalWrapperComponent>;

  const testTitle = 'This is a long test title';

  beforeEach(() => {
    modalWrapperTestBuilder = new ModalWrapperTestBuilder(createComponent)
      .flavor('modal')
      .title(testTitle)
      .component(TitleEmbeddedComponent);
  });

  afterEach(() => {
    spectator.fixture.destroy();
  });

  describe("when 'collapseTitle' is enabled", () => {
    let ionContentElement: HTMLIonContentElement;
    let ionTitleElement: HTMLIonTitleElement;

    beforeEach(() => {
      spectator = modalWrapperTestBuilder.collapsibleTitle(true).build();

      ionContentElement = spectator.query('ion-content');
      ionTitleElement = spectator.query('ion-title');
    });

    it('should place the title in both the content & the header', () => {
      const contentTitle = ionContentElement.querySelector('kirby-page-title').innerHTML;
      const headerTitle = ionTitleElement.querySelector('kirby-page-title').innerHTML;

      expect(contentTitle).toBe(testTitle);
      expect(headerTitle).toBe(testTitle);
    });
  });

  describe("when 'collapseTitle' is disabled", () => {
    let ionTitle: HTMLIonTitleElement;

    beforeEach(() => {
      spectator = modalWrapperTestBuilder.build();
      ionTitle = spectator.query('ion-header kirby-page-title');
    });

    it('should place the title in the header', () => {
      expect(ionTitle.innerHTML).toEqual(testTitle);
    });
  });
});

describe('ModalWrapperComponent + PageProgressComponent', () => {
  const createComponent = createComponentFactory({
    component: ModalWrapperComponent,
    imports: [PageProgressComponent],
    entryComponents: [StaticPageProgressEmbeddedComponent, DynamicPageProgressEmbeddedComponent],
    mocks: [CanDismissHelper],
    providers: [provideRouter([])],
  });

  let modalWrapperTestBuilder: ModalWrapperTestBuilder;
  let spectator: Spectator<ModalWrapperComponent>;

  beforeEach(() => {
    modalWrapperTestBuilder = new ModalWrapperTestBuilder(createComponent).flavor('modal');
  });

  afterEach(() => {
    // Ensure any observers are destroyed:
    spectator.fixture.destroy();
  });

  describe('when page progress is embedded in component and is', () => {
    describe('static', () => {
      beforeEach(() => {
        spectator = modalWrapperTestBuilder.withStaticPageProgress().build();
        spectator.detectComponentChanges();
      });

      it('should move embedded page progress to wrapper component', () => {
        const ionContentElement = spectator.query('ion-content');
        const ionToolbarElement = spectator.query('ion-toolbar');
        const embeddedComponentElement = ionContentElement.firstElementChild;
        const embeddedPageProgress = embeddedComponentElement.querySelector('kirby-page-progress');
        const pageProgressAsIonToolbarChild =
          ionToolbarElement.querySelector('kirby-page-progress');

        expect(embeddedPageProgress).toBeNull();
        expect(pageProgressAsIonToolbarChild).not.toBeNull();
      });
    });

    describe('dynamic', () => {
      beforeEach(() => {
        spectator = modalWrapperTestBuilder.withDynamicPageProgress().build();
        spectator.detectComponentChanges();
      });

      it('should move embedded page progress to wrapper component when rendered', async () => {
        const pageProgressContent = spectator.element.querySelector('kirby-page-progress');
        expect(pageProgressContent).toBeNull();

        const embeddedComponent = spectator.query(DynamicPageProgressEmbeddedComponent);
        embeddedComponent.showPageProgress.set(true);
        spectator.detectChanges();
        await TestHelper.waitForResizeObserver();

        const ionContentElement = spectator.query('ion-content');
        const ionToolbarElement = spectator.query('ion-toolbar');
        const embeddedComponentElement = ionContentElement.firstElementChild;
        const embeddedPageProgress = embeddedComponentElement.querySelector('kirby-page-progress');
        const pageProgressAsIonToolbarChild =
          ionToolbarElement.querySelector('kirby-page-progress');
        expect(embeddedPageProgress).toBeNull();
        expect(pageProgressAsIonToolbarChild).not.toBeNull();
      });

      it('should remove embedded page progress content from wrapper component when not rendered', async () => {
        const pageProgress = spectator.element.querySelector('kirby-page-progress');
        expect(pageProgress).toBeNull();

        const embeddedComponent = spectator.query(DynamicPageProgressEmbeddedComponent);
        embeddedComponent.showPageProgress.set(true);
        spectator.detectChanges();
        await TestHelper.waitForResizeObserver();

        const ionToolbarElement = spectator.query('ion-toolbar');
        let pageProgressAsIonToolbarChild = ionToolbarElement.querySelector('kirby-page-progress');
        expect(pageProgressAsIonToolbarChild).not.toBeNull();

        embeddedComponent.showPageProgress.set(false);
        spectator.detectChanges();

        pageProgressAsIonToolbarChild = ionToolbarElement.querySelector('kirby-page-progress');
        expect(pageProgressAsIonToolbarChild).toBeNull();
      });
    });
  });
});

describe('ModalWrapperComponent + ModalComponent', () => {
  let spectator: SpectatorHost<ModalComponent>;
  let ionModal: HTMLIonModalElement;
  const modalTitle = 'My Modal Title';

  const createHost = createHostFactory({
    component: ModalComponent,
    imports: [TestHelper.ionicModuleForTest, PageTitleComponent],
    providers: [CanDismissHelper, AlertHelper],
    mocks: [ModalNavigationService],
  });

  describe('with no aria label attribute', () => {
    beforeEach(() => {
      TestHelper.disableAnimationsInTest();
      spectator = createHost(
        `
      <kirby-modal [isOpen]="isOpen">
        <ng-template>
          <kirby-page-title>{{modalTitle}}</kirby-page-title>
        </ng-template>
      </kirby-modal>
    `,
        {
          hostProps: {
            modalTitle,
          },
        }
      );
      spectator.setHostInput('isOpen', true);
      ionModal = spectator.queryHost('ion-modal');
    });

    afterEach(() => {
      spectator.setHostInput('isOpen', false);
    });

    it('should set modal title text content as modal label', async () => {
      await TestHelper.whenReady(ionModal);
      const dialogElement = ionModal.shadowRoot.querySelector('[role="dialog"]');
      await TestHelper.whenTrue(() => dialogElement.hasAttribute('aria-label'));

      expect(dialogElement).toHaveAttribute('aria-label', modalTitle);
    });

    it('should update modal label when kirby-page-title content changes', async () => {
      await TestHelper.whenReady(ionModal);
      const dialogElement = ionModal.shadowRoot.querySelector('[role="dialog"]');
      await TestHelper.whenTrue(() => dialogElement.hasAttribute('aria-label'));
      expect(dialogElement).toHaveAttribute('aria-label', modalTitle);

      const newTitle = 'Updated Modal Title';
      const pageTitleComponent = spectator.query(PageTitleComponent);
      pageTitleComponent['elementRef'].nativeElement.textContent = newTitle;
      await TestHelper.whenTrue(() => dialogElement.getAttribute('aria-label') !== modalTitle);

      expect(dialogElement).toHaveAttribute('aria-label', newTitle);
    });
  });

  describe('with aria label attribute', () => {
    const ariaLabel: string = 'Custom Modal Label';

    beforeEach(() => {
      TestHelper.disableAnimationsInTest();
      spectator = createHost(
        `<kirby-modal [attr.aria-label]="ariaLabel" [isOpen]="isOpen">
          <ng-template>Modal Content</ng-template>
        </kirby-modal>`,
        {
          hostProps: {
            ariaLabel,
          },
        }
      );
      spectator.setHostInput('isOpen', true);
      ionModal = spectator.queryHost('ion-modal');
    });

    afterEach(() => {
      spectator.setHostInput('isOpen', false);
    });

    it('should inherit custom aria-label in dialog', async () => {
      await TestHelper.whenReady(ionModal);
      const dialogElement = ionModal.shadowRoot.querySelector('[role="dialog"]');
      await TestHelper.whenTrue(() => dialogElement.hasAttribute('aria-label'));

      expect(dialogElement).toHaveAttribute('aria-label', ariaLabel);
    });
  });
});
