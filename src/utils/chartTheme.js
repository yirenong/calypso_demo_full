import { Chart } from 'chart.js'

// Apply the workspace theme to chart chrome without altering datasets or units.
Chart.defaults.font.family = "'Segoe UI', Inter, system-ui, sans-serif"
Chart.defaults.font.size = 12
Chart.register({
  id: 'calypsoTheme',
  beforeUpdate(chart) {
    const dark = document.body.classList.contains('dark-mode')
    const text = dark ? '#a9bad0' : '#536a80'
    const grid = dark ? '#9aadc417' : '#60758a1c'
    chart.options.color = text
    for (const scale of Object.values(chart.options.scales || {})) {
      if (scale.ticks) scale.ticks.color = text
      if (scale.grid) scale.grid.color = grid
      if (scale.title) scale.title.color = text
      if (scale.border) scale.border.color = grid
    }
    const legend = chart.options.plugins?.legend
    if (legend?.labels) {
      legend.labels.color = text
      legend.labels.usePointStyle = true
      legend.labels.boxWidth = 8
      legend.labels.padding = 20
    }
  }
})

let previousDarkMode = document.body.classList.contains('dark-mode')
const observer = new MutationObserver(() => {
  const dark = document.body.classList.contains('dark-mode')
  if (dark === previousDarkMode) return
  previousDarkMode = dark
  for (const chart of Object.values(Chart.instances)) chart.update('none')
})
observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })

if (import.meta.hot) import.meta.hot.dispose(() => observer.disconnect())
