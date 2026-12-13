// Each palette has four base colors and assigns them to these roles in light and dark mode:
//   background, text, typed (finished letters), marker (underline), fill and track (progress bars)
// Shades marked "adjusted" are palette colors nudged towards the text color, so typed letters
// keep at least 3:1 contrast with the background.
export const PALETTES = {
  fern: {
    name: 'Fern',
    colors: ['#E4EEEA', '#A9CDB8', '#3E8E7E', '#123B36'],
    light: {
      background: '#E4EEEA', text: '#123B36', typed: '#3E8E7E', marker: '#A9CDB8', fill: '#3E8E7E', track: '#A9CDB8',
    },
    dark: {
      background: '#123B36', text: '#E4EEEA', typed: '#3E8E7E', marker: '#3E8E7E', fill: '#A9CDB8', track: '#3E8E7E',
    },
  },
  midnight: {
    name: 'Midnight',
    colors: ['#0B132B', '#1C2541', '#3A506B', '#5BC0BE'],
    light: {
      background: '#5BC0BE', text: '#1C2541', typed: '#3A506B', marker: '#3A506B', fill: '#0B132B', track: '#3A506B',
    },
    dark: {
      background: '#0B132B',
      text: '#5BC0BE',
      typed: '#41697D', // #3A506B adjusted
      marker: '#3A506B',
      fill: '#5BC0BE',
      track: '#3A506B',
    },
  },
  plum: {
    name: 'Plum',
    colors: ['#774D78', '#AF8EB1', '#B7D0CC', '#F1E3C4'],
    light: {
      background: '#F1E3C4',
      text: '#774D78',
      typed: '#99749A', // #AF8EB1 adjusted
      marker: '#AF8EB1',
      fill: '#774D78',
      track: '#B7D0CC',
    },
    dark: {
      background: '#774D78',
      text: '#F1E3C4',
      typed: '#C4A9B7', // #AF8EB1 adjusted
      marker: '#B7D0CC',
      fill: '#F1E3C4',
      track: '#AF8EB1',
    },
  },
  coast: {
    name: 'Coast',
    colors: ['#F4BAA3', '#F4F0E2', '#A6C8E2', '#619DC6'],
    // None of these four is dark enough for text, so #1B3F57 is a deep shade of #619DC6.
    light: {
      background: '#F4F0E2',
      text: '#1B3F57',
      typed: '#568EB4', // #619DC6 adjusted
      marker: '#F4BAA3',
      fill: '#1B3F57',
      track: '#A6C8E2',
    },
    dark: {
      background: '#1B3F57', text: '#F4F0E2', typed: '#619DC6', marker: '#F4BAA3', fill: '#F4F0E2', track: '#619DC6',
    },
  },
  violet: {
    name: 'Violet',
    colors: ['#290044', '#500071', '#8A2A78', '#EEE3B0'],
    light: {
      background: '#EEE3B0', text: '#290044', typed: '#8A2A78', marker: '#500071', fill: '#290044', track: '#8A2A78',
    },
    dark: {
      background: '#290044',
      text: '#EEE3B0',
      typed: '#9B4982', // #8A2A78 adjusted
      marker: '#8A2A78',
      fill: '#EEE3B0',
      track: '#8A2A78',
    },
  },
  lavender: {
    name: 'Lavender',
    colors: ['#4C2365', '#7F5D99', '#9E7EB5', '#C4A4DA'],
    light: {
      background: '#C4A4DA',
      text: '#4C2365',
      typed: '#704C8A', // #7F5D99 adjusted
      marker: '#7F5D99',
      fill: '#4C2365',
      track: '#9E7EB5',
    },
    dark: {
      background: '#4C2365', text: '#C4A4DA', typed: '#9E7EB5', marker: '#9E7EB5', fill: '#C4A4DA', track: '#7F5D99',
    },
  },
  ember: {
    name: 'Ember',
    colors: ['#224248', '#325E6A', '#44A1A4', '#FF9A00'],
    light: {
      background: '#FF9A00', text: '#224248', typed: '#325E6A', marker: '#325E6A', fill: '#224248', track: '#44A1A4',
    },
    dark: {
      background: '#224248', text: '#FF9A00', typed: '#44A1A4', marker: '#44A1A4', fill: '#FF9A00', track: '#325E6A',
    },
  },
}

function toTheme({ background, text, typed, marker, fill, track }, dark) {
  return {
    dark,
    variables: { 'high-emphasis-opacity': 1 },
    colors: {
      background,
      surface: background,
      primary: text,
      'on-background': text,
      'on-surface': text,
      'on-primary': background,
      typed,
      marker,
      fill,
      track,
    },
  }
}

// Vuetify themes named like "fern-light" and "fern-dark".
export const themes = Object.fromEntries(
  Object.entries(PALETTES).flatMap(([id, palette]) => [
    [`${id}-light`, toTheme(palette.light, false)],
    [`${id}-dark`, toTheme(palette.dark, true)],
  ]),
)
