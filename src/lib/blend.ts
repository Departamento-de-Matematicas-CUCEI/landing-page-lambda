import { useEffect } from "react"
import { useLocation } from "react-router"

/**
 * Single mechanism for colour transitions between sections.
 *
 * Every block declares its tone with `data-bg`. This hook walks the page's blocks in document order
 * (hero, screens — including those inside groups —, page body and footer) and, for each pair of
 * neighbours, tags them with `data-blend-next` / `data-blend-prev` and copies the neighbour's tone into
 * `--next-bg` / `--prev-bg`. The CSS in base.css ("Boundary blend") paints the bands. Adding, removing or
 * re-ordering sections needs no extra markup.
 */
const BLOCKS = "main .hero, main .screen, main.page, footer.footer"

const ATTRS = ["data-blend-prev", "data-blend-next"]
const VARS = ["--prev-bg", "--next-bg"]

function clear(el: HTMLElement) {
  ATTRS.forEach((a) => el.removeAttribute(a))
  VARS.forEach((v) => el.style.removeProperty(v))
}

/** Returns how many boundaries were blended. */
export function applySectionBlends(root: ParentNode = document): number {
  const blocks = [...root.querySelectorAll<HTMLElement>(BLOCKS)]
  blocks.forEach(clear)
  let count = 0
  for (let i = 0; i < blocks.length - 1; i++) {
    const above = blocks[i]
    const below = blocks[i + 1]
    // Screens inside one .screen-group share a viewport-fixed wallpaper whose tone cross-fades: there is no spatial
    // edge between them, only at the group's first and last screen.
    const group = above.closest(".screen-group")
    if (group && group === below.closest(".screen-group")) continue
    // The tone is the block's own --bg (a token, possibly a mix of two), copied as-is so it resolves in context.
    above.style.setProperty("--next-bg", getComputedStyle(below).getPropertyValue("--bg"))
    above.setAttribute("data-blend-next", "")
    below.style.setProperty("--prev-bg", getComputedStyle(above).getPropertyValue("--bg"))
    below.setAttribute("data-blend-prev", "")
    count++
  }
  return count
}

export function useSectionBlends() {
  const { pathname } = useLocation()
  useEffect(() => {
    // Wait a frame so the route's blocks are in the DOM.
    const frame = requestAnimationFrame(() => applySectionBlends())
    return () => cancelAnimationFrame(frame)
  }, [pathname])
}
