import { Page, Locator, expect } from '@playwright/test';

export class GamePage {
  readonly page: Page;
  
  // Lobby Screen
  readonly nameInput: Locator;
  readonly createRoomButton: Locator;
  readonly roomCodeInput: Locator;
  readonly joinRoomButton: Locator;
  
  // Waiting Room
  readonly roomIdDisplay: Locator;
  readonly startGameButton: Locator;
  readonly leaveRoomButton: Locator;
  
  // Race Screen
  readonly typeInput: Locator;
  readonly sentenceContainer: Locator;

  constructor(page: Page) {
    this.page = page;
    
    this.nameInput = page.getByPlaceholder('Enter your name');
    this.createRoomButton = page.getByRole('button', { name: 'Create Room' });
    this.roomCodeInput = page.getByPlaceholder('Room Code');
    this.joinRoomButton = page.getByRole('button', { name: 'Join Room' });
    
    // In waiting room, it's displayed as text next to "Room Code" label, we'll locate it via the mono font class
    this.roomIdDisplay = page.locator('.font-mono');
    this.startGameButton = page.getByRole('button', { name: 'Start Game' });
    
    // There are multiple Leave buttons depending on screen, we can match by name
    this.leaveRoomButton = page.getByRole('button', { name: 'Leave' });
    
    this.typeInput = page.getByPlaceholder('Start typing...');
    this.sentenceContainer = page.locator('.font-\\[Roboto\\]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async createRoom(name: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.createRoomButton.click();
    // Wait for waiting room to appear (indicated by the presence of room ID display or Leave Room button)
    await expect(this.leaveRoomButton).toBeVisible({ timeout: 10000 });
  }

  async joinRoom(name: string, roomId: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.roomCodeInput.fill(roomId);
    await this.joinRoomButton.click();
    await expect(this.leaveRoomButton).toBeVisible({ timeout: 10000 });
  }

  async getRoomId(): Promise<string> {
    return await this.roomIdDisplay.textContent() || '';
  }

  async startGame(): Promise<void> {
    await this.startGameButton.click();
    // Wait for the race screen (type input becomes visible)
    await expect(this.typeInput).toBeVisible({ timeout: 10000 });
  }

  async getSentence(): Promise<string> {
    return await this.sentenceContainer.textContent() || '';
  }

  async type(text: string): Promise<void> {
    await this.typeInput.fill(text);
  }
}
