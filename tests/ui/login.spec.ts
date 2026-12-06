import { test, expect } from '../../fixtures/ui.fixtures';
import { env } from '../../config/env';
import { InventoryPage } from '../../pages/InventoryPage';

const { username: validUsername, password: validPassword } = env.uiUser;

// Each case describes one way a login can fail:
// what the user types and which error the app must show.
const invalidLoginCases = [
  {
    scenario: 'the password is wrong',
    username: validUsername,
    password: 'wrong_password',
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    scenario: 'the username is wrong',
    username: 'wrong_user',
    password: validPassword,
    expectedError: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    scenario: 'the user is locked out',
    username: 'locked_out_user',
    password: validPassword,
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    scenario: 'both fields are empty',
    username: '',
    password: '',
    expectedError: 'Epic sadface: Username is required',
  },
  {
    scenario: 'the username is empty',
    username: '',
    password: validPassword,
    expectedError: 'Epic sadface: Username is required',
  },
  {
    scenario: 'the password is empty',
    username: validUsername,
    password: '',
    expectedError: 'Epic sadface: Password is required',
  },
];

test.describe('Login with invalid data', () => {
  for (const { scenario, username, password, expectedError } of invalidLoginCases) {
    test(`shows an error and keeps the user logged out when ${scenario}`, async ({
      page,
      loginPage,
    }) => {
      // Arrange: open the login page (the user is NOT logged in).
      await loginPage.goto();

      // Act: submit the form with the data of this case.
      await loginPage.login(username, password);

      // Assert 1: the app tells the user what went wrong.
      await expect(loginPage.errorMessage).toHaveText(expectedError);

      // Assert 2: the app really did NOT let us in (still on the login page).
      await expect(page).toHaveURL('/');
      await expect(loginPage.loginButton).toBeVisible();
    });
  }

  test.describe('Login with valid data', () => {
    test(
      'logs the user in and shows the products page',
      { tag: '@smoke' },
      async ({ page, loginPage }) => {
        // Arrange: open the login page (the user is NOT logged in).
        await loginPage.goto();

        // Act: log in with valid credentials.
        await loginPage.login(validUsername, validPassword);

        // Assert: we were let in and the products page is shown.
        const inventoryPage = new InventoryPage(page);
        await expect(page).toHaveURL('/inventory.html');
        await expect(inventoryPage.title).toHaveText('Products');
      },
    );
  });
});
