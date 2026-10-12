import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "./index.css"
import { prefersReducedMotion } from "./lib/motion"

// Hidden initial states only apply once this class exists, so content stays visible without JS.
if (!prefersReducedMotion()) document.documentElement.classList.add("motion-ready")

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
