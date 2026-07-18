import { Room } from "@colyseus/core";
import { GameState, PlayerState } from "../schema/GameState";
import { prisma } from "../lib/prisma";

const FALLBACKS = [
  "The quick brown fox jumps over the lazy dog and runs away fast.",
  "To be or not to be, that is the question every person must answer.",
  "All that glitters is not gold, as many have learned the hard way.",
  "A journey of a thousand miles begins with a single determined step.",
  "The only way to do great work is to love what you do every day.",
];

function pickFallback(): string {
  return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
}

export class GameRoom extends Room<GameState> {
  private timer!: ReturnType<typeof setInterval>;
  private startingTimer!: ReturnType<typeof setTimeout>;

  async onCreate() {
    this.setState(new GameState());
    // phase defaults to "waiting" — no auto-start, no quote fetch

    this.onMessage("start", async (client) => {
      // Only host can start
      if (client.sessionId !== this.state.hostSessionId) return;
      // Ignore if already playing or starting
      if (this.state.phase === "playing" || this.state.phase === "starting") return;

      this.state.phase = "starting";

      this.startingTimer = setTimeout(async () => {
        await this.startRound();
      }, 5000);
    });

    this.onMessage("type", async (client, message) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.finished) return;

      const typed = typeof message === "string" ? message : (message.typed || "");
      player.typed = typed;

      const elapsedMs = Math.max(100, Date.now() - (this.state.endsAt - 60_000));
      const elapsedMins = elapsedMs / 60000;
      player.wpm = Math.round((typed.length / 5) / elapsedMins);

      let correctChars = 0;
      for (let i = 0; i < typed.length; i++) {
        if (typed[i] === this.state.sentence[i]) correctChars++;
      }
      player.accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 0;

      if (typed === this.state.sentence) {
        player.finished = true;
        try {
          const dbPlayer = await prisma.player.findUnique({ where: { name: player.name } });
          if (dbPlayer) {
            await prisma.player.update({
              where: { name: player.name },
              data: {
                totalRaces: { increment: 1 },
                bestWpm: Math.max(dbPlayer.bestWpm, player.wpm),
              },
            });
          } else {
            await prisma.player.create({
              data: { name: player.name, bestWpm: player.wpm, totalRaces: 1 },
            });
          }
        } catch (e) {
          console.error("Failed to save stats", e);
        }
      }
    });
  }

  onJoin(client: any, options: any) {
    // Late-join guard
    if (this.state.phase === "playing") {
      throw new Error("Game already in progress");
    }

    const player = new PlayerState();
    player.name = options.name || "Guest";
    this.state.players.set(client.sessionId, player);

    // First joiner becomes host
    if (this.state.hostSessionId === "") {
      this.state.hostSessionId = client.sessionId;
    }
  }

  onLeave(client: any) {
    this.state.players.delete(client.sessionId);
  }

  onDispose() {
    clearInterval(this.timer);
    clearTimeout(this.startingTimer);
  }

  private async startRound() {
    // Fetch 5 quotes concurrently
    const quotes = await Promise.all(
      Array.from({ length: 5 }, () =>
        fetch("https://api.quotable.io/random?minLength=60&maxLength=100")
          .then((r) => {
            if (!r.ok) throw new Error("API failed");
            return r.json() as Promise<{ content: string }>;
          })
          .then((d) => d.content)
          .catch(() => pickFallback())
      )
    );

    this.state.sentence = quotes.join(" ");
    this.state.endsAt = Date.now() + 60_000;
    this.state.phase = "playing";

    // Reset all players for new round
    this.state.players.forEach((p) => {
      p.typed = "";
      p.finished = false;
      p.wpm = 0;
      p.accuracy = 0;
    });

    // Timer: flip back to waiting when time expires
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (Date.now() >= this.state.endsAt) {
        this.state.phase = "waiting";
        clearInterval(this.timer);
      }
    }, 1000);
  }
}
