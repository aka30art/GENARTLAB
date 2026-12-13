// Palette set: NFL Teams
// Rebuilt 13 Dec 2026 from official team/club brand colours (32 franchises).
// Sources: TeamColorCodes NFL HEX table (club brand colours; Houston Texans 2024 refresh).
// Slot order per palette: primary, secondary, accent/trim, dark anchor, light neutral.
// Official colours are used verbatim; any slot marked "derived" in its comment is a tint/shade of the
// team's own official colour, added only where the official palette has fewer than 5 colours.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "nfl-teams",
 "name": "NFL Teams",
 "source": "Official team brand colours (TeamColorCodes NFL HEX table), rebuilt 13 Dec 2026",
 "palettes": [
  // Arizona Cardinals — official: Cardinals Red, Cardinals Yellow, Black, White | derived: Cardinals Red · mid tint
  {
   "name": "Arizona Cardinals",
   "colours": ["#97233F", "#FFB612", "#C68695", "#000000", "#FFFFFF"],
   "colourNames": ["Cardinals Red", "Cardinals Yellow", "Cardinals Red · mid tint", "Black", "White"]
  },
  // Atlanta Falcons — official: Falcons Red, Silver, Black, White | derived: Falcons Red · mid tint
  {
   "name": "Atlanta Falcons",
   "colours": ["#A71930", "#A5ACAF", "#CF818D", "#000000", "#FFFFFF"],
   "colourNames": ["Falcons Red", "Silver", "Falcons Red · mid tint", "Black", "White"]
  },
  // Baltimore Ravens — official: Ravens Purple, Metallic Gold, Ravens Red, Black, White
  {
   "name": "Baltimore Ravens",
   "colours": ["#241773", "#9E7C0C", "#C60C30", "#000000", "#FFFFFF"],
   "colourNames": ["Ravens Purple", "Metallic Gold", "Ravens Red", "Black", "White"]
  },
  // Buffalo Bills — official: Bills Royal Blue, Bills Red, White | derived: Bills Royal Blue · mid tint, Bills Royal Blue · deep shade
  {
   "name": "Buffalo Bills",
   "colours": ["#00338D", "#C60C30", "#738FC0", "#000E27", "#FFFFFF"],
   "colourNames": ["Bills Royal Blue", "Bills Red", "Bills Royal Blue · mid tint", "Bills Royal Blue · deep shade", "White"]
  },
  // Carolina Panthers — official: Process Blue, Silver, Panthers Black | derived: Process Blue · mid tint, Process Blue · pale tint
  {
   "name": "Carolina Panthers",
   "colours": ["#0085CA", "#BFC0BF", "#73BCE2", "#101820", "#D9EDF7"],
   "colourNames": ["Process Blue", "Silver", "Process Blue · mid tint", "Panthers Black", "Process Blue · pale tint"]
  },
  // Chicago Bears — official: Bears Orange, Bears Dark Navy, White | derived: Bears Orange · mid tint, Bears Orange · shade
  {
   "name": "Chicago Bears",
   "colours": ["#C83803", "#E19274", "#6E1F02", "#0B162A", "#FFFFFF"],
   "colourNames": ["Bears Orange", "Bears Orange · mid tint", "Bears Orange · shade", "Bears Dark Navy", "White"]
  },
  // Cincinnati Bengals — official: Bengals Orange, Black, White | derived: Bengals Orange · mid tint, Bengals Orange · shade
  {
   "name": "Cincinnati Bengals",
   "colours": ["#FB4F14", "#FD9E7E", "#8A2B0B", "#000000", "#FFFFFF"],
   "colourNames": ["Bengals Orange", "Bengals Orange · mid tint", "Bengals Orange · shade", "Black", "White"]
  },
  // Cleveland Browns — official: Browns Orange, Browns Brown, White | derived: Browns Orange · mid tint, Browns Orange · shade
  {
   "name": "Cleveland Browns",
   "colours": ["#FF3C00", "#FF9473", "#8C2100", "#311D00", "#FFFFFF"],
   "colourNames": ["Browns Orange", "Browns Orange · mid tint", "Browns Orange · shade", "Browns Brown", "White"]
  },
  // Dallas Cowboys — official: Royal Blue, Metallic Silver, Cowboys Navy, White | derived: Royal Blue · mid tint
  {
   "name": "Dallas Cowboys",
   "colours": ["#003594", "#869397", "#7390C4", "#041E42", "#FFFFFF"],
   "colourNames": ["Royal Blue", "Metallic Silver", "Royal Blue · mid tint", "Cowboys Navy", "White"]
  },
  // Denver Broncos — official: Broncos Orange, Broncos Navy, White | derived: Broncos Orange · mid tint, Broncos Orange · shade
  {
   "name": "Denver Broncos",
   "colours": ["#FB4F14", "#FD9E7E", "#8A2B0B", "#002244", "#FFFFFF"],
   "colourNames": ["Broncos Orange", "Broncos Orange · mid tint", "Broncos Orange · shade", "Broncos Navy", "White"]
  },
  // Detroit Lions — official: Honolulu Blue, Silver, Black, White | derived: Honolulu Blue · mid tint
  {
   "name": "Detroit Lions",
   "colours": ["#0076B6", "#B0B7BC", "#73B4D7", "#000000", "#FFFFFF"],
   "colourNames": ["Honolulu Blue", "Silver", "Honolulu Blue · mid tint", "Black", "White"]
  },
  // Green Bay Packers — official: Packers Gold, Packers Dark Green, White | derived: Packers Gold · mid tint, Packers Gold · shade
  {
   "name": "Green Bay Packers",
   "colours": ["#FFB612", "#FFD77D", "#8C640A", "#203731", "#FFFFFF"],
   "colourNames": ["Packers Gold", "Packers Gold · mid tint", "Packers Gold · shade", "Packers Dark Green", "White"]
  },
  // Houston Texans — official: Battle Red, Deep Steel Blue, Liberty White | derived: Battle Red · mid tint, Battle Red · shade
  {
   "name": "Houston Texans",
   "colours": ["#A71930", "#CF818D", "#5C0E1A", "#03202F", "#FFFFFF"],
   "colourNames": ["Battle Red", "Battle Red · mid tint", "Battle Red · shade", "Deep Steel Blue", "Liberty White"]
  },
  // Indianapolis Colts — official: Speed Blue, Gray, White | derived: Speed Blue · mid tint, Speed Blue · deep shade
  {
   "name": "Indianapolis Colts",
   "colours": ["#002C5F", "#A2AAAD", "#738BA7", "#001834", "#FFFFFF"],
   "colourNames": ["Speed Blue", "Gray", "Speed Blue · mid tint", "Speed Blue · deep shade", "White"]
  },
  // Jacksonville Jaguars — official: Jaguars Teal, Jaguars Gold, Dark Gold, Jaguars Black | derived: Jaguars Teal · pale tint
  {
   "name": "Jacksonville Jaguars",
   "colours": ["#006778", "#D7A22A", "#9F792C", "#101820", "#D9E8EB"],
   "colourNames": ["Jaguars Teal", "Jaguars Gold", "Dark Gold", "Jaguars Black", "Jaguars Teal · pale tint"]
  },
  // Kansas City Chiefs — official: Chiefs Red, Chiefs Gold, White | derived: Chiefs Red · mid tint, Chiefs Red · deep shade
  {
   "name": "Kansas City Chiefs",
   "colours": ["#E31837", "#FFB81C", "#F08091", "#40070F", "#FFFFFF"],
   "colourNames": ["Chiefs Red", "Chiefs Gold", "Chiefs Red · mid tint", "Chiefs Red · deep shade", "White"]
  },
  // Las Vegas Raiders — official: Raiders Silver, Raiders Black, White | derived: Raiders Silver · mid tint, Raiders Silver · shade
  {
   "name": "Las Vegas Raiders",
   "colours": ["#A5ACAF", "#CED1D3", "#5B5F60", "#000000", "#FFFFFF"],
   "colourNames": ["Raiders Silver", "Raiders Silver · mid tint", "Raiders Silver · shade", "Raiders Black", "White"]
  },
  // Los Angeles Chargers — official: Powder Blue, Sunshine Gold, White | derived: Powder Blue · mid tint, Powder Blue · deep shade
  {
   "name": "Los Angeles Chargers",
   "colours": ["#0080C6", "#FFC20E", "#73B9E0", "#002437", "#FFFFFF"],
   "colourNames": ["Powder Blue", "Sunshine Gold", "Powder Blue · mid tint", "Powder Blue · deep shade", "White"]
  },
  // Los Angeles Rams — official: Rams Royal, Sol, Yellow, White | derived: Rams Royal · deep shade
  {
   "name": "Los Angeles Rams",
   "colours": ["#003594", "#FFA300", "#FFD100", "#000F29", "#FFFFFF"],
   "colourNames": ["Rams Royal", "Sol", "Yellow", "Rams Royal · deep shade", "White"]
  },
  // Miami Dolphins — official: Aqua, Orange, Dolphins Blue, White | derived: Aqua · deep shade
  {
   "name": "Miami Dolphins",
   "colours": ["#008E97", "#FC4C02", "#005778", "#00282A", "#FFFFFF"],
   "colourNames": ["Aqua", "Orange", "Dolphins Blue", "Aqua · deep shade", "White"]
  },
  // Minnesota Vikings — official: Vikings Purple, Vikings Gold, White | derived: Vikings Purple · mid tint, Vikings Purple · deep shade
  {
   "name": "Minnesota Vikings",
   "colours": ["#4F2683", "#FFC62F", "#9E88BB", "#160B25", "#FFFFFF"],
   "colourNames": ["Vikings Purple", "Vikings Gold", "Vikings Purple · mid tint", "Vikings Purple · deep shade", "White"]
  },
  // New England Patriots — official: Nautical Blue, Patriots Red, New Century Silver, White | derived: Nautical Blue · deep shade
  {
   "name": "New England Patriots",
   "colours": ["#002244", "#C60C30", "#B0B7BC", "#000E1B", "#FFFFFF"],
   "colourNames": ["Nautical Blue", "Patriots Red", "New Century Silver", "Nautical Blue · deep shade", "White"]
  },
  // New Orleans Saints — official: Old Gold, Saints Black, White | derived: Old Gold · mid tint, Old Gold · shade
  {
   "name": "New Orleans Saints",
   "colours": ["#D3BC8D", "#E7DAC0", "#74674E", "#101820", "#FFFFFF"],
   "colourNames": ["Old Gold", "Old Gold · mid tint", "Old Gold · shade", "Saints Black", "White"]
  },
  // New York Giants — official: Giants Dark Blue, Giants Red, Gray, White | derived: Giants Dark Blue · deep shade
  {
   "name": "New York Giants",
   "colours": ["#0B2265", "#A71930", "#A5ACAF", "#061338", "#FFFFFF"],
   "colourNames": ["Giants Dark Blue", "Giants Red", "Gray", "Giants Dark Blue · deep shade", "White"]
  },
  // New York Jets — official: Gotham Green, Stealth Black, Spotlight White | derived: Gotham Green · mid tint, Gotham Green · shade
  {
   "name": "New York Jets",
   "colours": ["#125740", "#7DA396", "#0A3023", "#000000", "#FFFFFF"],
   "colourNames": ["Gotham Green", "Gotham Green · mid tint", "Gotham Green · shade", "Stealth Black", "Spotlight White"]
  },
  // Philadelphia Eagles — official: Midnight Green, Silver, Charcoal, Black, White
  {
   "name": "Philadelphia Eagles",
   "colours": ["#004C54", "#A5ACAF", "#565A5C", "#000000", "#FFFFFF"],
   "colourNames": ["Midnight Green", "Silver", "Charcoal", "Black", "White"]
  },
  // Pittsburgh Steelers — official: Steelers Gold, Steelers Blue, Steelers Red, Steelers Black | derived: Steelers Gold · pale tint
  {
   "name": "Pittsburgh Steelers",
   "colours": ["#FFB612", "#003087", "#C60C30", "#101820", "#FFF4DB"],
   "colourNames": ["Steelers Gold", "Steelers Blue", "Steelers Red", "Steelers Black", "Steelers Gold · pale tint"]
  },
  // San Francisco 49ers — official: 49ers Red, 49ers Gold, Black, White | derived: 49ers Red · mid tint
  {
   "name": "San Francisco 49ers",
   "colours": ["#AA0000", "#B3995D", "#D07373", "#000000", "#FFFFFF"],
   "colourNames": ["49ers Red", "49ers Gold", "49ers Red · mid tint", "Black", "White"]
  },
  // Seattle Seahawks — official: Action Green, Wolf Gray, College Navy, White | derived: Action Green · mid tint
  {
   "name": "Seattle Seahawks",
   "colours": ["#69BE28", "#A5ACAF", "#ADDB89", "#002244", "#FFFFFF"],
   "colourNames": ["Action Green", "Wolf Gray", "Action Green · mid tint", "College Navy", "White"]
  },
  // Tampa Bay Buccaneers — official: Buccaneer Red, Bay Orange, Grey, Black | derived: Buccaneer Red · pale tint
  {
   "name": "Tampa Bay Buccaneers",
   "colours": ["#D50A0A", "#FF7900", "#B1BABF", "#0A0A08", "#F9DADA"],
   "colourNames": ["Buccaneer Red", "Bay Orange", "Grey", "Black", "Buccaneer Red · pale tint"]
  },
  // Tennessee Titans — official: Titans Blue, Titans Red, Titans Silver, Titans Navy | derived: Titans Blue · pale tint
  {
   "name": "Tennessee Titans",
   "colours": ["#4B92DB", "#C8102E", "#8A8D8F", "#0C2340", "#E4EFFA"],
   "colourNames": ["Titans Blue", "Titans Red", "Titans Silver", "Titans Navy", "Titans Blue · pale tint"]
  },
  // Washington Commanders — official: Commanders Burgundy, Commanders Gold, White | derived: Commanders Burgundy · mid tint, Commanders Burgundy · deep shade
  {
   "name": "Washington Commanders",
   "colours": ["#5A1414", "#FFB612", "#A47E7E", "#320B0B", "#FFFFFF"],
   "colourNames": ["Commanders Burgundy", "Commanders Gold", "Commanders Burgundy · mid tint", "Commanders Burgundy · deep shade", "White"]
  }
 ]
});
