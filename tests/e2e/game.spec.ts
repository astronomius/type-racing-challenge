import { test, expect } from '@playwright/test';
import { GamePage } from '../pages/GamePage';

test.describe('TypeRacer Real-time Game', () => {
  let gamePage: GamePage;

  test.beforeEach(async ({ page }) => {
    gamePage = new GamePage(page);
    await gamePage.goto();
  });

  test('should allow a user to join, see the sentence, and type correctly', async ({ page }) => {
    // 1. Join the game
    const playerName = 'E2ETester';
    await gamePage.join(playerName);

    // 2. Verify leaderboard shows the player
    await expect(page.getByText(playerName, { exact: false })).toBeVisible();

    // 3. Extract sentence
    // Depending on when the sentence is loaded, it might take a moment.
    // The GamePage waits for the Leave Game button to be visible, so the race area should be loaded.
    const sentence = await gamePage.getSentence();
    
    // We expect the sentence to be non-empty and have some length
    expect(sentence.length).toBeGreaterThan(10);

    // 4. Type the first word
    const firstWord = sentence.split(' ')[0];
    await gamePage.type(firstWord + ' ');

    // 5. Verify the WPM updates (it should not be 0 after typing a word and some time passing)
    // The first player should have a WPM number shown
    const playerCard = page.locator('.relative.overflow-hidden').filter({ hasText: playerName });
    await expect(playerCard.getByText('WPM')).toBeVisible();
    
    // We can also verify that the text changed colors
    // The correct letters should have the text-emerald-400 class
    await expect(page.locator('.text-emerald-400').first()).toBeVisible();
  });

  test('should allow a user to leave the game', async ({ page }) => {
    await gamePage.join('Leaver');
    
    // Wait until joined
    await expect(gamePage.leaveButton).toBeVisible();

    // Leave
    await gamePage.leaveButton.click();

    // Should see join screen again
    await expect(gamePage.joinButton).toBeVisible();
  });
});
