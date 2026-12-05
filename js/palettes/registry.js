// Palette-set registry for the universal shell.
//
// To plug in a new palette-set file from the user:
//   1. Extract its palettes into js/palettes/<set-id>.js calling
//      window.GenesisRegisterPaletteSet({id, name, source, palettes:[{name, colours:[hex...]}]})
//   2. Add one <script> tag for it in index.html after this file.
// The selector, random choice and "all palettes combined" update automatically.
(function () {
  window.GenesisPaletteSets = [];
  window.GenesisRegisterPaletteSet = function (set) {
    if (!set || !set.id || !Array.isArray(set.palettes)) return;
    window.GenesisPaletteSets.push(set);
  };
  // All palettes from every registered set, each tagged with its set name.
  window.GenesisAllPalettes = function () {
    var out = [];
    window.GenesisPaletteSets.forEach(function (set) {
      set.palettes.forEach(function (p) {
        out.push({ name: p.name, colours: p.colours, setId: set.id, setName: set.name });
      });
    });
    return out;
  };
})();
