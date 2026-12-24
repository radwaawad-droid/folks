// The communities folks serves. Each has its own set of sub-areas
// (neighbourhoods / clusters / buildings) shown in the sign-up and profile
// dropdowns. Members only ever see listings, wanted posts and neighbours
// from their own community.
//
// A community's `subAreas` entries may be either:
//   - a plain string  → a single ungrouped option, or
//   - { group, options: [...] } → an optgroup heading with options under it.
//
// To add a community: add an entry here, then insert a matching row in the
// `communities` table in Supabase (see ADD_MOTOR_CITY.sql for the pattern).

export const COMMUNITIES = [
  {
    name: 'Arabian Ranches',
    subAreas: [
      'Al Mahra', 'Al Reem', 'Alma', 'Alvorada', 'Aseel',
      'Golf Homes / Golf Villas', 'Hattan', 'La Avenida', 'Mirador',
      'Mirador La Colección', 'Palmera', 'Polo Homes', 'Saheel',
      'Savannah', 'Terra Nova',
    ],
  },
  {
    name: 'Motor City',
    subAreas: [
      {
        group: 'Uptown Motor City',
        options: [
          'Abbey Crescent', 'Barton House', 'Bennett House', 'Claverton House',
          'Dickens Circus', 'Easton Court', 'Marlowe House', 'Norton Court',
          'Regent House', 'Shakespeare Circus', 'Sherlock Circus', 'Sherlock House',
          'Weston Court', 'Widecombe House', 'Windsor Crescent',
        ],
      },
    ],
  },
]

export const DEFAULT_COMMUNITY = 'Arabian Ranches'

const OTHER = 'Other / not sure'

// Normalise a community's sub-areas to render-ready groups:
// [{ group: string|null, options: string[] }], with the "Other" catch-all
// appended as a final ungrouped option.
export function subAreaGroups(name) {
  const c = COMMUNITIES.find((x) => x.name === name)
  const raw = c ? c.subAreas : []
  const flat = []
  const groups = []
  for (const entry of raw) {
    if (typeof entry === 'string') flat.push(entry)
    else if (entry && entry.options) groups.push({ group: entry.group, options: entry.options })
  }
  const result = []
  if (flat.length) result.push({ group: null, options: flat })
  result.push(...groups)
  result.push({ group: null, options: [OTHER] })
  return result
}

// Flat list of every selectable sub-area value for a community.
export function subAreasFor(name) {
  return subAreaGroups(name).flatMap((g) => g.options)
}

export const COMMUNITY_NAMES = COMMUNITIES.map((c) => c.name)
