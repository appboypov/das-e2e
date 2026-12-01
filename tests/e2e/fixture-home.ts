import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The working folder of the fixture program. It holds a `pids/<pid>` file per start. */
export const fixtureHome = fileURLToPath(new URL('../../.e2e/fixture-home/', import.meta.url));

export const fixtureProgram = fileURLToPath(new URL('../fixture/program.mjs', import.meta.url));

/** The pids of fixture programs that still run, of one kind or of both. */
export function alivePids(kind?: 'tty' | 'pipe'): number[] {
  const folder = path.join(fixtureHome, 'pids');
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((file) => kind === undefined || readFileSync(path.join(folder, file), 'utf8') === kind)
    .map(Number)
    .filter(isAlive);
}

/**
 * Whether the fixture program that wrote this pid still runs. Windows soon gives a freed pid to
 * another process, so a pid that answers signal 0 counts only while its command line runs the fixture.
 */
function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ESRCH') return false;
  }
  return commandLineOf(pid).toLowerCase().includes(fixtureProgram.toLowerCase());
}

/** The command line of the process with this pid, or '' when none runs. */
function commandLineOf(pid: number): string {
  if (process.platform === 'win32') {
    return execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      `(Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`], { encoding: 'utf8', windowsHide: true });
  }
  try {
    return execFileSync('ps', ['-ww', '-o', 'args=', '-p', String(pid)], { encoding: 'utf8' });
  } catch (error) {
    // ps exits with 1 when no process has the pid.
    if (error instanceof Error && 'status' in error && error.status === 1) return '';
    throw error;
  }
}
