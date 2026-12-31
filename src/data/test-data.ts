/**
 * Test data for the SauceDemo UI suite and the DummyJSON API suite.
 * SauceDemo is a public demo site; its credentials are printed on the login
 * page. Real projects: keep credentials in environment variables / secrets.
 */

export const users = {
  standard: {
    username: process.env.SAUCE_USERNAME ?? 'standard_user',
    password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
  },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
  problem: { username: 'problem_user', password: 'secret_sauce' },
} as const;

export interface Product {
  name: string;
  slug: string;
  price: number;
}

export const products: Record<'backpack' | 'bikeLight' | 'boltTShirt' | 'fleeceJacket', Product> = {
  backpack: { name: 'Sauce Labs Backpack', slug: 'sauce-labs-backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', slug: 'sauce-labs-bike-light', price: 9.99 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', slug: 'sauce-labs-bolt-t-shirt', price: 15.99 },
  fleeceJacket: { name: 'Sauce Labs Fleece Jacket', slug: 'sauce-labs-fleece-jacket', price: 49.99 },
};

export const checkoutInfo = {
  firstName: 'Naga',
  lastName: 'Sai Kumar',
  postalCode: '500032',
} as const;

export const api = {
  baseUrl: process.env.API_BASE_URL ?? 'https://dummyjson.com',
  // DummyJSON's documented public demo account.
  demoUser: { username: 'emilys', password: 'emilyspass' },
} as const;
