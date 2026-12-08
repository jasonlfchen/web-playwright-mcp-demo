import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly startOrderButton: Locator;
  readonly rejectCookiesButton: Locator;
  readonly activePickupButton: Locator;

  constructor(page: Page) {
    super(page);
    this.startOrderButton = page.getByRole('button', { name: 'Start Order' });
    this.rejectCookiesButton = page.getByRole('button', { name: 'Reject All' });
    this.activePickupButton = page.getByRole('banner').getByRole('button', { name: /^Pickup/ });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async dismissCookieConsent(): Promise<void> {
    if (await this.rejectCookiesButton.isVisible()) {
      await this.rejectCookiesButton.click();
    }
  }

  async startOrder(): Promise<void> {
    await this.startOrderButton.click();
  }
}
