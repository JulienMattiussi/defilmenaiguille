import { fetchText, HttpError } from './http.ts'
import type { MonthlyViews } from './rules.ts'

const API = 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/fr.wikipedia'

/**
 * Monthly human views of a fr.wikipedia article between two months (`2025-12`), both
 * included. Months without any view are absent from the API's answer and come back as 0.
 */
export async function fetchMonthlyViews(
  title: string,
  from: string,
  to: string,
): Promise<MonthlyViews> {
  const article = encodeURIComponent(title.replaceAll(' ', '_'))
  const start = `${from.replace('-', '')}01`
  const end = `${to.replace('-', '')}01`
  const views: MonthlyViews = {}
  for (let m = from; m <= to; m = nextMonth(m)) views[m] = 0
  let body: string
  try {
    body = await fetchText(`${API}/all-access/user/${article}/monthly/${start}/${end}`)
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return views
    throw error
  }
  for (const item of JSON.parse(body).items as { timestamp: string; views: number }[]) {
    views[`${item.timestamp.slice(0, 4)}-${item.timestamp.slice(4, 6)}`] = item.views
  }
  return views
}

function nextMonth(month: string): string {
  const [year, m] = month.split('-').map(Number) as [number, number]
  return m === 12 ? `${year + 1}-01` : `${year}-${String(m + 1).padStart(2, '0')}`
}
