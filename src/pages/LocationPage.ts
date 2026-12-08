import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class LocationPage extends BasePage {
  readonly searchInput: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByRole('textbox', { name: 'Search for a zip, city, or state' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/location');
  }

  searchSuggestion(query: string): Locator {
    return this.page.getByRole('button', {
      name: new RegExp(escapeRegExp(query), 'i'),
    });
  }

  storeCard(address: string): Locator {
    return this.page.getByRole('menuitemradio', {
      name: new RegExp(escapeRegExp(address), 'i'),
    });
  }

  storeAddressHeading(address: string): Locator {
    return this.storeCard(address).getByRole('heading', { name: address, exact: true });
  }

  orderHereButton(address: string): Locator {
    return this.storeCard(address).getByRole('button', { name: 'Order Here' });
  }

  async searchLocation(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async selectSearchSuggestion(query: string): Promise<void> {
    await this.searchSuggestion(query).click();
  }

  async selectStore(address: string): Promise<void> {
    await this.orderHereButton(address).click();
  }

  async selectPickupStore(zipcode: string, address: string): Promise<void> {
    await this.searchLocation(zipcode);
    await this.selectSearchSuggestion(zipcode);
    await this.storeAddressHeading(address).waitFor({ state: 'visible' });
    await this.selectStore(address);
  }
}
