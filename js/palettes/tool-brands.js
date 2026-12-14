// Palette set: Tool Brands
// Added 14 Dec 2026 (user request: tool brands such as Milwaukee, Snap-on, Stanley, DeWalt). 20 brands x 5 colours.
// Sources per colour are in inventory-parts/tool-brands.md. Verified colours come from each brand's own site stylesheet, Brandfetch, or a brand-guideline colour page.
// Slot order per palette: primary, secondary, accent, dark anchor, light neutral (brand identity first).
// A slot marked "derived" in its comment is a tint or shade of the brand's own verified colour, added only where fewer than 5 colours could be verified.
// Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light contrast ratio >= 7.
window.GenesisRegisterPaletteSet({
 "id": "tool-brands",
 "name": "Tool Brands",
 "source": "Tool brand colours (official site stylesheets, Brandfetch and brand-guideline colour pages), researched 14 Dec 2026",
 "palettes": [
  // Milwaukee Tool — verified: Milwaukee Red, Milwaukee Deep Red, Graphite Grey, Milwaukee Black, Light Grey
  {
   "name": "Milwaukee Tool",
   "colours": ["#DB011C", "#A60115", "#717171", "#0A0A0A", "#E3E3E3"],
   "colourNames": ["Milwaukee Red", "Milwaukee Deep Red", "Graphite Grey", "Milwaukee Black", "Light Grey"]
  },
  // Snap-on — verified: Snap-on Red, Shark Black, White | derived: Snap-on Red · mid tint, Snap-on Red · deep shade
  {
   "name": "Snap-on",
   "colours": ["#FE0000", "#FF8080", "#7F0000", "#202124", "#FFFFFF"],
   "colourNames": ["Snap-on Red", "Snap-on Red · mid tint", "Snap-on Red · deep shade", "Shark Black", "White"]
  },
  // Stanley Tools — verified: Stanley Yellow, Stanley Dark Gold, Stanley Bronze, Black, White
  {
   "name": "Stanley Tools",
   "colours": ["#FFD20A", "#CCA700", "#6D5C12", "#000000", "#FFFFFF"],
   "colourNames": ["Stanley Yellow", "Stanley Dark Gold", "Stanley Bronze", "Black", "White"]
  },
  // DeWalt — verified: DeWalt Yellow, DeWalt Rust Gold, Mid Grey, DeWalt Black, Pearl Lusta
  {
   "name": "DeWalt",
   "colours": ["#FEBD17", "#81600C", "#737373", "#171717", "#FCF5DE"],
   "colourNames": ["DeWalt Yellow", "DeWalt Rust Gold", "Mid Grey", "DeWalt Black", "Pearl Lusta"]
  },
  // Makita — verified: Makita Teal, Makita Red, Makita Deep Red, Makita Black, Makita Light Grey
  {
   "name": "Makita",
   "colours": ["#007E8C", "#F6070D", "#9B0606", "#0F0403", "#EAE8E8"],
   "colourNames": ["Makita Teal", "Makita Red", "Makita Deep Red", "Makita Black", "Makita Light Grey"]
  },
  // Bosch Professional — verified: Bosch Red, Bosch Blue, Bosch Navy, Bosch Steel, Bosch Light
  {
   "name": "Bosch Professional",
   "colours": ["#ED0007", "#007BC0", "#003B6A", "#BFC0C2", "#EFEFF0"],
   "colourNames": ["Bosch Red", "Bosch Blue", "Bosch Navy", "Bosch Steel", "Bosch Light"]
  },
  // Hilti — verified: Hilti Red, Hilti Deep Red, Hilti Charcoal, Hilti Stone, Hilti Off-white
  {
   "name": "Hilti",
   "colours": ["#D2051E", "#920314", "#524F53", "#CBC8C1", "#F2F1EF"],
   "colourNames": ["Hilti Red", "Hilti Deep Red", "Hilti Charcoal", "Hilti Stone", "Hilti Off-white"]
  },
  // Festool — verified: Festool Green, Festool Deep Green, Festool Slate, Festool Navy Black, Festool Cloud
  {
   "name": "Festool",
   "colours": ["#46B82E", "#266419", "#536877", "#191E2B", "#EDECE5"],
   "colourNames": ["Festool Green", "Festool Deep Green", "Festool Slate", "Festool Navy Black", "Festool Cloud"]
  },
  // Ryobi — verified: Ryobi Lime, Ryobi Olive, Ryobi Steel, Ryobi Black, Ryobi Off-white
  {
   "name": "Ryobi",
   "colours": ["#E1E723", "#909418", "#B1B3B5", "#0C0C0C", "#F7F7F8"],
   "colourNames": ["Ryobi Lime", "Ryobi Olive", "Ryobi Steel", "Ryobi Black", "Ryobi Off-white"]
  },
  // Black+Decker — verified: Black+Decker Orange, Charcoal, Black+Decker Black, Light Grey | derived: Black+Decker Orange · mid tint
  {
   "name": "Black+Decker",
   "colours": ["#FF6720", "#FFB390", "#575757", "#222222", "#F3F3F3"],
   "colourNames": ["Black+Decker Orange", "Black+Decker Orange · mid tint", "Charcoal", "Black+Decker Black", "Light Grey"]
  },
  // Metabo — verified: Metabo Green, Metabo Teal Green, Metabo Dark Green, Metabo Grey, Metabo Light
  {
   "name": "Metabo",
   "colours": ["#28B265", "#09726A", "#224B44", "#CFCFCF", "#F0F0F0"],
   "colourNames": ["Metabo Green", "Metabo Teal Green", "Metabo Dark Green", "Metabo Grey", "Metabo Light"]
  },
  // Craftsman — verified: Craftsman Red, Mid Grey, Craftsman Black, Light Grey | derived: Craftsman Red · deep shade
  {
   "name": "Craftsman",
   "colours": ["#D6001C", "#6B000E", "#737373", "#171717", "#F1F1F1"],
   "colourNames": ["Craftsman Red", "Craftsman Red · deep shade", "Mid Grey", "Craftsman Black", "Light Grey"]
  },
  // Ridgid — verified: Ridgid Red, Ridgid Orange, Ridgid Blue, Ridgid Charcoal, Ridgid Light
  {
   "name": "Ridgid",
   "colours": ["#DA291C", "#F88126", "#004B8D", "#2D383F", "#F0F0F0"],
   "colourNames": ["Ridgid Red", "Ridgid Orange", "Ridgid Blue", "Ridgid Charcoal", "Ridgid Light"]
  },
  // Fluke — verified: Fluke Yellow, Fluke Navy, Fluke Blue, Fluke Black, Fluke Light
  {
   "name": "Fluke",
   "colours": ["#FFC20E", "#003B78", "#336699", "#212121", "#EAEAEA"],
   "colourNames": ["Fluke Yellow", "Fluke Navy", "Fluke Blue", "Fluke Black", "Fluke Light"]
  },
  // Mac Tools — verified: Mac Red, Mac Yellow, Mac Blue, Mac Black, Mac Light
  {
   "name": "Mac Tools",
   "colours": ["#E31837", "#FFC72C", "#0066FF", "#252525", "#F4F4F4"],
   "colourNames": ["Mac Red", "Mac Yellow", "Mac Blue", "Mac Black", "Mac Light"]
  },
  // Matco Tools — verified: Matco Blue, Matco Navy, Matco Red, Matco Black, Matco Light
  {
   "name": "Matco Tools",
   "colours": ["#0067B1", "#1A4B89", "#CC1032", "#151515", "#F9F9F9"],
   "colourNames": ["Matco Blue", "Matco Navy", "Matco Red", "Matco Black", "Matco Light"]
  },
  // Wiha — verified: Wiha Red, Wiha Yellow, Wiha Slate, Wiha Black, Wiha Light
  {
   "name": "Wiha",
   "colours": ["#D2091E", "#FABB00", "#5D6971", "#282828", "#EBEDED"],
   "colourNames": ["Wiha Red", "Wiha Yellow", "Wiha Slate", "Wiha Black", "Wiha Light"]
  },
  // Fein — verified: Fein Orange, Fein Blue, Fein Black | derived: Fein Orange · deep shade, Fein Orange · pale tint
  {
   "name": "Fein",
   "colours": ["#E75B28", "#649ED8", "#222B32", "#7F3216", "#FCEBE5"],
   "colourNames": ["Fein Orange", "Fein Blue", "Fein Black", "Fein Orange · deep shade", "Fein Orange · pale tint"]
  },
  // Leatherman — verified: Leatherman Yellow, Leatherman Charcoal, Leatherman Blue, Leatherman Brass, Leatherman Bone
  {
   "name": "Leatherman",
   "colours": ["#FFCF06", "#393B42", "#1065A8", "#B49463", "#E3E0CF"],
   "colourNames": ["Leatherman Yellow", "Leatherman Charcoal", "Leatherman Blue", "Leatherman Brass", "Leatherman Bone"]
  },
  // HiKOKI — verified: HiKOKI Green, HiKOKI Light Green, HiKOKI Black | derived: HiKOKI Green · deep shade, HiKOKI Green · pale tint
  {
   "name": "HiKOKI",
   "colours": ["#03774A", "#11A277", "#013621", "#010101", "#E1EFE9"],
   "colourNames": ["HiKOKI Green", "HiKOKI Light Green", "HiKOKI Green · deep shade", "HiKOKI Black", "HiKOKI Green · pale tint"]
  }
 ]
});
