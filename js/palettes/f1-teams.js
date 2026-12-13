// Palette set: F1 Teams
// Source: official Formula 1 team liveries & brand guidelines, researched 13 Dec 2026.
// Precision hierarchy: (1) official F1 live-timing / broadcast graphics TeamColour hexes for the
// 2026 grid (F1 live timing via OpenF1 API, every 2026 race Melbourne -> Yas Marina identical);
// (2) team / sponsor brand-guideline hexes (McLaren, Mercedes-AMG Petronas, Aston Martin, Alpine,
// Red Bull Racing, Haas, Audi, Visa, Kick, 7UP, Benetton, Marlboro, Rothmans, Renault); (3) Pantone
// Coated -> sRGB (Pantone Connect) where a livery is specified by PMS (Gulf 284 C / 165 C, JPS 871 C,
// Mild Seven 2925 C / 3005 C, 289 C navies, Cool Gray 3 C / 11 C, 877 C silver, 485 C red).
// 11 current 2026 constructors + 9 iconic historic liveries. Slot 1 = primary identity colour;
// every palette has 5 distinct #RRGGBB colours (min RGB distance >= 40) and a dark/light pair
// (WCAG contrast >= 4.5:1) so every engine renders crisply. colourNames = livery colour roles.
window.GenesisRegisterPaletteSet({
 "id": "f1-teams",
 "name": "F1 Teams",
 "source": "Official F1 2026 timing TeamColours + team/sponsor brand guidelines + Pantone sRGB (researched 13 Dec 2026)",
 "palettes": [
  // McLaren: 2026 MCL40 papaya/anthracite. Papaya #FF8000 = McLaren brand guideline Papaya (PMS 151 C family); greys = McLaren brand Grey / Light grey; F1 2026 timing papaya #F47600 noted (too close to brand Papaya to also include)
  {
   "name": "McLaren",
   "colours": [
    "#FF8000",
    "#000000",
    "#FFFFFF",
    "#7C7C7C",
    "#C9C9C9"
   ],
   "colourNames": [
    "Papaya Orange",
    "Carbon Black",
    "White",
    "Anthracite Grey",
    "Light Grey"
   ]
  },
  // Scuderia Ferrari HP: 2026 SF-26. Red = official F1 2026 timing-tower TeamColour #ED1131; Giallo Modena = Cavallino shield yellow (PMS 803 C); HP Blue = HP brand blue #0096D6
  {
   "name": "Scuderia Ferrari HP",
   "colours": [
    "#ED1131",
    "#FFF200",
    "#0096D6",
    "#000000",
    "#FFFFFF"
   ],
   "colourNames": [
    "Scuderia Red",
    "Giallo Modena",
    "HP Blue",
    "Nero Carbon",
    "Bianco"
   ]
  },
  // Mercedes-AMG Petronas: 2026 W17. Petronas Green #00A19B = brand PMS 3272 C; Silver #788084 = brand PMS 444 C; Turquoise #00D7B6 = official F1 2026 timing TeamColour
  {
   "name": "Mercedes-AMG Petronas",
   "colours": [
    "#00A19B",
    "#000000",
    "#788084",
    "#FFFFFF",
    "#00D7B6"
   ],
   "colourNames": [
    "Petronas Green",
    "Obsidian Black",
    "Silver Arrow",
    "Star White",
    "Petronas Turquoise"
   ]
  },
  // Oracle Red Bull Racing: 2026 RB22. Navy PMS 289 C #001E3C, Red PMS 1788 C #EA1D2D, Yellow PMS 115 C #FCD700 (Red Bull Racing logo codes); Blue #4781D7 = official F1 2026 timing TeamColour; Silver = PMS Cool Gray 3 C #C0BFBF
  {
   "name": "Oracle Red Bull Racing",
   "colours": [
    "#001E3C",
    "#EA1D2D",
    "#FCD700",
    "#4781D7",
    "#C0BFBF"
   ],
   "colourNames": [
    "Matte Racing Navy",
    "Red Bull Red",
    "Sun Yellow",
    "Racing Blue",
    "Silver"
   ]
  },
  // Aston Martin Aramco: 2026 AMR26. Racing Green #00665E + Lime #CEDC00 (livery codes); #229971 = official F1 2026 timing TeamColour
  {
   "name": "Aston Martin Aramco",
   "colours": [
    "#00665E",
    "#CEDC00",
    "#229971",
    "#000000",
    "#FFFFFF"
   ],
   "colourNames": [
    "Aston Martin Racing Green",
    "Lime Essence",
    "AMR Timing Green",
    "Carbon Black",
    "White"
   ]
  },
  // BWT Alpine: 2026 A526. Blue #00A1E8 = official F1 2026 timing TeamColour; BWT Pink #FF87BC = F1 2025 timing (pink livery year); French Blue #005CA9 = Alpine brand blue (PMS 2145 C)
  {
   "name": "BWT Alpine",
   "colours": [
    "#00A1E8",
    "#FF87BC",
    "#005CA9",
    "#000000",
    "#FFFFFF"
   ],
   "colourNames": [
    "Alpine Blue",
    "BWT Pink",
    "French Blue",
    "Carbon Black",
    "White"
   ]
  },
  // Atlassian Williams Racing: 2026 FW48 gloss blue + black with red/white keyline. Blue #1868DB = official F1 2026 timing TeamColour; Sky #64C4FF = F1 2025 timing; Navy #041E42; keyline red = PMS 485 C #DA291C
  {
   "name": "Atlassian Williams Racing",
   "colours": [
    "#1868DB",
    "#041E42",
    "#64C4FF",
    "#DA291C",
    "#FFFFFF"
   ],
   "colourNames": [
    "Williams Gloss Blue",
    "Williams Navy",
    "Sky Blue",
    "Heritage Keyline Red",
    "White"
   ]
  },
  // Visa Cash App Racing Bulls: 2026 VCARB 03 all-white with blue edge. Blue #6C98FF = official F1 2026 timing TeamColour; Visa Blue #1A1F71 = Visa brand; Red = Red Bull PMS 1788 C
  {
   "name": "Visa Cash App Racing Bulls",
   "colours": [
    "#FFFFFF",
    "#6C98FF",
    "#1A1F71",
    "#EA1D2D",
    "#000000"
   ],
   "colourNames": [
    "Racing White",
    "Racing Bulls Blue",
    "Visa Blue",
    "Red Bull Red",
    "Carbon Black"
   ]
  },
  // Haas F1 Team: 2026 VF-26. Red #E6002B = Haas PMS 185 C; Grey #9C9FA2 = official F1 2026 timing TeamColour; Gunmetal = PMS Cool Gray 11 C #53565A
  {
   "name": "Haas F1 Team",
   "colours": [
    "#E6002B",
    "#000000",
    "#9C9FA2",
    "#FFFFFF",
    "#53565A"
   ],
   "colourNames": [
    "Haas Red",
    "Carbon Black",
    "Titanium Grey",
    "Pure White",
    "Gunmetal"
   ]
  },
  // Audi F1 Team: 2026 R26 works livery (Titanium + exposed carbon + Lava Red). Red #F50537 = Audi Red and official F1 2026 timing TeamColour; Titanium #C8CED4; Gunmetal = PMS 7540 C #4B4F54
  {
   "name": "Audi F1 Team",
   "colours": [
    "#C8CED4",
    "#F50537",
    "#000000",
    "#FFFFFF",
    "#4B4F54"
   ],
   "colourNames": [
    "Titanium Silver",
    "Audi Lava Red",
    "Carbon Black",
    "Pure White",
    "Gunmetal"
   ]
  },
  // Cadillac F1 Team: 2026 debut monochrome black/white/silver livery. Silver #909090 = official F1 2026 timing TeamColour; light silver PMS Cool Gray 3 C #C8C9C7; gunmetal PMS Cool Gray 11 C #53565A
  {
   "name": "Cadillac F1 Team",
   "colours": [
    "#000000",
    "#FFFFFF",
    "#909090",
    "#C8C9C7",
    "#53565A"
   ],
   "colourNames": [
    "Cadillac Black",
    "Cadillac White",
    "Cadillac Silver",
    "Satin Platinum",
    "Gunmetal"
   ]
  },
  // Lotus JPS: Lotus 72/79 John Player Special black & gold. Gold = PMS 871 C metallic #84754E; brass #C59955; cream #F1F0D3; charcoal = PMS Black C #2D2926
  {
   "name": "Lotus JPS",
   "colours": [
    "#000000",
    "#84754E",
    "#C59955",
    "#F1F0D3",
    "#2D2926"
   ],
   "colourNames": [
    "JPS Black",
    "JPS Metallic Gold",
    "Brass",
    "Warm Cream",
    "Charcoal"
   ]
  },
  // McLaren Marlboro MP4/4: 1988 MP4/4 Marlboro chevron. Marlboro Red #C80000 + Marlboro Gold #B39330 (logo codes); Honda Silver = PMS 877 C #8A8D8F
  {
   "name": "McLaren Marlboro MP4/4",
   "colours": [
    "#C80000",
    "#FFFFFF",
    "#000000",
    "#B39330",
    "#8A8D8F"
   ],
   "colourNames": [
    "Marlboro Red",
    "Pure White",
    "Carbon Black",
    "Marlboro Gold",
    "Honda Silver"
   ]
  },
  // Williams Rothmans FW16: 1994 FW16 Rothmans. Rothmans logo codes: Blue #210E6F, Brass Gold #C59955, Red #D5172D; Renault engine yellow #FFCC33
  {
   "name": "Williams Rothmans FW16",
   "colours": [
    "#210E6F",
    "#FFFFFF",
    "#C59955",
    "#D5172D",
    "#FFCC33"
   ],
   "colourNames": [
    "Rothmans Royal Blue",
    "Crisp White",
    "Rothmans Gold",
    "Rothmans Red",
    "Renault Yellow"
   ]
  },
  // Jordan 191 7UP: 1991 Jordan 191. 7UP logo codes: Green #00AE44, Dark Green #00452A, Red #E50D03; Royal Blue = PMS 287 C #003087
  {
   "name": "Jordan 191 7UP",
   "colours": [
    "#00AE44",
    "#003087",
    "#FFFFFF",
    "#00452A",
    "#E50D03"
   ],
   "colourNames": [
    "7UP Emerald Green",
    "Royal Blue",
    "Crisp White",
    "7UP Dark Green",
    "7UP Red"
   ]
  },
  // Benetton B194: 1994 B194 Mild Seven. Sky Blue = PMS 2925 C #009CDE; Benetton Green #008860 (brand); Yellow PMS 109 C #FFD100; Red PMS 485 C #DA291C; deep navy PMS 289 C #0C2340 for contrast
  {
   "name": "Benetton B194",
   "colours": [
    "#009CDE",
    "#008860",
    "#FFD100",
    "#DA291C",
    "#0C2340"
   ],
   "colourNames": [
    "Mild Seven Sky Blue",
    "Benetton Green",
    "Benetton Yellow",
    "Racing Red",
    "Deep Navy"
   ]
  },
  // Renault R25: 2005 R25 Mild Seven. Blue PMS 3005 C #0077C8; Renault Yellow #FFCC33 (Renault logo); Navy PMS 289 C #0C2340
  {
   "name": "Renault R25",
   "colours": [
    "#0077C8",
    "#FFCC33",
    "#0C2340",
    "#FFFFFF",
    "#000000"
   ],
   "colourNames": [
    "Mild Seven Blue",
    "Renault Championship Yellow",
    "Renault Navy",
    "White",
    "Carbon Black"
   ]
  },
  // Brawn GP BGP 001: 2009 BGP 001 white with fluoro chartreuse. Fluro #B8FD6E and graphite #20303F (Brawn GP colour theme); black #0A0B0C (Brawn logo); silver PMS 877 C #8A8D8F
  {
   "name": "Brawn GP BGP 001",
   "colours": [
    "#FFFFFF",
    "#B8FD6E",
    "#0A0B0C",
    "#20303F",
    "#8A8D8F"
   ],
   "colourNames": [
    "Pure White",
    "Brawn Fluro Chartreuse",
    "Carbon Black",
    "Graphite",
    "Silver"
   ]
  },
  // Gulf McLaren: Gulf racing livery. Powder Blue PMS 284 C #6CACE4; Marigold Orange PMS 165 C #FF671F; Navy PMS 289 C #0C2340
  {
   "name": "Gulf McLaren",
   "colours": [
    "#6CACE4",
    "#FF671F",
    "#0C2340",
    "#FFFFFF",
    "#000000"
   ],
   "colourNames": [
    "Gulf Powder Blue",
    "Gulf Marigold Orange",
    "Navy",
    "White",
    "Carbon Black"
   ]
  },
  // Stake F1 Team Kick Sauber: 2024-25 C44/C45 Kick fluro. #52E252 = official F1 2024-25 timing TeamColour; #53FC18 = Kick brand green; Stake slate #0F212E
  {
   "name": "Stake F1 Team Kick Sauber",
   "colours": [
    "#52E252",
    "#000000",
    "#FFFFFF",
    "#53FC18",
    "#0F212E"
   ],
   "colourNames": [
    "Kick Fluro Green",
    "Carbon Black",
    "White",
    "Kick Neon",
    "Stake Slate"
   ]
  }
 ]
});
