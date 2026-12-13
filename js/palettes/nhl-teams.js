// Palette set: NHL Teams
// Rebuilt 13 Dec 2026 from official team/club brand colours (32 franchises).
// Sources: TeamColorCodes / SportsTeamColorCodes NHL colour codes + NHL.com brand releases (Utah Mammoth permanent identity, May 2025).
// Slot order per palette: primary, secondary, accent/trim, dark anchor, light neutral.
// Official colours are used verbatim; any slot marked "derived" in its comment is a tint/shade of the
// team's own official colour, added only where the official palette has fewer than 5 colours.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "nhl-teams",
 "name": "NHL Teams",
 "source": "Official team brand colours (TeamColorCodes / SportsTeamColorCodes NHL colour codes + NHL.com brand releases), rebuilt 13 Dec 2026",
 "palettes": [
  // Anaheim Ducks — official: Ducks Orange, Gold, Silver, Black | derived: Ducks Orange · pale tint
  {
   "name": "Anaheim Ducks",
   "colours": ["#F47A38", "#B9975B", "#C1C6C8", "#000000", "#FDEBE1"],
   "colourNames": ["Ducks Orange", "Gold", "Silver", "Black", "Ducks Orange · pale tint"]
  },
  // Boston Bruins — official: Bruins Gold, Black, White | derived: Bruins Gold · mid tint, Bruins Gold · shade
  {
   "name": "Boston Bruins",
   "colours": ["#FFB81C", "#FFD882", "#8C650F", "#000000", "#FFFFFF"],
   "colourNames": ["Bruins Gold", "Bruins Gold · mid tint", "Bruins Gold · shade", "Black", "White"]
  },
  // Buffalo Sabres — official: Sabres Navy, Sabres Gold, Silver | derived: Sabres Navy · deep shade, Sabres Navy · pale tint
  {
   "name": "Buffalo Sabres",
   "colours": ["#002654", "#FCB514", "#ADAFAA", "#00152E", "#D9DEE5"],
   "colourNames": ["Sabres Navy", "Sabres Gold", "Silver", "Sabres Navy · deep shade", "Sabres Navy · pale tint"]
  },
  // Calgary Flames — official: Flames Red, Flames Gold, Black | derived: Flames Red · mid tint, Flames Red · pale tint
  {
   "name": "Calgary Flames",
   "colours": ["#C8102E", "#F1BE48", "#E17C8C", "#111111", "#F7DBE0"],
   "colourNames": ["Flames Red", "Flames Gold", "Flames Red · mid tint", "Black", "Flames Red · pale tint"]
  },
  // Carolina Hurricanes — official: Hurricanes Red, Silver, Black | derived: Hurricanes Red · mid tint, Hurricanes Red · pale tint
  {
   "name": "Carolina Hurricanes",
   "colours": ["#CC0000", "#A2AAAD", "#E37373", "#000000", "#F7D9D9"],
   "colourNames": ["Hurricanes Red", "Silver", "Hurricanes Red · mid tint", "Black", "Hurricanes Red · pale tint"]
  },
  // Chicago Blackhawks — official: Blackhawks Red, Gold, Orange, Black | derived: Blackhawks Red · pale tint
  {
   "name": "Chicago Blackhawks",
   "colours": ["#CF0A2C", "#FFD100", "#FF671B", "#000000", "#F8DADF"],
   "colourNames": ["Blackhawks Red", "Gold", "Orange", "Black", "Blackhawks Red · pale tint"]
  },
  // Colorado Avalanche — official: Avalanche Burgundy, Avalanche Blue, Silver, Black | derived: Avalanche Burgundy · pale tint
  {
   "name": "Colorado Avalanche",
   "colours": ["#6F263D", "#236192", "#A2AAAD", "#000000", "#E9DEE2"],
   "colourNames": ["Avalanche Burgundy", "Avalanche Blue", "Silver", "Black", "Avalanche Burgundy · pale tint"]
  },
  // Columbus Blue Jackets — official: Union Blue, Goal Red, Capital Silver | derived: Union Blue · deep shade, Union Blue · pale tint
  {
   "name": "Columbus Blue Jackets",
   "colours": ["#002654", "#CE1126", "#A4A9AD", "#00152E", "#D9DEE5"],
   "colourNames": ["Union Blue", "Goal Red", "Capital Silver", "Union Blue · deep shade", "Union Blue · pale tint"]
  },
  // Dallas Stars — official: Victory Green, Silver, Black | derived: Victory Green · mid tint, Victory Green · pale tint
  {
   "name": "Dallas Stars",
   "colours": ["#006847", "#8F8F8C", "#73AC9A", "#111111", "#D9E8E3"],
   "colourNames": ["Victory Green", "Silver", "Victory Green · mid tint", "Black", "Victory Green · pale tint"]
  },
  // Detroit Red Wings — official: Red Wings Red, White | derived: Red Wings Red · mid tint, Red Wings Red · shade, Red Wings Red · deep shade
  {
   "name": "Detroit Red Wings",
   "colours": ["#CE1126", "#E47C88", "#710915", "#3A050B", "#FFFFFF"],
   "colourNames": ["Red Wings Red", "Red Wings Red · mid tint", "Red Wings Red · shade", "Red Wings Red · deep shade", "White"]
  },
  // Edmonton Oilers — official: Oilers Orange, Oilers Royal Blue, White | derived: Oilers Orange · mid tint, Oilers Orange · shade
  {
   "name": "Edmonton Oilers",
   "colours": ["#FF4C00", "#FF9D73", "#8C2A00", "#041E42", "#FFFFFF"],
   "colourNames": ["Oilers Orange", "Oilers Orange · mid tint", "Oilers Orange · shade", "Oilers Royal Blue", "White"]
  },
  // Florida Panthers — official: Panthers Red, Panthers Gold, Panthers Navy | derived: Panthers Red · mid tint, Panthers Red · pale tint
  {
   "name": "Florida Panthers",
   "colours": ["#C8102E", "#B9975B", "#E17C8C", "#041E42", "#F7DBE0"],
   "colourNames": ["Panthers Red", "Panthers Gold", "Panthers Red · mid tint", "Panthers Navy", "Panthers Red · pale tint"]
  },
  // Los Angeles Kings — official: Kings Silver, Kings Black, White | derived: Kings Silver · mid tint, Kings Silver · shade
  {
   "name": "Los Angeles Kings",
   "colours": ["#A2AAAD", "#CCD0D2", "#595E5F", "#111111", "#FFFFFF"],
   "colourNames": ["Kings Silver", "Kings Silver · mid tint", "Kings Silver · shade", "Kings Black", "White"]
  },
  // Minnesota Wild — official: Forest Green, Iron Range Red, Harvest Gold | derived: Forest Green · deep shade, Forest Green · pale tint
  {
   "name": "Minnesota Wild",
   "colours": ["#154734", "#A6192E", "#EAAA00", "#06140F", "#DCE3E1"],
   "colourNames": ["Forest Green", "Iron Range Red", "Harvest Gold", "Forest Green · deep shade", "Forest Green · pale tint"]
  },
  // Montreal Canadiens — official: Canadiens Red, Canadiens Blue, White | derived: Canadiens Red · mid tint, Canadiens Red · shade
  {
   "name": "Montreal Canadiens",
   "colours": ["#AF1E2D", "#D3838C", "#601119", "#192168", "#FFFFFF"],
   "colourNames": ["Canadiens Red", "Canadiens Red · mid tint", "Canadiens Red · shade", "Canadiens Blue", "White"]
  },
  // Nashville Predators — official: Predators Gold, Predators Navy, White | derived: Predators Gold · mid tint, Predators Gold · shade
  {
   "name": "Nashville Predators",
   "colours": ["#FFB81C", "#FFD882", "#8C650F", "#041E42", "#FFFFFF"],
   "colourNames": ["Predators Gold", "Predators Gold · mid tint", "Predators Gold · shade", "Predators Navy", "White"]
  },
  // New Jersey Devils — official: Devils Red, Black, White | derived: Devils Red · mid tint, Devils Red · shade
  {
   "name": "New Jersey Devils",
   "colours": ["#CE1126", "#E47C88", "#710915", "#000000", "#FFFFFF"],
   "colourNames": ["Devils Red", "Devils Red · mid tint", "Devils Red · shade", "Black", "White"]
  },
  // New York Islanders — official: Islanders Royal Blue, Islanders Orange, White | derived: Islanders Royal Blue · mid tint, Islanders Royal Blue · deep shade
  {
   "name": "New York Islanders",
   "colours": ["#00539B", "#F47D30", "#73A0C8", "#00172B", "#FFFFFF"],
   "colourNames": ["Islanders Royal Blue", "Islanders Orange", "Islanders Royal Blue · mid tint", "Islanders Royal Blue · deep shade", "White"]
  },
  // New York Rangers — official: Rangers Blue, Rangers Red, White | derived: Rangers Blue · mid tint, Rangers Blue · deep shade
  {
   "name": "New York Rangers",
   "colours": ["#0038A8", "#CE1126", "#7392CF", "#00102F", "#FFFFFF"],
   "colourNames": ["Rangers Blue", "Rangers Red", "Rangers Blue · mid tint", "Rangers Blue · deep shade", "White"]
  },
  // Ottawa Senators — official: Senators Red, Senators Gold, Black | derived: Senators Red · mid tint, Senators Red · pale tint
  {
   "name": "Ottawa Senators",
   "colours": ["#C52032", "#C2912C", "#DF848E", "#000000", "#F6DEE0"],
   "colourNames": ["Senators Red", "Senators Gold", "Senators Red · mid tint", "Black", "Senators Red · pale tint"]
  },
  // Philadelphia Flyers — official: Flyers Orange, Black, White | derived: Flyers Orange · mid tint, Flyers Orange · shade
  {
   "name": "Philadelphia Flyers",
   "colours": ["#F74902", "#FB9B74", "#882801", "#000000", "#FFFFFF"],
   "colourNames": ["Flyers Orange", "Flyers Orange · mid tint", "Flyers Orange · shade", "Black", "White"]
  },
  // Pittsburgh Penguins — official: Penguins Gold, Black, White | derived: Penguins Gold · mid tint, Penguins Gold · shade
  {
   "name": "Pittsburgh Penguins",
   "colours": ["#FCB514", "#FDD67E", "#8B640B", "#000000", "#FFFFFF"],
   "colourNames": ["Penguins Gold", "Penguins Gold · mid tint", "Penguins Gold · shade", "Black", "White"]
  },
  // San Jose Sharks — official: Deep Pacific Teal, Burnt Orange, Black | derived: Deep Pacific Teal · mid tint, Deep Pacific Teal · pale tint
  {
   "name": "San Jose Sharks",
   "colours": ["#006D75", "#EA7200", "#73AFB3", "#000000", "#D9E9EA"],
   "colourNames": ["Deep Pacific Teal", "Burnt Orange", "Deep Pacific Teal · mid tint", "Black", "Deep Pacific Teal · pale tint"]
  },
  // Seattle Kraken — official: Ice Blue, Shadow Blue, Red Alert, Deep Sea Blue | derived: Ice Blue · pale tint
  {
   "name": "Seattle Kraken",
   "colours": ["#99D9D9", "#68A2B9", "#E9072B", "#001628", "#F0F9F9"],
   "colourNames": ["Ice Blue", "Shadow Blue", "Red Alert", "Deep Sea Blue", "Ice Blue · pale tint"]
  },
  // St. Louis Blues — official: Blues Blue, Blues Gold, Blues Navy | derived: Blues Blue · mid tint, Blues Blue · pale tint
  {
   "name": "St. Louis Blues",
   "colours": ["#002F87", "#FCB514", "#738DBD", "#041E42", "#D9E0ED"],
   "colourNames": ["Blues Blue", "Blues Gold", "Blues Blue · mid tint", "Blues Navy", "Blues Blue · pale tint"]
  },
  // Tampa Bay Lightning — official: Lightning Blue, Black, White | derived: Lightning Blue · mid tint, Lightning Blue · shade
  {
   "name": "Tampa Bay Lightning",
   "colours": ["#002868", "#7389AC", "#001639", "#000000", "#FFFFFF"],
   "colourNames": ["Lightning Blue", "Lightning Blue · mid tint", "Lightning Blue · shade", "Black", "White"]
  },
  // Toronto Maple Leafs — official: Leafs Blue, White | derived: Leafs Blue · mid tint, Leafs Blue · light tint, Leafs Blue · deep shade
  {
   "name": "Toronto Maple Leafs",
   "colours": ["#00205B", "#7384A5", "#A6B1C6", "#001232", "#FFFFFF"],
   "colourNames": ["Leafs Blue", "Leafs Blue · mid tint", "Leafs Blue · light tint", "Leafs Blue · deep shade", "White"]
  },
  // Utah Mammoth — official: Mountain Blue, Rock Black, Salt White | derived: Mountain Blue · mid tint, Mountain Blue · shade
  {
   "name": "Utah Mammoth",
   "colours": ["#6CACE4", "#AED1F0", "#3B5F7D", "#000000", "#FFFFFF"],
   "colourNames": ["Mountain Blue", "Mountain Blue · mid tint", "Mountain Blue · shade", "Rock Black", "Salt White"]
  },
  // Vancouver Canucks — official: Canucks Blue, Canucks Green, Canucks Gray, Canucks Deep Navy | derived: Canucks Blue · pale tint
  {
   "name": "Vancouver Canucks",
   "colours": ["#00205B", "#00843D", "#99999A", "#041C2C", "#D9DEE6"],
   "colourNames": ["Canucks Blue", "Canucks Green", "Canucks Gray", "Canucks Deep Navy", "Canucks Blue · pale tint"]
  },
  // Vegas Golden Knights — official: Vegas Gold, Steel Gray, Red, Black | derived: Vegas Gold · pale tint
  {
   "name": "Vegas Golden Knights",
   "colours": ["#B4975A", "#333F42", "#C8102E", "#000000", "#F4EFE6"],
   "colourNames": ["Vegas Gold", "Steel Gray", "Red", "Black", "Vegas Gold · pale tint"]
  },
  // Washington Capitals — official: Capitals Red, Capitals Navy, White | derived: Capitals Red · mid tint, Capitals Red · shade
  {
   "name": "Washington Capitals",
   "colours": ["#C8102E", "#E17C8C", "#6E0919", "#041E42", "#FFFFFF"],
   "colourNames": ["Capitals Red", "Capitals Red · mid tint", "Capitals Red · shade", "Capitals Navy", "White"]
  },
  // Winnipeg Jets — official: Aviator Blue, Jets Red, Jets Silver, Polar Night Blue | derived: Aviator Blue · pale tint
  {
   "name": "Winnipeg Jets",
   "colours": ["#004C97", "#AC162C", "#8E9090", "#041E42", "#D9E4EF"],
   "colourNames": ["Aviator Blue", "Jets Red", "Jets Silver", "Polar Night Blue", "Aviator Blue · pale tint"]
  }
 ]
});
