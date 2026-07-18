import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Prisma Player Model', () => {
  beforeAll(async () => {
    try {
      await prisma.player.deleteMany();
    } catch (e) {
      // Ignore if table doesn't exist yet
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create a player with default values', async () => {
    const player = await prisma.player.create({
      data: {
        name: 'testuser',
      }
    });

    expect(player.name).toBe('testuser');
    expect(player.bestWpm).toBe(0);
    expect(player.totalRaces).toBe(0);
    expect(player.id).toBeDefined();
  });

  it('should enforce unique names', async () => {
    await expect(prisma.player.create({
      data: { name: 'testuser' }
    })).rejects.toThrow();
  });
});
