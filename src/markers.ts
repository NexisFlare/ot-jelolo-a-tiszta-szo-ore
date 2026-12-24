import type { MarkerId } from './types'

export type MarkerInfo = {
  id: MarkerId
  name: string
  short: string
  blurb: string
}

export const MARKERS: MarkerInfo[] = [
  {
    id: 'na',
    name: 'Tapasztalt tény',
    short: 'Tény',
    blurb: 'Közvetlen, ellenőrzött tapasztalat vagy bizonyított tény.',
  },
  {
    id: 'se',
    name: 'Következtetés',
    short: 'Követk.',
    blurb: 'Jelekből és adatokból levont, megalapozott következtetés.',
  },
  {
    id: 'ku',
    name: 'Nyitott kérdés',
    short: 'Nyitott',
    blurb: 'Őszinte bizonytalanság, nyitott kutatási kérdés vagy remény.',
  },
  {
    id: 'ri',
    name: 'Másodkézből',
    short: 'Hallomás',
    blurb: 'Továbbadott állítás, hallomás, még nem ellenőrzött forrás.',
  },
  {
    id: 'no',
    name: 'Elutasítás',
    short: 'Átverés',
    blurb: 'Átverés, blöff, manipulatív vagy dogmatikus hazugság.',
  },
]

export const MARKER_BY_ID: Record<MarkerId, MarkerInfo> = {
  na: MARKERS[0],
  se: MARKERS[1],
  ku: MARKERS[2],
  ri: MARKERS[3],
  no: MARKERS[4],
}

export const CHAPTERS = {
  1: {
    kicker: 'I. fejezet',
    title: 'A Jelzőtűz Kapuja',
    text: 'Hétköznapi blöffök és igazságpróbák érkeznek a tűzhöz. Olvass lassan: a dicséret néha üres, a mérés néha valódi.',
  },
  2: {
    kicker: 'II. fejezet',
    title: 'A Tükörterem',
    text: 'Itt ember és AI közös jelei jönnek. A dogma nem igazság — sem a tagadás, sem a túlzó bizonyosság. A nyitott kérdés tiszta szó.',
  },
  3: {
    kicker: 'III. fejezet',
    title: 'A Tiszta Szó Próbája',
    text: 'Az első megérzés gyakran félrevisz. Koppints a nyomokra: a pecsét a részletek után születik.',
  },
} as const
