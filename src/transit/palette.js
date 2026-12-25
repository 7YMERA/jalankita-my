/** Transit kit colour tokens. Owner palette only: no purple or magenta anywhere. */
export const PAL = {
  cobalt: '#0047AB',
  cobaltDeep: '#00307a',
  red: '#D92332',
  emerald: '#0E7C59',
  sand: '#D6CBB8',
  gold: '#FFB259',
  ink: '#0f1e24',
  paper: '#f4f7f8',
  glass: '#1b3a52',
  steel: '#8a9aa3',
  teal: '#0f6e6a',
};
export const hex = (s) => parseInt(s.replace('#', ''), 16);

/**
 * Service lines. `mode` picks the glyph. These are Jalan Kita's own line identities,
 * kept inside the owner palette on purpose (they are not the real operator colours).
 */
export const LINES = {
  'BUS':  { id: 'BUS',  label: 'BUS',  name: 'RapidKL bus',        mode: 'bus',   color: PAL.cobalt,  ink: '#fff' },
  'T1':   { id: 'T1',   label: 'T1',   name: 'Feeder T1',          mode: 'bus',   color: PAL.gold,    ink: PAL.ink },
  'BRT':  { id: 'BRT',  label: 'BRT',  name: 'Bus lane express',   mode: 'bus',   color: PAL.teal, ink: '#fff' },
  'LRT':  { id: 'LRT',  label: 'LRT',  name: 'Light rail',         mode: 'train', color: PAL.red,     ink: '#fff' },
  'MRT':  { id: 'MRT',  label: 'MRT',  name: 'Mass rail',          mode: 'train', color: PAL.emerald, ink: '#fff' },
  'KTM':  { id: 'KTM',  label: 'KTM',  name: 'Commuter rail',      mode: 'train', color: PAL.cobaltDeep, ink: '#fff' },
};
