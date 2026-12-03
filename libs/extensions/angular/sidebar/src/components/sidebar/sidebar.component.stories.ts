import { Component, input, model } from '@angular/core';
import { Meta, StoryObj } from '@storybook/angular';
import {
  type SidebarCollapsible,
  SidebarComponent,
  SidebarContainerComponent,
  SidebarContentComponent,
  SidebarTriggerDirective,
} from '@kirbydesign/extensions-angular/sidebar';
import { ButtonComponent } from '@kirbydesign/designsystem/button';

@Component({
  selector: 'demo-sidebar',
  imports: [
    SidebarComponent,
    SidebarContainerComponent,
    SidebarContentComponent,
    SidebarTriggerDirective,
    ButtonComponent,
  ],
  template: `
    <kirby-x-sidebar-container>
      <kirby-x-sidebar aria-label="Sidebar" [collapsible]="collapsible()" [(open)]="open">
        <kirby-x-sidebar-content>
          <p>Sidebar content</p>
        </kirby-x-sidebar-content>
      </kirby-x-sidebar>

      <main style="padding: var(--kirby-spacing-m)">
        <button kirby-button kirbyXSidebarTrigger>Toggle Collapsed</button>
      </main>
    </kirby-x-sidebar-container>
  `,
})
class DemoSidebarComponent {
  readonly collapsible = input<SidebarCollapsible>('none');
  readonly open = model(true);
}

const meta: Meta<DemoSidebarComponent> = {
  title: 'Components/Sidebar (new)',
  component: DemoSidebarComponent,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    collapsible: { control: 'inline-radio', options: ['none', 'icon', 'offcanvas'] },
  },
};
export default meta;

type Story = StoryObj<DemoSidebarComponent>;

export const Icon: Story = { args: { collapsible: 'icon' } };
