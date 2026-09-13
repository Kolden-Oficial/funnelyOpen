// Postinstall: point git at the versioned hooks dir instead of pulling in husky
// for a single repo-local hook. `git config` here only touches .git/config
// (never committed), so this is safe to run on every install.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".git")) {
  execSync("git config core.hooksPath scripts/git-hooks");
  console.log("git hooks -> scripts/git-hooks");
}
