import { test, expect } from '@playwright/test';
import { GamePage } from '../pages/GamePage';

test.describe('TypeRacer Real-time Game Redesign', () => {
  let hostPage: GamePage;

  test.beforeEach(async ({ page }) => {
    hostPage = new GamePage(page);
    await hostPage.goto();
  });

  test('should allow a user to create a room, start game, and type', async ({ page }) => {
    // 1. Create room
    const hostName = 'HostPlayer';
    await hostPage.createRoom(hostName);

    // 2. Verify Waiting Room shows host
    await expect(page.getByText(hostName, { exact: false })).toBeVisible();
    await expect(hostPage.startGameButton).toBeVisible();

    // 3. Start game
    await hostPage.startGame();

    // 4. Extract sentence and type
    const sentence = await hostPage.getSentence();
    expect(sentence.length).toBeGreaterThan(10);
    
    const firstWord = sentence.split(' ')[0];
    await hostPage.type(firstWord + ' ');

    // 5. Verify WPM and color updates
    const playerCard = page.locator('.relative.overflow-hidden').filter({ hasText: hostName });
    await expect(playerCard.getByText('WPM')).toBeVisible();
    await expect(page.locator('.text-emerald-400').first()).toBeVisible();
  });

  test('should allow two users to play together', async ({ browser, page: hostBrowserPage }) => {
    hostPage = new GamePage(hostBrowserPage);
    await hostPage.goto();
    
    // 1. Host creates room
    const hostName = 'HostPlayer';
    await hostPage.createRoom(hostName);
    const roomId = await hostPage.getRoomId();
    expect(roomId).toBeTruthy();

    // 2. Guest joins room
    const guestContext = await browser.newContext();
    const guestBrowserPage = await guestContext.newPage();
    const guestPage = new GamePage(guestBrowserPage);
    await guestPage.goto();

    const guestName = 'GuestPlayer';
    await guestPage.joinRoom(guestName, roomId);

    // Guest should NOT see start button
    await expect(guestPage.startGameButton).toBeHidden();
    await expect(guestBrowserPage.getByText(/waiting for host/i)).toBeVisible();

    // Host should see Guest in the room
    await expect(hostBrowserPage.getByText(guestName, { exact: false })).toBeVisible();

    // 3. Host starts game
    await hostPage.startGame();

    // Both should see type input
    await expect(hostPage.typeInput).toBeVisible();
    await expect(guestPage.typeInput).toBeVisible();

    // 4. Guest types and Host sees progress
    const guestSentence = await guestPage.getSentence();
    const firstWord = guestSentence.split(' ')[0];
    await guestPage.type(firstWord + ' ');

    // Verify Guest's WPM on Host's screen
    const guestCardOnHost = hostBrowserPage.locator('.relative.overflow-hidden').filter({ hasText: guestName });
    await expect(guestCardOnHost.getByText('WPM')).toBeVisible();

    await guestContext.close();
  });

  test('should not allow joining an in-progress game', async ({ browser, page: hostBrowserPage }) => {
    hostPage = new GamePage(hostBrowserPage);
    await hostPage.goto();
    
    await hostPage.createRoom('HostPlayer');
    const roomId = await hostPage.getRoomId();
    await hostPage.startGame();
    
    // Attempt late join
    const guestContext = await browser.newContext();
    const guestBrowserPage = await guestContext.newPage();
    const guestPage = new GamePage(guestBrowserPage);
    await guestPage.goto();

    await guestPage.nameInput.fill('LatePlayer');
    await guestPage.roomCodeInput.fill(roomId);
    await guestPage.joinRoomButton.click();

    // Should show error message
    await expect(guestBrowserPage.getByText(/Could not join room/i)).toBeVisible();
    
    await guestContext.close();
  });

  test('should return to lobby when leaving room', async ({ page }) => {
    await hostPage.createRoom('HostPlayer');
    await expect(hostPage.leaveRoomButton).toBeVisible();
    
    await hostPage.leaveRoomButton.click();
    
    // Should see lobby screen again
    await expect(hostPage.createRoomButton).toBeVisible();
  });
});
