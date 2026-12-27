/** Flag SVGs from flag-icons, served as files (never inlined) so only the ones shown load.
 * Read through a glob path, which knip cannot see (hence ignoreDependencies). */
const FLAGS = import.meta.glob<string>('../../node_modules/flag-icons/flags/4x3/*.svg', {
  eager: true,
  query: '?no-inline',
  import: 'default',
})

export function flagUrl(code: string): string | undefined {
  return FLAGS[`../../node_modules/flag-icons/flags/4x3/${code.toLowerCase()}.svg`]
}
