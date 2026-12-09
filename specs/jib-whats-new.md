# Test Plan: JIB What's New

**Target:** https://www.jackinthebox.com/
**Seed:** tests/seed.spec.ts
**Date:** 2026-12-08

## Overview
Validate pickup-store availability for the Colorado and California locations in the order data, confirm the configured item appears in What's New, and verify that it can be added to the cart. The live application could not be explored because the browser tool reported that a test session must be set up first; UI labels and exact transitions should be confirmed when the session is available.

## Preconditions
- Start each scenario from the application root in a fresh browser session with no authenticated user and no pre-existing cart state.
- Use `tests/data/store-locations.json` for pickup location data and
  `tests/data/order.json` for item data:
  - Colorado: ZIP `80220`, store `15255 E 38TH AVE`.
  - California: ZIP `91030`, store `901 W LAS TUNAS DR`.
  - Exclusive item: `Doomsday Dipping Box`.
- Do not place an order or submit payment.

## Scenarios

### Scenario 1.1 — Colorado store is available for pickup
- **Priority:** P1
- **Tags:** @regression
- **Preconditions:** Fresh unauthenticated session at the application root; Colorado ZIP and store are available from the store locations data.
- **Steps:**
  1. Start an order — expected: the pickup location search is displayed.
  2. Search using ZIP `80220` and select the Denver result.
  3. Search for `15255 E 38TH AVE` and select the matching store using its `Order Here` action.
- **Assertions:**
  - The specified store appears in pickup results and can be selected.
  - The selected pickup location is shown as `15255 E 38TH AVE` after selection.
- **Edge cases considered:** No result for the supplied ZIP; same-city stores with similar addresses; store listed but marked unavailable or closed for pickup.

### Scenario 1.2 — California store is available for pickup
- **Priority:** P1
- **Tags:** @regression
- **Preconditions:** Fresh unauthenticated session at the application root; California ZIP and store are available from the store locations data.
- **Steps:**
  1. Start an order — expected: the pickup location search is displayed.
  2. Search using ZIP `91030` and select the South Pasadena result.
  3. Search for `901 W LAS TUNAS DR` and select the matching store using its `Order Here` action.
- **Assertions:**
  - The specified store appears in pickup results and can be selected.
  - The selected pickup location is shown as `901 W LAS TUNAS DR` after selection.
- **Edge cases considered:** No result for the supplied ZIP; nearby stores appearing ahead of the requested location; store listed but marked unavailable or closed for pickup.

### Scenario 2.1 — Doomsday Dipping Box appears in What's New
- **Priority:** P1
- **Tags:** @regression
- **Preconditions:** Fresh unauthenticated session at the application root; ordering is set to pickup at a location that can serve the item.
- **Steps:**
  1. Open the What's New menu/category — expected: its menu items are displayed.
  2. Find `Doomsday Dipping Box` — expected: the item is visible and selectable.
- **Assertions:**
  - The What's New menu contains an item named `Doomsday Dipping Box`.
  - Opening the item presents its item details rather than an unavailable-item message.
- **Edge cases considered:** Item absent from What's New; item visible but marked unavailable; item title differs slightly from the order data.

### Scenario 2.2 — Add Doomsday Dipping Box to the cart
- **Priority:** P1
- **Tags:** @smoke
- **Preconditions:** Fresh unauthenticated session, pickup location selected, and `Doomsday Dipping Box` available to order.
- **Steps:**
  1. Open `Doomsday Dipping Box` from the menu — expected: item details and any required options are displayed.
  2. Complete only required selections and choose the add-to-cart action — expected: the item is added without placing an order.
  3. Open or inspect the cart — expected: the cart shows the added item.
- **Assertions:**
  - The cart contains `Doomsday Dipping Box` with quantity 1.
  - The cart is not empty after the add action.
- **Edge cases considered:** Required options block adding until selected; item becomes unavailable between menu and add; cart count or contents fail to update.

### Scenario 2.3 — Prevent an order over $100 of Doomsday Dipping Box
- **Priority:** P1
- **Tags:** @regression
- **Preconditions:** Fresh unauthenticated session, pickup location selected, and `Doomsday Dipping Box` available with its current price displayed.
- **Steps:**
  1. Open `Doomsday Dipping Box` and complete required options — expected: the item can be configured for the selected pickup location.
  2. Increase the item quantity until its displayed subtotal would exceed $100, then attempt to proceed with the order — expected: the application prevents continuing with this over-$100 item order.
  3. Observe the validation or restriction — expected: the user is told the order cannot proceed at that quantity/value, or the quantity is limited so the item subtotal stays at or below $100.
- **Assertions:**
  - The user cannot proceed to place an order containing more than $100 of `Doomsday Dipping Box`.
  - A clear restriction is presented and the order is not placed.
- **Edge cases considered:** Item price or discounts change the quantity needed to exceed $100; the restriction is enforced in the cart versus checkout; the user can still order an allowed quantity.

## Not covered (and why)
- Login and authenticated account behavior are not covered because they are outside the requested scenarios.
- Payment and final order submission are excluded; verify the restriction before any payment or final order action.
