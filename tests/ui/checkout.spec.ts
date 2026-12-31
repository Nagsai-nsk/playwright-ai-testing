import { test, expect } from '../../src/fixtures/test';
import { checkoutInfo, products } from '../../src/data/test-data';

test.describe('SauceDemo checkout', () => {
  test('completes a purchase end to end @smoke', async ({
    page,
    authenticatedInventory,
    cartPage,
    checkoutPage,
  }) => {
    await authenticatedInventory.addToCart(products.backpack);
    await authenticatedInventory.addToCart(products.bikeLight);
    await authenticatedInventory.header.openCart();
    await cartPage.checkout();

    await checkoutPage.fillDetails(checkoutInfo);
    await checkoutPage.continueToOverview();
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    const expectedSubtotal = products.backpack.price + products.bikeLight.price;
    expect(await checkoutPage.subtotal()).toBeCloseTo(expectedSubtotal, 2);
    expect(await checkoutPage.total()).toBeCloseTo(
      expectedSubtotal + (await checkoutPage.tax()),
      2,
    );

    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('checkout requires customer details', async ({
    authenticatedInventory,
    cartPage,
    checkoutPage,
  }) => {
    await authenticatedInventory.addToCart(products.backpack);
    await authenticatedInventory.header.openCart();
    await cartPage.checkout();

    await checkoutPage.continueToOverview();
    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });
});
