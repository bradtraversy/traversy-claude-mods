// filetree's detached launch (claude-code-filetree hooks/open.ts): the command runs in its own
// session, and a launcher still alive after a second counts as started.
export const LINUX_LAUNCH = 'setsid -f -w "$@" </dev/null >/dev/null 2>&1 & p=$!; sleep 1; kill -0 "$p" 2>/dev/null && exit 0; wait "$p"'

// `code` is a snap, and a snap refuses to start under no_new_privs, which the desktop app can
// be left running with after an update. systemd-run starts it from the user's service manager.
export const OPEN_WITH = ['systemd-run', '--user', '--collect', '--quiet', '--same-dir', 'code']

// macOS has a `code` command only once the user installs it. `open` finds the app without it, and
// only a new instance (-n) reads --args: it hands them to a VS Code already running and quits.
export const MAC_OPEN_WITH = ['open', '-n', '-b', 'com.microsoft.VSCode', '--args']

function codeCommand(isMac: boolean, args: string[], root: string) {
  return {
    argv: isMac ? [...MAC_OPEN_WITH, ...args] : ['sh', '-c', LINUX_LAUNCH, 'sh', ...OPEN_WITH, ...args],
    init: { cwd: root, timeoutMs: 10_000 },
    launcher: isMac ? 'open' : 'systemd-run',
  }
}

export function openCommand(isMac: boolean, path: string, root: string) {
  return codeCommand(isMac, ['-g', path], root)
}

export function diffCommand(isMac: boolean, left: string, right: string, root: string) {
  return codeCommand(isMac, ['-d', left, right], root)
}
