import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const extraOptions = [
  'Honey Garlic Sriracha Dip Cup',
  'Buttermilk Ranch Dip Cup',
  'Honey Mustard Dip Cup',
  'BBQ Sauce Dip Cup',
  "Frank's Red Hot® Dip Cup",
  'Creamy Avocado Lime Dip Cup',
  'Good Good Sauce Dip Cup',
  'Bacony Buttermilk Ranch Dip Cup',
  'Marinara Dip Cup',
  'Taco Sauce Packet',
  'Ketchup Packet',
  'Mustard Packet',
  'Real Mayo Packet',
  'Soy Sauce Packet',
  'Strawberry Jelly Packet',
  'Grape Jelly Packet',
  'Secret Sauce Packet',
  'Fork',
  'Knife',
  'Straw',
  'Stirrer',
];

export class MenuPage extends BasePage {
  readonly whatsNewCategory: Locator;
  readonly allDayBreakfastCategory: Locator;
  readonly addToOrderButton: Locator;
  readonly cartDialog: Locator;
  readonly cartCountButton: Locator;
  readonly addSaucesAndUtensilsButton: Locator;
  readonly doneButton: Locator;
  readonly cartSummaryHeading: Locator;
  readonly emptyBagHeading: Locator;
  readonly checkOutButton: Locator;
  readonly restrictionMessage: Locator;
  readonly quantityIncreaseButton: Locator;
  readonly unnamedExtraButtons: Locator;
  private availableExtraOptions: string[] = [];

  constructor(page: Page) {
    super(page);
    this.whatsNewCategory = page.getByRole('link', { name: /What's New/ });
    this.allDayBreakfastCategory = page.getByRole('link', { name: /All Day Breakfast/ });
    this.addToOrderButton = page.getByRole('button', { name: /Add To Order/ });
    this.cartDialog = page.getByRole('dialog', { name: 'cart' });
    this.cartCountButton = page.getByRole('banner').getByRole('button', { name: /close|open/i });
    this.addSaucesAndUtensilsButton = this.cartDialog.getByRole('button', {
      name: /Add Sauces & Utensils/,
    });
    this.doneButton = this.cartDialog.getByRole('button', { name: 'Done' });
    this.cartSummaryHeading = this.cartDialog.getByRole('heading', { name: 'Summary' });
    this.emptyBagHeading = this.cartDialog.getByRole('heading', {
      name: /You don.t have jack in here!/i,
    });
    this.checkOutButton = this.cartDialog.getByRole('button', { name: 'Check Out' });
    this.unnamedExtraButtons = this.cartDialog.getByRole('button', { name: '', exact: true });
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

  async openAllDayBreakfast(): Promise<void> {
    await this.allDayBreakfastCategory.click();
  }

  async openProduct(name: string): Promise<void> {
    await this.productLink(name).click();
  }

  async addToCart(): Promise<void> {
    await this.addToOrderButton.click();
  }

  async openCart(): Promise<void> {
    await this.cartCountButton.click();
  }

  async openSaucesAndUtensils(requiredExtras: string[]): Promise<void> {
    await this.addSaucesAndUtensilsButton.click();

    await this.cartDialog
      .getByRole('heading', { name: 'Sauces and Utensils', exact: true })
      .waitFor({ state: 'visible' });
    await this.doneButton.waitFor({ state: 'visible' });
    for (const extra of requiredExtras) {
      await this.cartDialog.getByRole('heading', { name: extra, exact: true }).waitFor({
        state: 'visible',
      });
    }

    const cartText = await this.cartDialog.innerText();
    this.availableExtraOptions = extraOptions.filter((option) => cartText.includes(option));
    const unavailableExtras = requiredExtras.filter(
      (extra) => !this.availableExtraOptions.includes(extra),
    );
    if (unavailableExtras.length > 0) {
      throw new Error(
        `Expected sauces and utensils were not listed: ${unavailableExtras.join(', ')}.`,
      );
    }

    const buttonCount = await this.unnamedExtraButtons.count();
    const expectedButtonCount = 3 + this.availableExtraOptions.length * 2;
    if (buttonCount !== expectedButtonCount) {
      throw new Error(
        `Expected ${expectedButtonCount} unnamed extra controls, but found ${buttonCount}.`,
      );
    }
  }

  async addExtra(extra: string): Promise<void> {
    const optionIndex = this.availableExtraOptions.indexOf(extra);
    if (optionIndex === -1) {
      throw new Error(`Unsupported sauce or utensil "${extra}".`);
    }

    const buttonCount = await this.unnamedExtraButtons.count();
    const baseButtonCount = buttonCount - this.availableExtraOptions.length * 2;
    if (baseButtonCount < 3) {
      throw new Error(`Unexpected number of unnamed extra controls: ${buttonCount}.`);
    }

    // The site exposes quantity steppers without accessible names, ordered by section.
    const incrementButtonIndex = baseButtonCount + optionIndex * 2 + 1;
    await this.unnamedExtraButtons.nth(incrementButtonIndex).click();
  }

  cartItemHeading(name: string): Locator {
    return this.cartDialog.getByRole('heading', {
      name: new RegExp(`${escapeRegExp(name)}(?: Combo)?`, 'i'),
    });
  }

  cartExtraHeading(name: string): Locator {
    return this.cartDialog.getByRole('heading', { name, exact: true });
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
