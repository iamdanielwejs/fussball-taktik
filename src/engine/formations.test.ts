import { describe, expect, it } from "vitest";
import type { Team } from "../types/player";
import { applyFormation, getFormation } from "./formations";

describe("getFormation", () => {
  it.each(["4-4-2", "4-3-3", "3-5-2"])("verteilt zehn Feldspieler im %s", (name) => {
    const { positions } = getFormation(name);
    expect(positions).toHaveLength(10);
    expect(new Set(positions.map(({ x, y }) => `${x},${y}`)).size).toBe(10);
    for (const { x, y } of positions) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(100);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(100);
    }

    const lines = [...new Set(positions.map((pos) => pos.x))].sort((a, b) => a - b);
    expect(lines.map((x) => positions.filter((pos) => pos.x === x).length)).toEqual(
      name.split("-").map(Number),
    );
  });

  it("liefert bei jedem Aufruf unabhängige Positionen", () => {
    const original = getFormation("4-4-2");
    getFormation("4-4-2").positions[0].x = 0;
    expect(getFormation("4-4-2")).toEqual(original);
    expect(original.positions[0].x).not.toBe(0);
  });

  it("lehnt unbekannte Formationen ab", () => {
    expect(() => getFormation("9-9-9")).toThrow(RangeError);
  });
});

describe("applyFormation", () => {
  const team: Team = {
    id: "away",
    name: "Gäste",
    color: "blue",
    players: Array.from({ length: 11 }, (_, i) => ({
      id: String(i),
      number: i + 1,
      isGoalkeeper: i === 4,
      position: { x: 95, y: 50 },
    })),
  };

  it("dreht die Formation für Gäste und überspringt den Torwart", () => {
    const before = structuredClone(team);
    const { players } = applyFormation(team, "4-3-3");
    expect(team).toEqual(before);
    expect(players[4]).toEqual(team.players[4]);
    expect(players.map((player) => player.id)).toEqual(team.players.map((player) => player.id));
    expect(players.filter((p) => !p.isGoalkeeper).map((p) => p.position)).toEqual(
      getFormation("4-3-3").positions.map(({ x, y }) => ({ x: 100 - x, y: 100 - y })),
    );
  });

  it("lehnt eine unpassende Anzahl an Feldspielern ab", () => {
    expect(() => applyFormation({ ...team, players: team.players.slice(1) }, "3-5-2")).toThrow(
      RangeError,
    );
  });
});
