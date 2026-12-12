import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
const forbidden = /(^|\/)(?:node_modules|dist|test-results|playwright-report)(?:\/|$)|(^|\/)\.env(?:\..+)?$|\.zip$/
const secret = new RegExp(['-----BEGIN ' + '(?:RSA |EC |OPENSSH )?PRIVATE KEY-----', 'sb_' + 'secret_[A-Za-z0-9_-]+', 'gh' + '[pousr]_[A-Za-z0-9]{20,}'].join('|'))
const problems = []
for (const file of files) {
  if (file !== '.env.example' && forbidden.test(file)) problems.push(`Запрещённый файл: ${file}`)
  if (secret.test(readFileSync(file, 'utf8'))) problems.push(`Возможный секрет: ${file}`)
}
// Check full Git history, reporting filenames only; never print matched values.
const commits = execFileSync('git', ['rev-list', '--all'], { encoding: 'utf8' }).trim().split('\n').filter(Boolean)
for (const commit of commits) {
  const names = execFileSync('git', ['ls-tree', '-r', '--name-only', commit], { encoding: 'utf8' }).trim().split('\n').filter(Boolean)
  for (const file of names) {
    if (file !== '.env.example' && forbidden.test(file)) problems.push(`Запрещённый файл в истории ${commit.slice(0, 7)}: ${file}`)
    const bytes = execFileSync('git', ['show', `${commit}:${file}`], { maxBuffer: 20 * 1024 * 1024 })
    if (secret.test(bytes.toString('utf8'))) problems.push(`Возможный секрет в истории ${commit.slice(0, 7)}: ${file}`)
  }
}
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1) }
console.log(`Проверено файлов: ${files.length}; коммитов: ${commits.length}. Известные шаблоны секретов не найдены. Это не полный аудит.`)
