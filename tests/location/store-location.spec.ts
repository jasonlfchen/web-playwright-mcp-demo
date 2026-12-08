import { test, expect } from '../../src/fixtures/base';
import { HomePage } from '../../src/pages/HomePage';
import { LocationPage } from '../../src/pages/LocationPage';
import order from '../data/order.json';

test.describe('Pickup store locations', () => {
  test('selects the Colorado pickup store @regression', async ({ page }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);

    await test.step('Open pickup location search', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
    });

    await test.step('Choose Denver and select the Aurora store', async () => {
      await location.searchLocation(order.colorado.zipcode);
      await expect(location.searchSuggestion(order.colorado.zipcode)).toBeVisible();
      await location.selectSearchSuggestion(order.colorado.zipcode);

      // Store cards load asynchronously after selecting the ZIP suggestion.
      await expect(location.storeCard(order.colorado.store)).toBeVisible({ timeout: 30000 });
      await expect(location.storeAddressHeading(order.colorado.store)).toBeVisible();
      await location.selectStore(order.colorado.store);
    });

    await home.dismissCookieConsent();
    await expect(home.activePickupButton).toContainText(new RegExp(order.colorado.store, 'i'));
  });

  test('selects the California pickup store @regression', async ({ page }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);

    await test.step('Open pickup location search', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
    });

    await test.step('Choose South Pasadena and select the San Gabriel store', async () => {
      await location.searchLocation(order.california.zipcode);
      await expect(location.searchSuggestion(order.california.zipcode)).toBeVisible();
      await location.selectSearchSuggestion(order.california.zipcode);

      // Store cards load asynchronously after selecting the ZIP suggestion.
      await expect(location.storeCard(order.california.store)).toBeVisible({ timeout: 30000 });
      await expect(location.storeAddressHeading(order.california.store)).toBeVisible();
      await location.selectStore(order.california.store);
    });

    await home.dismissCookieConsent();
    await expect(home.activePickupButton).toContainText(new RegExp(order.california.store, 'i'));
  });
});
