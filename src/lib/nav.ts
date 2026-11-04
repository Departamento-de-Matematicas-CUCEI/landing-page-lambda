import { useLocation } from "react-router"

/**
 * Section links: "#seccion" while on the landing page, "/#seccion" from any other page.
 * Plain anchors (not client-side links) so the browser does the scroll, with or without JavaScript.
 */
export function useSectionHref() {
  const { pathname } = useLocation()
  return (hash: string) => (pathname === "/" ? hash : `/${hash}`)
}

export const isHomePath = (pathname: string) => pathname === "/"
