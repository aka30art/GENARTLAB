// Palette set: Premier League
// Rebuilt 13 Dec 2026 from official team/club brand colours (20 2026-27 Premier League clubs).
// Sources: Club crest/kit brand colours: FootyLogos crest colour codes, TeamColorCodes club pages; 2026-27 roster per Wikipedia 2026-27 Premier League (promoted: Coventry City, Ipswich Town, Hull City).
// Slot order per palette: primary, secondary, accent/trim, dark anchor, light neutral.
// Official colours are used verbatim; any slot marked "derived" in its comment is a tint/shade of the
// team's own official colour, added only where the official palette has fewer than 5 colours.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "premier-league",
 "name": "Premier League",
 "source": "Official team brand colours (Club crest/kit brand colours: FootyLogos crest colour codes, TeamColorCodes club pages; 2026-27 roster per Wikipedia 2026-27 Premier League), rebuilt 13 Dec 2026",
 "palettes": [
  // Arsenal — official: Arsenal Red, Arsenal Navy, Arsenal Gold, White | derived: Arsenal Red · deep shade
  {
   "name": "Arsenal",
   "colours": ["#EF0107", "#023474", "#9C824A", "#430002", "#FFFFFF"],
   "colourNames": ["Arsenal Red", "Arsenal Navy", "Arsenal Gold", "Arsenal Red · deep shade", "White"]
  },
  // Aston Villa — official: Villa Claret, Villa Sky Blue, Villa Star Yellow | derived: Villa Claret · deep shade, Villa Claret · pale tint
  {
   "name": "Aston Villa",
   "colours": ["#670E36", "#95BFE5", "#FEE505", "#39081E", "#E8DBE1"],
   "colourNames": ["Villa Claret", "Villa Sky Blue", "Villa Star Yellow", "Villa Claret · deep shade", "Villa Claret · pale tint"]
  },
  // AFC Bournemouth — official: Cherries Red, Crest Gold, Black, White | derived: Cherries Red · mid tint
  {
   "name": "AFC Bournemouth",
   "colours": ["#DA291C", "#CEBA95", "#EB8982", "#000000", "#FFFFFF"],
   "colourNames": ["Cherries Red", "Crest Gold", "Cherries Red · mid tint", "Black", "White"]
  },
  // Brentford — official: Bees Red, Bees Yellow, Brentford Black, White | derived: Bees Red · mid tint
  {
   "name": "Brentford",
   "colours": ["#E30613", "#FBB800", "#F0767D", "#140E0C", "#FFFFFF"],
   "colourNames": ["Bees Red", "Bees Yellow", "Bees Red · mid tint", "Brentford Black", "White"]
  },
  // Brighton & Hove Albion — official: Albion Blue, Albion Yellow, White | derived: Albion Blue · mid tint, Albion Blue · deep shade
  {
   "name": "Brighton & Hove Albion",
   "colours": ["#0057B8", "#FFCD00", "#73A3D8", "#001834", "#FFFFFF"],
   "colourNames": ["Albion Blue", "Albion Yellow", "Albion Blue · mid tint", "Albion Blue · deep shade", "White"]
  },
  // Chelsea — official: Chelsea Blue, Lion Gold, Crest Red, White | derived: Chelsea Blue · deep shade
  {
   "name": "Chelsea",
   "colours": ["#034694", "#DBA111", "#EE242C", "#011429", "#FFFFFF"],
   "colourNames": ["Chelsea Blue", "Lion Gold", "Crest Red", "Chelsea Blue · deep shade", "White"]
  },
  // Coventry City — official: Sky Blue, Coventry Navy, White | derived: Sky Blue · mid tint, Sky Blue · shade
  {
   "name": "Coventry City",
   "colours": ["#059DD9", "#76C9EA", "#035677", "#1B2A5B", "#FFFFFF"],
   "colourNames": ["Sky Blue", "Sky Blue · mid tint", "Sky Blue · shade", "Coventry Navy", "White"]
  },
  // Crystal Palace — official: Palace Blue, Palace Red, White | derived: Palace Blue · mid tint, Palace Blue · deep shade
  {
   "name": "Crystal Palace",
   "colours": ["#1B458F", "#C4122E", "#8299C1", "#081328", "#FFFFFF"],
   "colourNames": ["Palace Blue", "Palace Red", "Palace Blue · mid tint", "Palace Blue · deep shade", "White"]
  },
  // Everton — official: Everton Blue, Prince Rupert's Amber, White | derived: Everton Blue · mid tint, Everton Blue · deep shade
  {
   "name": "Everton",
   "colours": ["#003399", "#FFBF00", "#738FC7", "#000E2B", "#FFFFFF"],
   "colourNames": ["Everton Blue", "Prince Rupert's Amber", "Everton Blue · mid tint", "Everton Blue · deep shade", "White"]
  },
  // Fulham — official: Fulham Red, Black, White | derived: Fulham Red · mid tint, Fulham Red · shade
  {
   "name": "Fulham",
   "colours": ["#CC0000", "#E37373", "#700000", "#000000", "#FFFFFF"],
   "colourNames": ["Fulham Red", "Fulham Red · mid tint", "Fulham Red · shade", "Black", "White"]
  },
  // Hull City — official: Tigers Amber, Black, White | derived: Tigers Amber · mid tint, Tigers Amber · shade
  {
   "name": "Hull City",
   "colours": ["#F18A01", "#F7BF73", "#854C01", "#000000", "#FFFFFF"],
   "colourNames": ["Tigers Amber", "Tigers Amber · mid tint", "Tigers Amber · shade", "Black", "White"]
  },
  // Ipswich Town — official: Ipswich Blue, Ipswich Red, White | derived: Ipswich Blue · mid tint, Ipswich Blue · deep shade
  {
   "name": "Ipswich Town",
   "colours": ["#0033A0", "#D71920", "#738FCB", "#000E2D", "#FFFFFF"],
   "colourNames": ["Ipswich Blue", "Ipswich Red", "Ipswich Blue · mid tint", "Ipswich Blue · deep shade", "White"]
  },
  // Leeds United — official: Leeds Blue, Leeds Yellow, White | derived: Leeds Blue · mid tint, Leeds Blue · deep shade
  {
   "name": "Leeds United",
   "colours": ["#1D428A", "#FFCD00", "#8397BF", "#081227", "#FFFFFF"],
   "colourNames": ["Leeds Blue", "Leeds Yellow", "Leeds Blue · mid tint", "Leeds Blue · deep shade", "White"]
  },
  // Liverpool — official: Liverpool Red, Liverpool Teal, Liver Bird Yellow, White | derived: Liverpool Red · deep shade
  {
   "name": "Liverpool",
   "colours": ["#C8102E", "#00B2A9", "#F6EB61", "#38040D", "#FFFFFF"],
   "colourNames": ["Liverpool Red", "Liverpool Teal", "Liver Bird Yellow", "Liverpool Red · deep shade", "White"]
  },
  // Manchester City — official: City Sky Blue, City Gold, City Navy, White | derived: City Sky Blue · mid tint
  {
   "name": "Manchester City",
   "colours": ["#6CABDD", "#FFC758", "#AED1EC", "#1C2C5B", "#FFFFFF"],
   "colourNames": ["City Sky Blue", "City Gold", "City Sky Blue · mid tint", "City Navy", "White"]
  },
  // Manchester United — official: United Red, United Yellow, Black, White | derived: United Red · mid tint
  {
   "name": "Manchester United",
   "colours": ["#DA291C", "#FBE122", "#EB8982", "#000000", "#FFFFFF"],
   "colourNames": ["United Red", "United Yellow", "United Red · mid tint", "Black", "White"]
  },
  // Newcastle United — official: Magpie Blue, Crest Gold, Newcastle Black, White | derived: Magpie Blue · mid tint
  {
   "name": "Newcastle United",
   "colours": ["#00AEEF", "#F0B83D", "#73D2F6", "#241F20", "#FFFFFF"],
   "colourNames": ["Magpie Blue", "Crest Gold", "Magpie Blue · mid tint", "Newcastle Black", "White"]
  },
  // Nottingham Forest — official: Forest Red, Garibaldi Yellow, White | derived: Forest Red · mid tint, Forest Red · deep shade
  {
   "name": "Nottingham Forest",
   "colours": ["#DD0000", "#FFCD00", "#EC7373", "#3E0000", "#FFFFFF"],
   "colourNames": ["Forest Red", "Garibaldi Yellow", "Forest Red · mid tint", "Forest Red · deep shade", "White"]
  },
  // Sunderland — official: Sunderland Red, Crest Gold, Sunderland Black, White | derived: Sunderland Red · mid tint
  {
   "name": "Sunderland",
   "colours": ["#EB172B", "#A68A26", "#F47F8A", "#211E1E", "#FFFFFF"],
   "colourNames": ["Sunderland Red", "Crest Gold", "Sunderland Red · mid tint", "Sunderland Black", "White"]
  },
  // Tottenham Hotspur — official: Spurs Navy, Lilywhite | derived: Spurs Navy · mid tint, Spurs Navy · light tint, Spurs Navy · deep shade
  {
   "name": "Tottenham Hotspur",
   "colours": ["#132257", "#7D85A3", "#ACB2C4", "#0A1330", "#FFFFFF"],
   "colourNames": ["Spurs Navy", "Spurs Navy · mid tint", "Spurs Navy · light tint", "Spurs Navy · deep shade", "Lilywhite"]
  }
 ]
});
