import formations from "../data/formations.json";
import type { Team } from "../types/player";
import type { Formation } from "../types/tactics";

/** Frische Positionen von der Abwehr bis zum Sturm, ohne Torwart. */
export function getFormation(name: string, side: Team["id"] = "home"): Formation {
  const formation = formations.find((entry) => entry.name === name);
  if (!formation) {
    throw new RangeError(`Unbekannte Formation: ${name}`);
  }

  // Die Heimmannschaft spielt nach rechts. Für die Gäste drehen wir das Feld um 180°.
  const positions = formation.positions.map(({ x, y }) =>
    side === "home" ? { x, y } : { x: 100 - x, y: 100 - y },
  );
  return { ...formation, positions };
}

/** Verteilt die Feldspieler in Kaderreihenfolge. Der Torwart behält seine Position. */
export function applyFormation(team: Team, name: string): Team {
  const { positions } = getFormation(name, team.id);
  if (team.players.filter((player) => !player.isGoalkeeper).length !== positions.length) {
    throw new RangeError(`Formation ${name} benötigt ${positions.length} Feldspieler`);
  }

  let slot = 0;
  const players = team.players.map((player) =>
    player.isGoalkeeper ? player : { ...player, position: positions[slot++] },
  );
  return { ...team, players };
}
