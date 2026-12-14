/**
 * Rewrites @niagads/* dependencies to use the npm `canary` tag when that tag
 * exists. Dependencies without a published canary version retain their
 * configured version range.
 *
 * Production builds use canary too, for now: the newest real release on npm
 * (0.2.2, August 2026) is older than the code the apps import. Put back the
 * `if (process.env.BUILD_ENV === "prod") process.exit(0);` check once the
 * packages have a new real release.
 */

import fs from "node:fs";
import { spawnSync } from "node:child_process";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));

for (const section of ["dependencies", "devDependencies"]) {
    for (const name of Object.keys(pkg[section] ?? {})) {
        if (name.startsWith("@niagads/")) {
            const result = spawnSync("npm", ["view", `${name}@canary`, "version"], {
                encoding: "utf8",
                stdio: ["ignore", "pipe", "ignore"],
            });

            if (result.status === 0 && result.stdout.trim()) {
                pkg[section][name] = result.stdout.trim();
                // add overrides to ensure that nested package dependencies also use canary
                // e.g., Charts -> UI, Table -> Common/UI
                pkg.overrides ??= {};
                pkg.overrides[name] = `$${name}`;
            }
        }
    }
}

fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2));
