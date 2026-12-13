// Palette set: NBA Teams
// Rebuilt 13 Dec 2026 from official team/club brand colours (30 franchises).
// Sources: TeamColorCodes NBA HEX table + NBA.com team brand pages (Utah Jazz 2025 Mountain Basketball rebrand; LA Clippers 2024 rebrand).
// Slot order per palette: primary, secondary, accent/trim, dark anchor, light neutral.
// Official colours are used verbatim; any slot marked "derived" in its comment is a tint/shade of the
// team's own official colour, added only where the official palette has fewer than 5 colours.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "nba-teams",
 "name": "NBA Teams",
 "source": "Official team brand colours (TeamColorCodes NBA HEX table + NBA.com team brand pages), rebuilt 13 Dec 2026",
 "palettes": [
  // Atlanta Hawks — official: Hawks Red, Legacy Yellow, Granite Gray | derived: Hawks Red · mid tint, Hawks Red · pale tint
  {
   "name": "Atlanta Hawks",
   "colours": ["#E03A3E", "#FDB927", "#EE9395", "#26282A", "#FAE1E2"],
   "colourNames": ["Hawks Red", "Legacy Yellow", "Hawks Red · mid tint", "Granite Gray", "Hawks Red · pale tint"]
  },
  // Boston Celtics — official: Celtics Green, Celtics Gold, Celtics Brown, Celtics Black, White
  {
   "name": "Boston Celtics",
   "colours": ["#007A33", "#BA9653", "#963821", "#000000", "#FFFFFF"],
   "colourNames": ["Celtics Green", "Celtics Gold", "Celtics Brown", "Celtics Black", "White"]
  },
  // Brooklyn Nets — official: Cool Gray 9, Cool Gray 5, Nets Black, White | derived: Nets Black · soft tint
  {
   "name": "Brooklyn Nets",
   "colours": ["#75787B", "#B1B3B3", "#4D4D4D", "#000000", "#FFFFFF"],
   "colourNames": ["Cool Gray 9", "Cool Gray 5", "Nets Black · soft tint", "Nets Black", "White"]
  },
  // Charlotte Hornets — official: Hornets Purple, Hornets Teal, Cool Gray | derived: Hornets Purple · deep shade, Hornets Purple · pale tint
  {
   "name": "Charlotte Hornets",
   "colours": ["#1D1160", "#00788C", "#A1A1A4", "#100935", "#DDDBE7"],
   "colourNames": ["Hornets Purple", "Hornets Teal", "Cool Gray", "Hornets Purple · deep shade", "Hornets Purple · pale tint"]
  },
  // Chicago Bulls — official: Bulls Red, Black, White | derived: Bulls Red · mid tint, Bulls Red · shade
  {
   "name": "Chicago Bulls",
   "colours": ["#CE1141", "#E47C97", "#710924", "#000000", "#FFFFFF"],
   "colourNames": ["Bulls Red", "Bulls Red · mid tint", "Bulls Red · shade", "Black", "White"]
  },
  // Cleveland Cavaliers — official: Cavaliers Wine, Cavaliers Gold, Cavaliers Navy, Cavaliers Black | derived: Cavaliers Wine · pale tint
  {
   "name": "Cleveland Cavaliers",
   "colours": ["#860038", "#FDBB30", "#041E42", "#000000", "#EDD9E1"],
   "colourNames": ["Cavaliers Wine", "Cavaliers Gold", "Cavaliers Navy", "Cavaliers Black", "Cavaliers Wine · pale tint"]
  },
  // Dallas Mavericks — official: Royal Blue, Navy Blue, Silver, Black | derived: Royal Blue · pale tint
  {
   "name": "Dallas Mavericks",
   "colours": ["#00538C", "#002B5E", "#B8C4CA", "#000000", "#D9E5EE"],
   "colourNames": ["Royal Blue", "Navy Blue", "Silver", "Black", "Royal Blue · pale tint"]
  },
  // Denver Nuggets — official: Midnight Blue, Sunshine Yellow, Flatirons Red | derived: Midnight Blue · deep shade, Midnight Blue · pale tint
  {
   "name": "Denver Nuggets",
   "colours": ["#0E2240", "#FEC524", "#8B2131", "#060E1A", "#DBDEE2"],
   "colourNames": ["Midnight Blue", "Sunshine Yellow", "Flatirons Red", "Midnight Blue · deep shade", "Midnight Blue · pale tint"]
  },
  // Detroit Pistons — official: Pistons Red, Royal Blue, Chrome Gray, Navy | derived: Pistons Red · pale tint
  {
   "name": "Detroit Pistons",
   "colours": ["#C8102E", "#1D42BA", "#BEC0C2", "#002D62", "#F7DBE0"],
   "colourNames": ["Pistons Red", "Royal Blue", "Chrome Gray", "Navy", "Pistons Red · pale tint"]
  },
  // Golden State Warriors — official: Warriors Blue, California Golden Yellow, Slate | derived: Warriors Blue · mid tint, Warriors Blue · pale tint
  {
   "name": "Golden State Warriors",
   "colours": ["#1D428A", "#FFC72C", "#8397BF", "#26282A", "#DDE3ED"],
   "colourNames": ["Warriors Blue", "California Golden Yellow", "Warriors Blue · mid tint", "Slate", "Warriors Blue · pale tint"]
  },
  // Houston Rockets — official: Rockets Red, Silver, Black | derived: Rockets Red · mid tint, Rockets Red · pale tint
  {
   "name": "Houston Rockets",
   "colours": ["#CE1141", "#C4CED4", "#E47C97", "#000000", "#F8DBE3"],
   "colourNames": ["Rockets Red", "Silver", "Rockets Red · mid tint", "Black", "Rockets Red · pale tint"]
  },
  // Indiana Pacers — official: Pacers Blue, Pacers Gold, Silver | derived: Pacers Blue · deep shade, Pacers Blue · pale tint
  {
   "name": "Indiana Pacers",
   "colours": ["#002D62", "#FDBB30", "#BEC0C2", "#001936", "#D9E0E7"],
   "colourNames": ["Pacers Blue", "Pacers Gold", "Silver", "Pacers Blue · deep shade", "Pacers Blue · pale tint"]
  },
  // LA Clippers — official: Naval Blue, Ember Red, Pacific Blue | derived: Naval Blue · deep shade, Naval Blue · pale tint
  {
   "name": "LA Clippers",
   "colours": ["#0C2340", "#C8102E", "#418FDE", "#050E1A", "#DBDEE2"],
   "colourNames": ["Naval Blue", "Ember Red", "Pacific Blue", "Naval Blue · deep shade", "Naval Blue · pale tint"]
  },
  // Los Angeles Lakers — official: Lakers Purple, Lakers Gold, Black | derived: Lakers Purple · mid tint, Lakers Purple · pale tint
  {
   "name": "Los Angeles Lakers",
   "colours": ["#552583", "#FDB927", "#A287BB", "#000000", "#E6DEEC"],
   "colourNames": ["Lakers Purple", "Lakers Gold", "Lakers Purple · mid tint", "Black", "Lakers Purple · pale tint"]
  },
  // Memphis Grizzlies — official: Beale Street Blue, Grizzlies Gold, Smoke Gray, Memphis Midnight Blue | derived: Beale Street Blue · pale tint
  {
   "name": "Memphis Grizzlies",
   "colours": ["#5D76A9", "#F5B112", "#707271", "#12173F", "#E7EAF2"],
   "colourNames": ["Beale Street Blue", "Grizzlies Gold", "Smoke Gray", "Memphis Midnight Blue", "Beale Street Blue · pale tint"]
  },
  // Miami Heat — official: Heat Red, Heat Yellow, Black | derived: Heat Red · mid tint, Heat Red · pale tint
  {
   "name": "Miami Heat",
   "colours": ["#98002E", "#F9A01B", "#C6738C", "#000000", "#F0D9E0"],
   "colourNames": ["Heat Red", "Heat Yellow", "Heat Red · mid tint", "Black", "Heat Red · pale tint"]
  },
  // Milwaukee Bucks — official: Good Land Green, Great Lakes Blue, Black, Cream City Cream | derived: Good Land Green · mid tint
  {
   "name": "Milwaukee Bucks",
   "colours": ["#00471B", "#0077C0", "#739A82", "#000000", "#EEE1C6"],
   "colourNames": ["Good Land Green", "Great Lakes Blue", "Good Land Green · mid tint", "Black", "Cream City Cream"]
  },
  // Minnesota Timberwolves — official: Lake Blue, Aurora Green, Moonlight Grey, Midnight Blue | derived: Lake Blue · pale tint
  {
   "name": "Minnesota Timberwolves",
   "colours": ["#236192", "#78BE20", "#9EA2A2", "#0C2340", "#DEE7EF"],
   "colourNames": ["Lake Blue", "Aurora Green", "Moonlight Grey", "Midnight Blue", "Lake Blue · pale tint"]
  },
  // New Orleans Pelicans — official: Pelicans Navy, Pelicans Red, Pelicans Gold | derived: Pelicans Navy · deep shade, Pelicans Navy · pale tint
  {
   "name": "New Orleans Pelicans",
   "colours": ["#0C2340", "#C8102E", "#85714D", "#050E1A", "#DBDEE2"],
   "colourNames": ["Pelicans Navy", "Pelicans Red", "Pelicans Gold", "Pelicans Navy · deep shade", "Pelicans Navy · pale tint"]
  },
  // New York Knicks — official: Knicks Blue, Knicks Orange, Knicks Silver, Black | derived: Knicks Blue · pale tint
  {
   "name": "New York Knicks",
   "colours": ["#006BB6", "#F58426", "#BEC0C2", "#000000", "#D9E9F4"],
   "colourNames": ["Knicks Blue", "Knicks Orange", "Knicks Silver", "Black", "Knicks Blue · pale tint"]
  },
  // Oklahoma City Thunder — official: Thunder Blue, Sunset Orange, Thunder Yellow, Thunder Navy | derived: Thunder Blue · pale tint
  {
   "name": "Oklahoma City Thunder",
   "colours": ["#007AC1", "#EF3B24", "#FDBB30", "#002D62", "#D9EBF6"],
   "colourNames": ["Thunder Blue", "Sunset Orange", "Thunder Yellow", "Thunder Navy", "Thunder Blue · pale tint"]
  },
  // Orlando Magic — official: Magic Blue, Silver, Black | derived: Magic Blue · mid tint, Magic Blue · pale tint
  {
   "name": "Orlando Magic",
   "colours": ["#0077C0", "#C4CED4", "#73B4DC", "#000000", "#D9EBF6"],
   "colourNames": ["Magic Blue", "Silver", "Magic Blue · mid tint", "Black", "Magic Blue · pale tint"]
  },
  // Philadelphia 76ers — official: 76ers Blue, 76ers Red, Silver, Navy | derived: 76ers Blue · pale tint
  {
   "name": "Philadelphia 76ers",
   "colours": ["#006BB6", "#ED174C", "#C4CED4", "#002B5C", "#D9E9F4"],
   "colourNames": ["76ers Blue", "76ers Red", "Silver", "Navy", "76ers Blue · pale tint"]
  },
  // Phoenix Suns — official: Suns Purple, Suns Orange, Suns Yellow, Black | derived: Suns Purple · pale tint
  {
   "name": "Phoenix Suns",
   "colours": ["#1D1160", "#E56020", "#F9AD1B", "#000000", "#DDDBE7"],
   "colourNames": ["Suns Purple", "Suns Orange", "Suns Yellow", "Black", "Suns Purple · pale tint"]
  },
  // Portland Trail Blazers — official: Trail Blazers Red, Black, White | derived: Trail Blazers Red · mid tint, Trail Blazers Red · shade
  {
   "name": "Portland Trail Blazers",
   "colours": ["#E03A3E", "#EE9395", "#7B2022", "#000000", "#FFFFFF"],
   "colourNames": ["Trail Blazers Red", "Trail Blazers Red · mid tint", "Trail Blazers Red · shade", "Black", "White"]
  },
  // Sacramento Kings — official: Kings Purple, Slate Gray, Black | derived: Kings Purple · mid tint, Kings Purple · pale tint
  {
   "name": "Sacramento Kings",
   "colours": ["#5A2D81", "#63727A", "#A48CBA", "#000000", "#E6E0EC"],
   "colourNames": ["Kings Purple", "Slate Gray", "Kings Purple · mid tint", "Black", "Kings Purple · pale tint"]
  },
  // San Antonio Spurs — official: Spurs Silver, Black, White | derived: Spurs Silver · mid tint, Spurs Silver · shade
  {
   "name": "San Antonio Spurs",
   "colours": ["#C4CED4", "#DFE4E7", "#6C7175", "#000000", "#FFFFFF"],
   "colourNames": ["Spurs Silver", "Spurs Silver · mid tint", "Spurs Silver · shade", "Black", "White"]
  },
  // Toronto Raptors — official: Raptors Red, Raptors Gold, Cool Gray, Black | derived: Raptors Red · pale tint
  {
   "name": "Toronto Raptors",
   "colours": ["#CE1141", "#B4975A", "#A1A1A4", "#000000", "#F8DBE3"],
   "colourNames": ["Raptors Red", "Raptors Gold", "Cool Gray", "Black", "Raptors Red · pale tint"]
  },
  // Utah Jazz — official: Mountain Purple, Sky Blue, Midnight Black, Gray | derived: Mountain Purple · mid tint
  {
   "name": "Utah Jazz",
   "colours": ["#4E008E", "#79A3DC", "#9E73C1", "#000000", "#E5E8E6"],
   "colourNames": ["Mountain Purple", "Sky Blue", "Mountain Purple · mid tint", "Midnight Black", "Gray"]
  },
  // Washington Wizards — official: Wizards Navy, Wizards Red, Silver | derived: Wizards Navy · deep shade, Wizards Navy · pale tint
  {
   "name": "Washington Wizards",
   "colours": ["#002B5C", "#E31837", "#C4CED4", "#001833", "#E6EAEF"],
   "colourNames": ["Wizards Navy", "Wizards Red", "Silver", "Wizards Navy · deep shade", "Wizards Navy · pale tint"]
  }
 ]
});
