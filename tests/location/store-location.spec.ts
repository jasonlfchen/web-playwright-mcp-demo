import { test, expect } from '../../src/fixtures/base';
import { HomePage } from '../../src/pages/HomePage';
import { LocationPage } from '../../src/pages/LocationPage';
import storeLocations from '../data/store-locations.json';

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
      await location.searchLocation(storeLocations.colorado.zipcode);
      await expect(location.searchSuggestion(storeLocations.colorado.zipcode)).toBeVisible();
      await location.selectSearchSuggestion(storeLocations.colorado.zipcode);

      // Store cards load asynchronously after selecting the ZIP suggestion.
      await expect(location.storeCard(storeLocations.colorado.store)).toBeVisible({
        timeout: 30000,
      });
      await expect(location.storeAddressHeading(storeLocations.colorado.store)).toBeVisible();
      await location.selectStore(storeLocations.colorado.store);
    });

    await home.dismissCookieConsent();
    await expect(home.activePickupButton).toContainText(
      new RegExp(storeLocations.colorado.store, 'i'),
    );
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
      await location.searchLocation(storeLocations.california.zipcode);
      await expect(location.searchSuggestion(storeLocations.california.zipcode)).toBeVisible();
      await location.selectSearchSuggestion(storeLocations.california.zipcode);

      // Store cards load asynchronously after selecting the ZIP suggestion.
      await expect(location.storeCard(storeLocations.california.store)).toBeVisible({
        timeout: 30000,
      });
      await expect(location.storeAddressHeading(storeLocations.california.store)).toBeVisible();
      await location.selectStore(storeLocations.california.store);
    });

    await home.dismissCookieConsent();
    await expect(home.activePickupButton).toContainText(
      new RegExp(storeLocations.california.store, 'i'),
    );
  });
});
