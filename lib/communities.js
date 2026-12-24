// The communities folks serves. Each has its own set of sub-areas
// (neighbourhoods / clusters) shown in the sign-up and profile dropdowns.
//
// To add a community: add an entry here, then run ADD_MOTOR_CITY.sql-style
// insert so a matching row exists in the `communities` table in Supabase.
// Members only ever see listings, wanted posts and neighbours from their
// own community.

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
    // Placeholder starter list — replace with the real Motor City
    // clusters/buildings.
    subAreas: [
      'Uptown Motor City', 'Green Community Motor City', 'Dubai Autodrome',
    ],
  },
]

export const DEFAULT_COMMUNITY = 'Arabian Ranches'

const OTHER = 'Other / not sure'

// Sub-area options for a community name, always ending in the "Other" catch-all.
export function subAreasFor(name) {
  const c = COMMUNITIES.find((x) => x.name === name)
  return [...(c ? c.subAreas : []), OTHER]
}

export const COMMUNITY_NAMES = COMMUNITIES.map((c) => c.name)
