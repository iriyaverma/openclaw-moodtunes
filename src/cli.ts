import type { Command } from "commander";
import { listMoods, getMoodAliases } from "./moods.js";

export function registerMoodtunesCli(opts: { program: Command }) {
  const mt = opts.program
    .command("moodtunes")
    .description("Mood-based music recommendations");

  mt.command("moods")
    .description("List all supported moods and their genres")
    .action(() => {
      const moods = listMoods();
      console.log("\nSupported Moods:\n");
      for (const m of moods) {
        const aliases = getMoodAliases(m.mood);
        const aliasStr = aliases.length > 0 ? ` (also: ${aliases.slice(0, 4).join(", ")})` : "";
        console.log(`  ${m.mood.padEnd(14)} ${m.description}`);
        console.log(`  ${"".padEnd(14)} Genres: ${m.genres.join(", ")}${aliasStr}\n`);
      }
    });
}
