export const COLOR_MAP = [
  { hex: '#000000', en: 'Black',  it: 'Nero' },
  { hex: '#ffffff', en: 'White',  it: 'Bianco' },
  { hex: '#6b7280', en: 'Gray',   it: 'Grigio' },
  { hex: '#ef4444', en: 'Red',    it: 'Rosso' },
  { hex: '#3b82f6', en: 'Blue',   it: 'Blu' },
  { hex: '#22c55e', en: 'Green',  it: 'Verde' },
  { hex: '#f59e0b', en: 'Yellow', it: 'Giallo' },
  { hex: '#8b5cf6', en: 'Purple', it: 'Viola' },
  { hex: '#f97316', en: 'Orange', it: 'Arancione' },
  { hex: '#ec4899', en: 'Pink',   it: 'Rosa' },
  { hex: '#14b8a6', en: 'Teal',   it: 'Turchese' },
  { hex: '#a16207', en: 'Gold',   it: 'Oro' },
  { hex: '#c0c0c0', en: 'Silver', it: 'Argento' },
  { hex: '#92400e', en: 'Brown',  it: 'Marrone' },
]

export const colorName = (hex, lang = 'en') => {
  const found = COLOR_MAP.find(c => c.hex.toLowerCase() === hex?.toLowerCase())
  if (!found) return hex
  return lang === 'it' ? found.it : found.en
}

export const isLightColor = (hex) =>
  ['#ffffff', '#f5f5f5', '#c0c0c0', '#f59e0b'].includes(hex?.toLowerCase())
