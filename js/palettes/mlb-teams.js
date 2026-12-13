// Palette set: MLB Teams
// Rebuilt 13 Dec 2026 from official team/club brand colours (30 franchises).
// Sources: TeamColorCodes MLB HEX table (club brand colours).
// Slot order per palette: primary, secondary, accent/trim, dark anchor, light neutral.
// Official colours are used verbatim; any slot marked "derived" in its comment is a tint/shade of the
// team's own official colour, added only where the official palette has fewer than 5 colours.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "mlb-teams",
 "name": "MLB Teams",
 "source": "Official team brand colours (TeamColorCodes MLB HEX table), rebuilt 13 Dec 2026",
 "palettes": [
  // Arizona Diamondbacks — official: Sedona Red, Sonoran Sand, Teal, Black, White
  {
   "name": "Arizona Diamondbacks",
   "colours": ["#A71930", "#E3D4AD", "#30CED8", "#000000", "#FFFFFF"],
   "colourNames": ["Sedona Red", "Sonoran Sand", "Teal", "Black", "White"]
  },
  // Athletics — official: Kelly Green, Athletics Gold, Gray, White | derived: Kelly Green · deep shade
  {
   "name": "Athletics",
   "colours": ["#003831", "#EFB21E", "#A2AAAD", "#001614", "#FFFFFF"],
   "colourNames": ["Kelly Green", "Athletics Gold", "Gray", "Kelly Green · deep shade", "White"]
  },
  // Atlanta Braves — official: Braves Scarlet, Braves Yellow, Braves Navy, White | derived: Braves Scarlet · mid tint
  {
   "name": "Atlanta Braves",
   "colours": ["#CE1141", "#EAAA00", "#E47C97", "#13274F", "#FFFFFF"],
   "colourNames": ["Braves Scarlet", "Braves Yellow", "Braves Scarlet · mid tint", "Braves Navy", "White"]
  },
  // Baltimore Orioles — official: Orioles Orange, Black, White | derived: Orioles Orange · mid tint, Orioles Orange · shade
  {
   "name": "Baltimore Orioles",
   "colours": ["#DF4601", "#ED9973", "#7B2701", "#000000", "#FFFFFF"],
   "colourNames": ["Orioles Orange", "Orioles Orange · mid tint", "Orioles Orange · shade", "Black", "White"]
  },
  // Boston Red Sox — official: Red Sox Red, Red Sox Navy, White | derived: Red Sox Red · mid tint, Red Sox Red · shade
  {
   "name": "Boston Red Sox",
   "colours": ["#BD3039", "#DB8D92", "#681A1F", "#0C2340", "#FFFFFF"],
   "colourNames": ["Red Sox Red", "Red Sox Red · mid tint", "Red Sox Red · shade", "Red Sox Navy", "White"]
  },
  // Chicago Cubs — official: Cubs Blue, Cubs Red, White | derived: Cubs Blue · mid tint, Cubs Blue · deep shade
  {
   "name": "Chicago Cubs",
   "colours": ["#0E3386", "#CC3433", "#7A8FBC", "#040E26", "#FFFFFF"],
   "colourNames": ["Cubs Blue", "Cubs Red", "Cubs Blue · mid tint", "Cubs Blue · deep shade", "White"]
  },
  // Chicago White Sox — official: Silver, White Sox Black, White | derived: Silver · mid tint, Silver · shade
  {
   "name": "Chicago White Sox",
   "colours": ["#C4CED4", "#DFE4E7", "#6C7175", "#27251F", "#FFFFFF"],
   "colourNames": ["Silver", "Silver · mid tint", "Silver · shade", "White Sox Black", "White"]
  },
  // Cincinnati Reds — official: Reds Red, Black, White | derived: Reds Red · mid tint, Reds Red · shade
  {
   "name": "Cincinnati Reds",
   "colours": ["#C6011F", "#E07384", "#6D0111", "#000000", "#FFFFFF"],
   "colourNames": ["Reds Red", "Reds Red · mid tint", "Reds Red · shade", "Black", "White"]
  },
  // Cleveland Guardians — official: Guardians Red, Guardians Navy, White | derived: Guardians Red · mid tint, Guardians Red · deep shade
  {
   "name": "Cleveland Guardians",
   "colours": ["#E50022", "#00385D", "#F17385", "#40000A", "#FFFFFF"],
   "colourNames": ["Guardians Red", "Guardians Navy", "Guardians Red · mid tint", "Guardians Red · deep shade", "White"]
  },
  // Colorado Rockies — official: Rockies Purple, Silver, Black, White | derived: Rockies Purple · mid tint
  {
   "name": "Colorado Rockies",
   "colours": ["#333366", "#C4CED4", "#8F8FAB", "#131413", "#FFFFFF"],
   "colourNames": ["Rockies Purple", "Silver", "Rockies Purple · mid tint", "Black", "White"]
  },
  // Detroit Tigers — official: Tigers Orange, Tigers Navy, White | derived: Tigers Orange · mid tint, Tigers Orange · shade
  {
   "name": "Detroit Tigers",
   "colours": ["#FA4616", "#FC997F", "#8A270C", "#0C2340", "#FFFFFF"],
   "colourNames": ["Tigers Orange", "Tigers Orange · mid tint", "Tigers Orange · shade", "Tigers Navy", "White"]
  },
  // Houston Astros — official: Astros Orange, Light Orange, Astros Navy, White | derived: Astros Orange · mid tint
  {
   "name": "Houston Astros",
   "colours": ["#EB6E1F", "#F4911E", "#F4AF84", "#002D62", "#FFFFFF"],
   "colourNames": ["Astros Orange", "Light Orange", "Astros Orange · mid tint", "Astros Navy", "White"]
  },
  // Kansas City Royals — official: Royal Blue, Royals Gold, White | derived: Royal Blue · mid tint, Royal Blue · deep shade
  {
   "name": "Kansas City Royals",
   "colours": ["#004687", "#BD9B60", "#7399BD", "#001426", "#FFFFFF"],
   "colourNames": ["Royal Blue", "Royals Gold", "Royal Blue · mid tint", "Royal Blue · deep shade", "White"]
  },
  // Los Angeles Angels — official: Angels Red, Silver, Maroon, Angels Blue | derived: Angels Red · pale tint
  {
   "name": "Los Angeles Angels",
   "colours": ["#BA0021", "#C4CED4", "#862633", "#003263", "#F5D9DE"],
   "colourNames": ["Angels Red", "Silver", "Maroon", "Angels Blue", "Angels Red · pale tint"]
  },
  // Los Angeles Dodgers — official: Dodger Blue, Dodger Red, Silver, White | derived: Dodger Blue · deep shade
  {
   "name": "Los Angeles Dodgers",
   "colours": ["#005A9C", "#EF3E42", "#A5ACAF", "#00192C", "#FFFFFF"],
   "colourNames": ["Dodger Blue", "Dodger Red", "Silver", "Dodger Blue · deep shade", "White"]
  },
  // Miami Marlins — official: Miami Blue, Caliente Red, Slate Gray, Midnight Black, White
  {
   "name": "Miami Marlins",
   "colours": ["#00A3E0", "#EF3340", "#41748D", "#000000", "#FFFFFF"],
   "colourNames": ["Miami Blue", "Caliente Red", "Slate Gray", "Midnight Black", "White"]
  },
  // Milwaukee Brewers — official: Brewers Navy, Brewers Yellow, White | derived: Brewers Navy · mid tint, Brewers Navy · deep shade
  {
   "name": "Milwaukee Brewers",
   "colours": ["#12284B", "#FFC52F", "#7D899C", "#0A1629", "#FFFFFF"],
   "colourNames": ["Brewers Navy", "Brewers Yellow", "Brewers Navy · mid tint", "Brewers Navy · deep shade", "White"]
  },
  // Minnesota Twins — official: Scarlet Red, Kasota Gold, Twins Navy, White | derived: Scarlet Red · mid tint
  {
   "name": "Minnesota Twins",
   "colours": ["#D31145", "#B9975B", "#E77C99", "#002B5C", "#FFFFFF"],
   "colourNames": ["Scarlet Red", "Kasota Gold", "Scarlet Red · mid tint", "Twins Navy", "White"]
  },
  // New York Mets — official: Mets Blue, Mets Orange, White | derived: Mets Blue · mid tint, Mets Blue · deep shade
  {
   "name": "New York Mets",
   "colours": ["#002D72", "#FF5910", "#738CB1", "#00193F", "#FFFFFF"],
   "colourNames": ["Mets Blue", "Mets Orange", "Mets Blue · mid tint", "Mets Blue · deep shade", "White"]
  },
  // New York Yankees — official: Yankees Blue, Yankees Red, Gray, Yankees Navy, White
  {
   "name": "New York Yankees",
   "colours": ["#003087", "#E4002C", "#C4CED3", "#0C2340", "#FFFFFF"],
   "colourNames": ["Yankees Blue", "Yankees Red", "Gray", "Yankees Navy", "White"]
  },
  // Philadelphia Phillies — official: Phillies Red, Phillies Blue, White | derived: Phillies Red · mid tint, Phillies Red · shade
  {
   "name": "Philadelphia Phillies",
   "colours": ["#E81828", "#F28089", "#800D16", "#002D72", "#FFFFFF"],
   "colourNames": ["Phillies Red", "Phillies Red · mid tint", "Phillies Red · shade", "Phillies Blue", "White"]
  },
  // Pittsburgh Pirates — official: Pirates Gold, Pirates Black, White | derived: Pirates Gold · mid tint, Pirates Gold · shade
  {
   "name": "Pittsburgh Pirates",
   "colours": ["#FDB827", "#FED888", "#8B6515", "#27251F", "#FFFFFF"],
   "colourNames": ["Pirates Gold", "Pirates Gold · mid tint", "Pirates Gold · shade", "Pirates Black", "White"]
  },
  // San Diego Padres — official: Padres Gold, Padres Brown, White | derived: Padres Gold · mid tint, Padres Gold · shade
  {
   "name": "San Diego Padres",
   "colours": ["#FFC425", "#FFDF87", "#8C6C14", "#2F241D", "#FFFFFF"],
   "colourNames": ["Padres Gold", "Padres Gold · mid tint", "Padres Gold · shade", "Padres Brown", "White"]
  },
  // San Francisco Giants — official: Giants Orange, Giants Gold, Beige, Giants Black | derived: Giants Orange · pale tint
  {
   "name": "San Francisco Giants",
   "colours": ["#FD5A1E", "#AE8F6F", "#EFD19F", "#27251F", "#FFE6DD"],
   "colourNames": ["Giants Orange", "Giants Gold", "Beige", "Giants Black", "Giants Orange · pale tint"]
  },
  // Seattle Mariners — official: Northwest Green, Silver, Red, Mariners Navy, White
  {
   "name": "Seattle Mariners",
   "colours": ["#005C5C", "#C4CED4", "#D50032", "#0C2C56", "#FFFFFF"],
   "colourNames": ["Northwest Green", "Silver", "Red", "Mariners Navy", "White"]
  },
  // St. Louis Cardinals — official: Cardinals Red, Cardinals Yellow, Cardinals Navy, White | derived: Cardinals Red · mid tint
  {
   "name": "St. Louis Cardinals",
   "colours": ["#C41E3A", "#FEDB00", "#DF8393", "#0C2340", "#FFFFFF"],
   "colourNames": ["Cardinals Red", "Cardinals Yellow", "Cardinals Red · mid tint", "Cardinals Navy", "White"]
  },
  // Tampa Bay Rays — official: Columbia Blue, Rays Yellow, Rays Navy, White | derived: Columbia Blue · mid tint
  {
   "name": "Tampa Bay Rays",
   "colours": ["#8FBCE6", "#F5D130", "#C1DAF1", "#092C5C", "#FFFFFF"],
   "colourNames": ["Columbia Blue", "Rays Yellow", "Columbia Blue · mid tint", "Rays Navy", "White"]
  },
  // Texas Rangers — official: Rangers Blue, Rangers Red, White | derived: Rangers Blue · mid tint, Rangers Blue · deep shade
  {
   "name": "Texas Rangers",
   "colours": ["#003278", "#C0111F", "#738EB5", "#000E22", "#FFFFFF"],
   "colourNames": ["Rangers Blue", "Rangers Red", "Rangers Blue · mid tint", "Rangers Blue · deep shade", "White"]
  },
  // Toronto Blue Jays — official: Blue Jays Blue, Blue Jays Red, Blue Jays Navy, White | derived: Blue Jays Blue · mid tint
  {
   "name": "Toronto Blue Jays",
   "colours": ["#134A8E", "#E8291C", "#7D9BC1", "#1D2D5C", "#FFFFFF"],
   "colourNames": ["Blue Jays Blue", "Blue Jays Red", "Blue Jays Blue · mid tint", "Blue Jays Navy", "White"]
  },
  // Washington Nationals — official: Nationals Red, Nationals Navy, White | derived: Nationals Red · mid tint, Nationals Red · shade
  {
   "name": "Washington Nationals",
   "colours": ["#AB0003", "#D17374", "#5E0002", "#14225A", "#FFFFFF"],
   "colourNames": ["Nationals Red", "Nationals Red · mid tint", "Nationals Red · shade", "Nationals Navy", "White"]
  }
 ]
});
