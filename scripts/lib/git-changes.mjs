import { execFileSync } from 'node:child_process'

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
const lines = (output) =>
  output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '')

export function changedPaths(root, base, pathspec = []) {
  const scope = pathspec.length > 0 ? ['--', ...pathspec] : []
  const mergeBase = git(root, ['merge-base', base, 'HEAD']).trim()
  return [
    ...new Set([
      ...lines(git(root, ['diff', '--name-only', '--diff-filter=ACMR', mergeBase, ...scope])),
      ...lines(git(root, ['ls-files', '--others', '--exclude-standard', ...scope])),
    ]),
  ].sort()
}
