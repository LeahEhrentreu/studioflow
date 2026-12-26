// Runs Vitest from the folder's real path.
// On Windows, VS Code may open the project as "c:\" instead of "C:\". Node then
// loads Vitest twice, and every test file fails before it starts.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'

const result = spawnSync(
  process.execPath,
  ['node_modules/vitest/vitest.mjs', 'run', ...process.argv.slice(2)],
  { cwd: realpathSync.native('.'), stdio: 'inherit' },
)
process.exit(result.status ?? 1)
