import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "./index.css"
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

const root = document.getElementById("root")!
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
