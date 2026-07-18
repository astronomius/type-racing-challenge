import { Page, Locator, expect } from '@playwright/test';

export class GamePage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly joinButton: Locator;
  readonly typeInput: Locator;
  readonly leaveButton: Locator;
  readonly sentenceContainer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByPlaceholder('Enter your name');
    this.joinButton = page.getByRole('button', { name: 'Join Game' });
    this.typeInput = page.getByPlaceholder('Start typing...');
    this.leaveButton = page.getByRole('button', { name: 'Leave Game' });
    
    // We get the sentence by looking for the container that has our text classes
    this.sentenceContainer = page.locator('.font-\\[Roboto\\]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async join(name: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.joinButton.click();
    // Wait for the race screen to appear
    await expect(this.leaveButton).toBeVisible({ timeout: 10000 });
  }

  async getSentence(): Promise<string> {
    return await this.sentenceContainer.textContent() || '';
  }

  async type(text: string): Promise<void> {
    await this.typeInput.fill(text);
  }
}
