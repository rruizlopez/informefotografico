import { createGlobalStyle } from 'styled-components'

const GlobalStyles = createGlobalStyle`
  * { box-sizing: border-box; }
  html,body,#root { height: 100%; margin: 0; font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; }
  body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
`

export default GlobalStyles
