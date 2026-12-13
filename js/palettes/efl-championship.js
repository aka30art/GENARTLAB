// Palette set: EFL Championship
// Rebuilt 13 Dec 2026 from official team/club brand colours (24 2026-27 EFL Championship clubs).
// Sources: Club crest/kit colours: TeamColorCodes & FootyLogos club colour codes where available, otherwise club crest Pantone references; 2026-27 roster per Wikipedia 2026-27 EFL Championship (relegated from PL: West Ham United, Burnley, Wolverhampton Wanderers; promoted from League One: Lincoln City, Cardiff City, Bolton Wanderers).
// Slot order per palette: primary, secondary, accent/trim, dark anchor, light neutral.
// Official colours are used verbatim; any slot marked "derived" in its comment is a tint/shade of the
// team's own official colour, added only where the official palette has fewer than 5 colours.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "efl-championship",
 "name": "EFL Championship",
 "source": "Official team brand colours (Club crest/kit colours: TeamColorCodes & FootyLogos club colour codes where available, otherwise club crest Pantone references; 2026-27 roster per Wikipedia 2026-27 EFL Championship), rebuilt 13 Dec 2026",
 "palettes": [
  // Birmingham City — official: Blues Royal Blue, Globe Black, White | derived: Blues Royal Blue · mid tint, Blues Royal Blue · shade
  {
   "name": "Birmingham City",
   "colours": ["#0033A0", "#738FCB", "#001C58", "#000000", "#FFFFFF"],
   "colourNames": ["Blues Royal Blue", "Blues Royal Blue · mid tint", "Blues Royal Blue · shade", "Globe Black", "White"]
  },
  // Blackburn Rovers — official: Rovers Blue, Lancashire Rose Red, White | derived: Rovers Blue · mid tint, Rovers Blue · deep shade
  {
   "name": "Blackburn Rovers",
   "colours": ["#009EE0", "#E3001B", "#73CAEE", "#002C3F", "#FFFFFF"],
   "colourNames": ["Rovers Blue", "Lancashire Rose Red", "Rovers Blue · mid tint", "Rovers Blue · deep shade", "White"]
  },
  // Bolton Wanderers — official: Trotters Navy, Bolton Red, White | derived: Trotters Navy · mid tint, Trotters Navy · deep shade
  {
   "name": "Bolton Wanderers",
   "colours": ["#263C7E", "#D50032", "#8894B8", "#0B1123", "#FFFFFF"],
   "colourNames": ["Trotters Navy", "Bolton Red", "Trotters Navy · mid tint", "Trotters Navy · deep shade", "White"]
  },
  // Bristol City — official: Robins Red, Black, White | derived: Robins Red · mid tint, Robins Red · shade
  {
   "name": "Bristol City",
   "colours": ["#E21A23", "#EF8186", "#7C0E13", "#000000", "#FFFFFF"],
   "colourNames": ["Robins Red", "Robins Red · mid tint", "Robins Red · shade", "Black", "White"]
  },
  // Burnley — official: Burnley Claret, Burnley Sky Blue, Crest Yellow, White | derived: Burnley Claret · deep shade
  {
   "name": "Burnley",
   "colours": ["#630F33", "#97D9F5", "#F5F014", "#36081C", "#FFFFFF"],
   "colourNames": ["Burnley Claret", "Burnley Sky Blue", "Crest Yellow", "Burnley Claret · deep shade", "White"]
  },
  // Cardiff City — official: Bluebirds Blue, Dragon Red, White | derived: Bluebirds Blue · mid tint, Bluebirds Blue · deep shade
  {
   "name": "Cardiff City",
   "colours": ["#0070B5", "#D11524", "#73B0D6", "#001F33", "#FFFFFF"],
   "colourNames": ["Bluebirds Blue", "Dragon Red", "Bluebirds Blue · mid tint", "Bluebirds Blue · deep shade", "White"]
  },
  // Charlton Athletic — official: Addicks Red, Black, White | derived: Addicks Red · mid tint, Addicks Red · shade
  {
   "name": "Charlton Athletic",
   "colours": ["#D4021D", "#E77483", "#750110", "#000000", "#FFFFFF"],
   "colourNames": ["Addicks Red", "Addicks Red · mid tint", "Addicks Red · shade", "Black", "White"]
  },
  // Derby County — official: Pride Park Gray, Rams Black, White | derived: Rams Black · mid tint, Rams Black · light tint
  {
   "name": "Derby County",
   "colours": ["#8C8C8C", "#737373", "#A6A6A6", "#000000", "#FFFFFF"],
   "colourNames": ["Pride Park Gray", "Rams Black · mid tint", "Rams Black · light tint", "Rams Black", "White"]
  },
  // Lincoln City — official: Imps Red, Imps Black, White | derived: Imps Red · mid tint, Imps Red · shade
  {
   "name": "Lincoln City",
   "colours": ["#DA1F26", "#EB8488", "#781115", "#000000", "#FFFFFF"],
   "colourNames": ["Imps Red", "Imps Red · mid tint", "Imps Red · shade", "Imps Black", "White"]
  },
  // Middlesbrough — official: Boro Red, Black, White | derived: Boro Red · mid tint, Boro Red · shade
  {
   "name": "Middlesbrough",
   "colours": ["#DE1B22", "#ED8285", "#7A0F13", "#000000", "#FFFFFF"],
   "colourNames": ["Boro Red", "Boro Red · mid tint", "Boro Red · shade", "Black", "White"]
  },
  // Millwall — official: Lions Navy, White | derived: Lions Navy · mid tint, Lions Navy · light tint, Lions Navy · deep shade
  {
   "name": "Millwall",
   "colours": ["#001D5E", "#7383A6", "#A6B0C7", "#001034", "#FFFFFF"],
   "colourNames": ["Lions Navy", "Lions Navy · mid tint", "Lions Navy · light tint", "Lions Navy · deep shade", "White"]
  },
  // Norwich City — official: Canary Yellow, Canary Green, White | derived: Canary Yellow · mid tint, Canary Yellow · deep shade
  {
   "name": "Norwich City",
   "colours": ["#FFF01C", "#00A650", "#FFF782", "#333006", "#FFFFFF"],
   "colourNames": ["Canary Yellow", "Canary Green", "Canary Yellow · mid tint", "Canary Yellow · deep shade", "White"]
  },
  // Portsmouth — official: Pompey Blue, Star Gold, Pompey Red, White | derived: Pompey Blue · deep shade
  {
   "name": "Portsmouth",
   "colours": ["#001489", "#FFC72C", "#D50032", "#000B4B", "#FFFFFF"],
   "colourNames": ["Pompey Blue", "Star Gold", "Pompey Red", "Pompey Blue · deep shade", "White"]
  },
  // Preston North End — official: PNE Blue, PNE Navy, White | derived: PNE Blue · mid tint, PNE Blue · light tint
  {
   "name": "Preston North End",
   "colours": ["#0072BA", "#73B1D9", "#A6CEE7", "#002156", "#FFFFFF"],
   "colourNames": ["PNE Blue", "PNE Blue · mid tint", "PNE Blue · light tint", "PNE Navy", "White"]
  },
  // Queens Park Rangers — official: QPR Blue, White | derived: QPR Blue · mid tint, QPR Blue · shade, QPR Blue · deep shade
  {
   "name": "Queens Park Rangers",
   "colours": ["#1D5BA4", "#83A5CD", "#10325A", "#08192E", "#FFFFFF"],
   "colourNames": ["QPR Blue", "QPR Blue · mid tint", "QPR Blue · shade", "QPR Blue · deep shade", "White"]
  },
  // Sheffield United — official: Blades Red, Black, White | derived: Blades Red · mid tint, Blades Red · shade
  {
   "name": "Sheffield United",
   "colours": ["#EE2737", "#F68891", "#83151E", "#000000", "#FFFFFF"],
   "colourNames": ["Blades Red", "Blades Red · mid tint", "Blades Red · shade", "Black", "White"]
  },
  // Southampton — official: Saints Red, Halo Yellow, Saints Black, White | derived: Saints Red · mid tint
  {
   "name": "Southampton",
   "colours": ["#D71920", "#FFC20E", "#E98184", "#130C0E", "#FFFFFF"],
   "colourNames": ["Saints Red", "Halo Yellow", "Saints Red · mid tint", "Saints Black", "White"]
  },
  // Stoke City — official: Potters Red, Black, White | derived: Potters Red · mid tint, Potters Red · shade
  {
   "name": "Stoke City",
   "colours": ["#E2231A", "#EF8681", "#7C130E", "#000000", "#FFFFFF"],
   "colourNames": ["Potters Red", "Potters Red · mid tint", "Potters Red · shade", "Black", "White"]
  },
  // Swansea City — official: Crest Gold, Swans Black, Swans White | derived: Crest Gold · mid tint, Crest Gold · shade
  {
   "name": "Swansea City",
   "colours": ["#C5A25A", "#DFCCA4", "#6C5932", "#000000", "#FFFFFF"],
   "colourNames": ["Crest Gold", "Crest Gold · mid tint", "Crest Gold · shade", "Swans Black", "Swans White"]
  },
  // Watford — official: Hornets Yellow, Hornets Red, Black | derived: Hornets Yellow · mid tint, Hornets Yellow · pale tint
  {
   "name": "Watford",
   "colours": ["#FBEE23", "#ED2127", "#FDF686", "#000000", "#FEFCDE"],
   "colourNames": ["Hornets Yellow", "Hornets Red", "Hornets Yellow · mid tint", "Black", "Hornets Yellow · pale tint"]
  },
  // West Bromwich Albion — official: Baggies Navy, Throstle Green, White | derived: Baggies Navy · mid tint, Baggies Navy · deep shade
  {
   "name": "West Bromwich Albion",
   "colours": ["#122F67", "#00843D", "#7D8DAB", "#0A1A39", "#FFFFFF"],
   "colourNames": ["Baggies Navy", "Throstle Green", "Baggies Navy · mid tint", "Baggies Navy · deep shade", "White"]
  },
  // West Ham United — official: Hammers Claret, Hammers Sky Blue, Crest Gold, White | derived: Hammers Claret · deep shade
  {
   "name": "West Ham United",
   "colours": ["#7A263A", "#1BB1E7", "#F3D459", "#220B10", "#FFFFFF"],
   "colourNames": ["Hammers Claret", "Hammers Sky Blue", "Crest Gold", "Hammers Claret · deep shade", "White"]
  },
  // Wolverhampton Wanderers — official: Old Gold, Wolves Black, White | derived: Old Gold · mid tint, Old Gold · shade
  {
   "name": "Wolverhampton Wanderers",
   "colours": ["#FDB913", "#FED97D", "#8B660A", "#231F20", "#FFFFFF"],
   "colourNames": ["Old Gold", "Old Gold · mid tint", "Old Gold · shade", "Wolves Black", "White"]
  },
  // Wrexham — official: Wrexham Red, Dragon Green, Crest Gold, White | derived: Wrexham Red · deep shade
  {
   "name": "Wrexham",
   "colours": ["#D6001C", "#00843D", "#FDE62F", "#3C0008", "#FFFFFF"],
   "colourNames": ["Wrexham Red", "Dragon Green", "Crest Gold", "Wrexham Red · deep shade", "White"]
  }
 ]
});
