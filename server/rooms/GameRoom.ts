import { Room } from "@colyseus/core";
import { GameState, PlayerState } from "../schema/GameState";
import { prisma } from "../lib/prisma";

export class GameRoom extends Room<{ state: GameState }> {
  private timer!: ReturnType<typeof setInterval>;
  async onCreate() {
    this.setState(new GameState());
    
    await this.rotateRound();

    this.timer = setInterval(() => {
      if (Date.now() >= this.state.endsAt) {
        this.rotateRound();
      }
    }, 1000);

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
                bestWpm: Math.max(dbPlayer.bestWpm, player.wpm)
              }
            });
          } else {
            await prisma.player.create({
              data: { name: player.name, bestWpm: player.wpm, totalRaces: 1 }
            });
          }
        } catch (e) {
          console.error("Failed to save stats", e);
        }
      }
    });
  }

  onJoin(client: any, options: any) {
    const player = new PlayerState();
    player.name = options.name || "Guest";
    this.state.players.set(client.sessionId, player);
  }

  onLeave(client: any) {
    this.state.players.delete(client.sessionId);
  }

  onDispose() {
    clearInterval(this.timer);
  }

  async rotateRound() {
    try {
      const res = await fetch("https://api.quotable.io/random?minLength=80&maxLength=120");
      if (!res.ok) throw new Error("API failed");
      const data = await res.json() as any;
      this.state.sentence = data.content;
    } catch (err) {
      // Fallback
      this.state.sentence = "The quick brown fox jumps over the lazy dog.";
    }
    
    this.state.endsAt = Date.now() + 60_000;
    
    this.state.players.forEach(p => {
      p.typed = "";
      p.finished = false;
    });

    this.broadcast("round:new", { sentence: this.state.sentence, endsAt: this.state.endsAt });
  }
}
