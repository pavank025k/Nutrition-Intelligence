// frontend/src/main.jsx

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.jsx"

// Global reset styles
const globalStyle = document.createElement("style")
globalStyle.textContent = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; }
`
document.head.appendChild(globalStyle)

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
)
