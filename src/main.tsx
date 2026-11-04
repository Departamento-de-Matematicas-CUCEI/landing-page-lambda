import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router"
import App from "./App"
import "./index.css"
import { primeNewsletter } from "./lib/useNewsletter"
import { prefersReducedMotion } from "./lib/motion"

declare global {
  interface Window {
    __lambdaBooted?: boolean
  }
}

// index.html adds .motion-ready before first paint and drops it if this bundle never runs.
const html = document.documentElement
if (prefersReducedMotion()) html.classList.remove("motion-ready")
else html.classList.add("motion-ready")
window.__lambdaBooted = true

async function boot() {
  // Load the content this route needs first, so the first render matches the prerendered HTML.
  await primeNewsletter(window.location.pathname)

  const root = document.getElementById("root")!
  const app = (
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  )

  // Hydrate only if the prerendered HTML is for this very route (a host's fallback may serve another page's HTML).
  const normalize = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p)
  const matches = root.dataset.path !== undefined && normalize(root.dataset.path) === normalize(window.location.pathname)
  if (root.hasChildNodes() && matches) ReactDOM.hydrateRoot(root, app)
  else {
    root.replaceChildren()
    ReactDOM.createRoot(root).render(app)
  }
}

void boot()
