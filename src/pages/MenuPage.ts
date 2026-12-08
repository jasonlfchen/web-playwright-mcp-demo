import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class MenuPage extends BasePage {
  readonly whatsNewCategory: Locator;
  readonly addToOrderButton: Locator;
  readonly cartDialog: Locator;
  readonly cartCountButton: Locator;
  readonly cartSummaryHeading: Locator;
  readonly emptyBagHeading: Locator;
  readonly checkOutButton: Locator;
  readonly restrictionMessage: Locator;
  readonly quantityIncreaseButton: Locator;

  constructor(page: Page) {
    super(page);
    this.whatsNewCategory = page.getByRole('link', { name: /What's New/ });
    this.addToOrderButton = page.getByRole('button', { name: /Add To Order/ });
    this.cartDialog = page.getByRole('dialog', { name: 'cart' });
    this.cartCountButton = page.getByRole('banner').getByRole('button', { name: /close|open/i });
    this.cartSummaryHeading = this.cartDialog.getByRole('heading', { name: 'Summary' });
    this.emptyBagHeading = this.cartDialog.getByRole('heading', {
      name: /You don.t have jack in here!/i,
    });
    this.checkOutButton = this.cartDialog.getByRole('button', { name: 'Check Out' });
    this.restrictionMessage = page.getByText(
      'You cannot add more than $100 worth of items to your cart.',
      { exact: true },
    );
    // The quantity stepper controls are unnamed; its increment button is the last one.
    this.quantityIncreaseButton = page
      .getByRole('main')
      .getByRole('button', { name: '', exact: true })
      .last();
  }

  async goto(): Promise<void> {
    await this.page.goto('/menu/categories');
  }

  productLink(name: string): Locator {
    return this.page.getByRole('link', { name: new RegExp(escapeRegExp(name), 'i') });
  }

  productHeading(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true });
  }

  async openWhatsNew(): Promise<void> {
    await this.whatsNewCategory.click();
  }

  async openProduct(name: string): Promise<void> {
    await this.productLink(name).click();
  }

  async addToCart(): Promise<void> {
    await this.addToOrderButton.click();
  }

  async increaseQuantityUntilOver(limit: number): Promise<void> {
    let subtotal = await this.readItemSubtotal();

    for (let attempts = 0; subtotal <= limit && attempts < 100; attempts += 1) {
      await this.quantityIncreaseButton.click();
      subtotal = await this.readItemSubtotal();
    }

    if (subtotal <= limit) {
      throw new Error(`Unable to increase the item subtotal above $${limit}.`);
    }
  }

  private async readItemSubtotal(): Promise<number> {
    const text = await this.addToOrderButton.innerText();
    const amount = text.match(/\$([\d,]+(?:\.\d{2})?)/)?.[1];

    if (!amount) {
      throw new Error(`Unable to read the item subtotal from "${text}".`);
    }

    const subtotal = Number(amount.replace(/,/g, ''));
    if (!Number.isFinite(subtotal) || subtotal <= 0) {
      throw new Error(`Invalid item subtotal "${amount}".`);
    }

    return subtotal;
  }
}
