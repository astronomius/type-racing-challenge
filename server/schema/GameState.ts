import { Schema, MapSchema, type } from "@colyseus/schema";

export class PlayerState extends Schema {
  @type("string") name: string = "";
  @type("string") typed: string = "";
  @type("number") wpm: number = 0;
  @type("number") accuracy: number = 0;
  @type("boolean") finished: boolean = false;
}

export class GameState extends Schema {
  @type("string") phase: string = "waiting";
  @type("string") hostSessionId: string = "";
  @type("string") sentence: string = "";
  @type("number") endsAt: number = 0;
  @type({ map: PlayerState }) players = new MapSchema<PlayerState>();
}
