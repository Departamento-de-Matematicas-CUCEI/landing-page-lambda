export type Publication = {
  authors: string
  title: string
  journal: string
  year: number
  /** DOI (e.g. "10.1000/xyz123") or full URL. */
  doi?: string
  url?: string
}

/** Add entries as they are published; keep newest first. Do not add unpublished or unverified work. */
export const PUBLICATIONS: Publication[] = []
