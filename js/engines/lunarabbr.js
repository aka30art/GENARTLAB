// LUNAR ABBR — eclipse-disc grid spelling team abbreviations, for
// GENARTLAB (rework of LUNAR GRID, 10 Dec 2026, at the user's request:
// "Can we make it look like it's spelling abbreviations of the NHL/NBA/
// Premier League teams? (Accordingly with official abbreviations for
// TB streams for example) Let's call it LUNAR ABBR").
//
// Concept: the LUNAR GRID identity is kept — a grid of eclipse discs
// on the lightest palette colour, each disc a dark body over an accent
// disc shifted so the accent shows as a crescent, phase and crescent
// direction from one smooth seeded field, fully-accent discs where the
// field peaks. Every disc now also spells one team's official
// abbreviation, centred on the disc in the palette colour with the
// strongest luminance contrast against the disc's dominant fill, sized
// to fit inside the disc (measured and shrunk, never overflowing).
// One disc per team, each team exactly once, in alphabetical order
// row-major: NHL 32 teams (8×4), NBA 30 teams (6×5), Premier League
// 20 clubs (5×4). Unlike LUNAR GRID the discs are NOT clipped by the
// frame — the grid is inset with a ground margin so every abbreviation
// stays fully readable at every ratio.
//
// League: follows the selected palette set when it is a sports set
// (NHL Teams → NHL, NBA Teams → NBA, Premier League → Premier
// League), via options.setId passed by the shell (app.js renderSpec);
// for any other palette set the league is picked by the seeded rng.
// The shell must pass setId — LUNAR ABBR is the only engine that
// reads it.
//
// Abbreviations — official 3-letter codes as used in TV/stream
// listings (the standard broadcast codes):
//   NHL (32): ANA BOS BUF CGY CAR CHI COL CBJ DAL DET EDM FLA LAK
//     MIN MTL NSH NJD NYI NYR OTT PHI PIT SJS SEA STL TBL TOR UTA
//     VAN VGK WSH WPG — the NHL's own standings codes, cross-checked
//     against nhlschedule.net ("uses the three-letter abbreviations
//     in the NHL's own standings data") and goaliepost.com team list.
//   NBA (30): ATL BOS BKN CHA CHI CLE DAL DEN DET GSW HOU IND LAC
//     LAL MEM MIA MIL MIN NOP NYK OKC ORL PHI PHX POR SAC SAS TOR
//     UTA WAS — the NBA's standard 3-letter codes (Wikipedia
//     "NBA team abbreviations" list; PHX, not Basketball-Reference's
//     PHO; BKN, not BRK; CHA, not CHO).
//   Premier League (20, 2025–26 season): ARS AVL BOU BRE BHA BUR
//     CHE CRY EVE FUL LEE LIV MCI MUN NEW NFO SUN TOT WHU WOL — the
//     codes used in Premier League standings/fixtures listings.
//   FLAG (pre-existing palette-set mismatch, not introduced here):
//     the app's Premier League palette set names 20 clubs but three
//     of them are NOT 2025–26 Premier League clubs — Coventry City,
//     Hull City and Ipswich Town — and it omits Burnley, West Ham
//     United and Wolverhampton Wanderers. LUNAR ABBR spells the
//     official 2025–26 clubs above; the palette names are only colours
//     here, so a "Coventry City" palette still shows the official
//     20 abbreviations. The palette set itself is stale for those
//     three clubs (a separate data issue, not fixed in this engine).
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Wave    [wave]    — phase is a travelling sine wave across the grid
//   Radial  [radial]  — phase peaks in a seeded gaussian bump
//   Tide    [tide]    — phase varies in horizontal bands down the grid
//   Halo    [halo]    — phase peaks on a seeded ring (annular eclipse)
//
// Palette roles (no hardcoded colours): the lightest colour is the
// ground fill; the darkest colour is the disc body; the most saturated
// of the three middle colours is the main crescent accent; the other
// two middle colours are secondary accents in two small seeded patch
// clusters (crescent + thin highlight ring). Text is always a palette
// colour chosen per disc for maximum contrast against that disc's
// dominant fill.
//
// Aspect handling: the cell size comes from min(W/(cols+0.8),
// H/(rows+0.8)), so discs stay true circles at every ratio and the
// whole grid (with its margin) fits the frame — no stretching,
// cropping or clipped text. Draw ops are count-bounded (max 32 discs,
// a handful of ops per disc).
//
// Traits (exactly 4, real): Pattern (family), Palette, League
// (NHL / NBA / Premier League), Full % (discs fully accent / all
// discs). Seeded rng only; no DOM, offscreen canvas, ImageData or
// gradients.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'wave',   name: 'Wave' },
    { id: 'radial', name: 'Radial' },
    { id: 'tide',   name: 'Tide' },
    { id: 'halo',   name: 'Halo' }
  ];

  /* Official abbreviations, alphabetical by team/club name (the order
     discs are filled row-major). See header for sources. */
  var LEAGUES = [
    { id: 'NHL', name: 'NHL', cols: 8, rows: 4, teams: [
      ['Anaheim Ducks', 'ANA'], ['Boston Bruins', 'BOS'],
      ['Buffalo Sabres', 'BUF'], ['Calgary Flames', 'CGY'],
      ['Carolina Hurricanes', 'CAR'], ['Chicago Blackhawks', 'CHI'],
      ['Colorado Avalanche', 'COL'], ['Columbus Blue Jackets', 'CBJ'],
      ['Dallas Stars', 'DAL'], ['Detroit Red Wings', 'DET'],
      ['Edmonton Oilers', 'EDM'], ['Florida Panthers', 'FLA'],
      ['Los Angeles Kings', 'LAK'], ['Minnesota Wild', 'MIN'],
      ['Montreal Canadiens', 'MTL'], ['Nashville Predators', 'NSH'],
      ['New Jersey Devils', 'NJD'], ['New York Islanders', 'NYI'],
      ['New York Rangers', 'NYR'], ['Ottawa Senators', 'OTT'],
      ['Philadelphia Flyers', 'PHI'], ['Pittsburgh Penguins', 'PIT'],
      ['San Jose Sharks', 'SJS'], ['Seattle Kraken', 'SEA'],
      ['St. Louis Blues', 'STL'], ['Tampa Bay Lightning', 'TBL'],
      ['Toronto Maple Leafs', 'TOR'], ['Utah Mammoth', 'UTA'],
      ['Vancouver Canucks', 'VAN'], ['Vegas Golden Knights', 'VGK'],
      ['Washington Capitals', 'WSH'], ['Winnipeg Jets', 'WPG']
    ] },
    { id: 'NBA', name: 'NBA', cols: 6, rows: 5, teams: [
      ['Atlanta Hawks', 'ATL'], ['Boston Celtics', 'BOS'],
      ['Brooklyn Nets', 'BKN'], ['Charlotte Hornets', 'CHA'],
      ['Chicago Bulls', 'CHI'], ['Cleveland Cavaliers', 'CLE'],
      ['Dallas Mavericks', 'DAL'], ['Denver Nuggets', 'DEN'],
      ['Detroit Pistons', 'DET'], ['Golden State Warriors', 'GSW'],
      ['Houston Rockets', 'HOU'], ['Indiana Pacers', 'IND'],
      ['LA Clippers', 'LAC'], ['Los Angeles Lakers', 'LAL'],
      ['Memphis Grizzlies', 'MEM'], ['Miami Heat', 'MIA'],
      ['Milwaukee Bucks', 'MIL'], ['Minnesota Timberwolves', 'MIN'],
      ['New Orleans Pelicans', 'NOP'], ['New York Knicks', 'NYK'],
      ['Oklahoma City Thunder', 'OKC'], ['Orlando Magic', 'ORL'],
      ['Philadelphia 76ers', 'PHI'], ['Phoenix Suns', 'PHX'],
      ['Portland Trail Blazers', 'POR'], ['Sacramento Kings', 'SAC'],
      ['San Antonio Spurs', 'SAS'], ['Toronto Raptors', 'TOR'],
      ['Utah Jazz', 'UTA'], ['Washington Wizards', 'WAS']
    ] },
    { id: 'PL', name: 'Premier League', cols: 5, rows: 4, teams: [
      ['Arsenal', 'ARS'], ['Aston Villa', 'AVL'],
      ['AFC Bournemouth', 'BOU'], ['Brentford', 'BRE'],
      ['Brighton & Hove Albion', 'BHA'], ['Burnley', 'BUR'],
      ['Chelsea', 'CHE'], ['Crystal Palace', 'CRY'],
      ['Everton', 'EVE'], ['Fulham', 'FUL'],
      ['Leeds United', 'LEE'], ['Liverpool', 'LIV'],
      ['Manchester City', 'MCI'], ['Manchester United', 'MUN'],
      ['Newcastle United', 'NEW'], ['Nottingham Forest', 'NFO'],
      ['Sunderland', 'SUN'], ['Tottenham Hotspur', 'TOT'],
      ['West Ham United', 'WHU'], ['Wolverhampton Wanderers', 'WOL']
    ] }
  ];

  function rgbOf(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16),
            parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function satOf(hex) {
    var c = rgbOf(hex);
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[sorted.length - 1];
    var body = sorted[0];
    var mids = sorted.slice(1, sorted.length - 1);
    if (!mids.length) mids = [body];
    var accent = mids[0], ai = 0;
    for (var i = 1; i < mids.length; i++) {
      if (satOf(mids[i]) > satOf(accent)) { accent = mids[i]; ai = i; }
    }
    var secs = [];
    for (var j = 0; j < mids.length; j++) if (j !== ai) secs.push(mids[j]);
    if (!secs.length) secs = [accent];
    if (secs.length < 2) secs.push(accent);
    return { ground: ground, body: body, accent: accent, secs: secs };
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['lunar-abbr'] = {
    id: 'lunar-abbr',
    name: 'LUNAR ABBR',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    leagues: LEAGUES.map(function (l) { return { id: l.id, name: l.name, teams: l.teams.length }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#EFE6CE', '#1E1A16', '#C8442A', '#7FB3B0', '#E0A458'];
      var paletteName = options.paletteName || 'LUNAR ABBR Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- league: sports palette set wins; otherwise seeded pick;
         forceLeague is harness-only ---- */
      var league = null;
      if (options.forceLeague) {
        for (var li = 0; li < LEAGUES.length; li++)
          if (LEAGUES[li].id === options.forceLeague) league = LEAGUES[li];
      }
      if (!league) {
        if (options.setId === 'nhl-teams') league = LEAGUES[0];
        else if (options.setId === 'nba-teams') league = LEAGUES[1];
        else if (options.setId === 'premier-league') league = LEAGUES[2];
        else league = LEAGUES[Math.floor(rng() * LEAGUES.length)];
      }
      var cols = league.cols, rows = league.rows;
      var teams = league.teams;

      /* ---- phase field, in short-edge units: X = x/S, Y = y/S ---- */
      var fp = {};
      if (fam.id === 'wave') {
        fp.ang = rng.range(0, Math.PI * 2);
        fp.freq = rng.range(1.1, 2.1);
        fp.ph = rng.range(0, Math.PI * 2);
      } else if (fam.id === 'radial') {
        fp.cx = rng.range(0.25, 0.75) * (W / S);
        fp.cy = rng.range(0.25, 0.75) * (H / S);
        fp.sig = rng.range(0.22, 0.34);
      } else if (fam.id === 'tide') {
        fp.freq = rng.range(1.4, 2.4);
        fp.ph = rng.range(0, Math.PI * 2);
      } else { /* halo: annular peak */
        fp.cx = rng.range(0.3, 0.7) * (W / S);
        fp.cy = rng.range(0.3, 0.7) * (H / S);
        fp.r0 = rng.range(0.20, 0.32);
        fp.sig = rng.range(0.07, 0.11);
      }
      function phaseAt(X, Y) {
        var d, g;
        if (fam.id === 'wave') {
          return 0.5 + 0.5 * Math.sin(2 * Math.PI * (X * Math.cos(fp.ang) + Y * Math.sin(fp.ang)) * fp.freq + fp.ph);
        } else if (fam.id === 'radial') {
          d = Math.sqrt((X - fp.cx) * (X - fp.cx) + (Y - fp.cy) * (Y - fp.cy));
          g = d / fp.sig;
          return Math.pow(Math.exp(-0.5 * g * g), 1.15);
        } else if (fam.id === 'tide') {
          return 0.5 + 0.5 * Math.sin(2 * Math.PI * Y * fp.freq + fp.ph);
        }
        d = Math.sqrt((X - fp.cx) * (X - fp.cx) + (Y - fp.cy) * (Y - fp.cy));
        g = (d - fp.r0) / fp.sig;
        return Math.exp(-0.5 * g * g);
      }

      /* ---- grid: inset with a ground margin so no disc (and no
         abbreviation) is clipped by the frame; cell from the
         limiting axis, discs stay true circles ---- */
      var cell = Math.min(W / (cols + 0.8), H / (rows + 0.8));
      var gridW = cols * cell, gridH = rows * cell;
      var ox = (W - gridW) / 2, oy = (H - gridH) / 2;
      var r = cell * 0.46;

      /* ---- precompute phases so the highest-phase disc can be
         reserved for the main accent (see below) ---- */
      var phases = [];
      var maxC = 0, maxR = 0, maxP = -1;
      for (var pc = 0; pc < cols; pc++) {
        phases[pc] = [];
        for (var pr = 0; pr < rows; pr++) {
          var px = ox + (pc + 0.5) * cell, py = oy + (pr + 0.5) * cell;
          var pp = clamp01(phaseAt(px / S, py / S));
          phases[pc][pr] = pp;
          if (pp > maxP) { maxP = pp; maxC = pc; maxR = pr; }
        }
      }

      /* ---- two seeded secondary-accent patches (cell space). The
         separation is grid-aware: on the small league grids (5×4,
         6×5, 8×4) the old fixed 3.4-cell rule was nearly impossible
         to satisfy, so patch 1 kept landing on patch 0 and patchAt's
         first-match lookup shadowed its colour out entirely. ---- */
      var sep = Math.min(3.4, Math.max(1.6, 0.35 * Math.max(cols, rows)));
      var patches = [];
      for (var pi = 0; pi < 2; pi++) {
        var pcc, prr, tries = 0;
        do {
          pcc = rng.range(1, cols - 1); prr = rng.range(1, rows - 1);
          tries++;
        } while (pi === 1 && tries < 60 &&
          Math.sqrt((pcc - patches[0].cc) * (pcc - patches[0].cc) +
            (prr - patches[0].rr) * (prr - patches[0].rr)) < sep);
        patches.push({
          cc: pcc, rr: prr,
          rad: rng.range(1.1, 1.6), colour: P.secs[pi % P.secs.length]
        });
      }
      function patchAt(c, rr) {
        /* the highest-phase disc is reserved for the main accent, and
           patch coverage is capped at 40% of discs — without this,
           two big patches on a 5×4 grid can swallow every mid-phase
           disc and the main accent never appears at all */
        if (c === maxC && rr === maxR) return null;
        /* nearest patch (by radius-normalised distance), not first
           match — so two overlapping patches split their discs
           instead of one shadowing the other out of existence */
        var best = null, bestD = Infinity;
        for (var k = 0; k < patches.length; k++) {
          var dc = c + 0.5 - patches[k].cc, dr = rr + 0.5 - patches[k].rr;
          var nd = Math.sqrt(dc * dc + dr * dr) / patches[k].rad;
          if (nd <= 1 && nd < bestD) { bestD = nd; best = patches[k]; }
        }
        return best;
      }
      (function capCoverage() {
        var total = cols * rows, guard = 0;
        function covered() {
          var n = 0;
          for (var cc2 = 0; cc2 < cols; cc2++)
            for (var rr3 = 0; rr3 < rows; rr3++)
              if (patchAt(cc2, rr3)) n++;
          return n;
        }
        while (covered() > total * 0.4 && guard++ < 12) {
          for (var k2 = 0; k2 < patches.length; k2++)
            patches[k2].rad = Math.max(0.8, patches[k2].rad - 0.15);
          if (patches[0].rad <= 0.8 && patches[1].rad <= 0.8) break;
        }
      })();

      /* ---- abbreviation font size: measured once against the widest
         abbreviation in this league, so text never overflows a disc ---- */
      var fontPx = r * 0.9;
      try {
        ctx.save();
        ctx.font = '700 100px Arial, Helvetica, sans-serif';
        var maxW = 0;
        for (var ti = 0; ti < teams.length; ti++) {
          var w = ctx.measureText(teams[ti][1]).width;
          if (w > maxW) maxW = w;
        }
        if (maxW > 0) fontPx = Math.min(r * 0.9, 100 * (1.45 * r) / maxW);
        ctx.restore();
      } catch (e) { fontPx = r * 0.62; }
      if (!(fontPx > 0)) fontPx = r * 0.62;

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      var full = 0, total = cols * rows;
      var eps = 0.012; /* gradient step, short-edge units */
      var drawn = [];
      for (var c = 0; c < cols; c++) {
        for (var rr2 = 0; rr2 < rows; rr2++) {
          var idx = rr2 * cols + c;
          var abbr = teams[idx][1];
          drawn.push(abbr);
          var cx = ox + (c + 0.5) * cell, cy = oy + (rr2 + 0.5) * cell;
          var X = cx / S, Y = cy / S;
          var p = phases[c][rr2];
          var patch = patchAt(c, rr2);
          var cres = patch ? patch.colour : P.accent;
          if (p >= 0.975) full++;
          /* Patch discs always show a real crescent of their colour:
             without this a patch landing on near-zero-phase discs would
             leave its colour to a 1px antialiased ring that can miss
             the exact hex entirely in pixels. */
          var pe = patch ? Math.max(p, 0.18) : p;

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.clip();
          if (pe >= 0.975) {
            ctx.fillStyle = cres;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          } else if (pe <= 0.03) {
            ctx.fillStyle = P.body;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          } else {
            /* crescent direction = phase-field gradient (side the
               phase increases towards); body shifted the other way */
            var gx = phaseAt(X + eps, Y) - phaseAt(X - eps, Y);
            var gy = phaseAt(X, Y + eps) - phaseAt(X, Y - eps);
            var gl = Math.sqrt(gx * gx + gy * gy);
            var ux, uy;
            if (gl > 1e-6) { ux = gx / gl; uy = gy / gl; }
            else { ux = Math.cos(fp.ang || 0); uy = Math.sin(fp.ang || 0); }
            var off = pe * 2.05 * r;
            ctx.fillStyle = cres;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
            ctx.fillStyle = P.body;
            ctx.beginPath();
            ctx.arc(cx - ux * off, cy - uy * off, r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          if (patch) {
            /* thin highlight ring in the patch colour, so the
               secondary accents read even on near-full-dark discs */
            ctx.beginPath();
            ctx.arc(cx, cy, r + cell * 0.055, 0, Math.PI * 2);
            ctx.strokeStyle = patch.colour;
            ctx.lineWidth = Math.max(1, S * 0.0022);
            ctx.stroke();
          }

          /* ---- abbreviation, centred on the disc, in the palette
             colour with the strongest luminance contrast against the
             disc's dominant fill (accent once phase passes half),
             OUTLINED in the best-contrast colour against the OTHER
             fill: at mid phase the body/accent boundary cuts straight
             through the letters, so a flat fill alone goes invisible
             on one side of the boundary (e.g. dark text over the dark
             body cap). The outline keeps every letter readable on
             both fills. ---- */
          var dom = (pe >= 0.5) ? cres : P.body;
          var other = (pe >= 0.5) ? P.body : cres;
          function bestContrast(fill) {
            var fl = lumOf(fill), col = P.ground, b2 = -1;
            for (var qi = 0; qi < palette.length; qi++) {
              var dd = Math.abs(lumOf(palette[qi]) - fl);
              if (dd > b2) { b2 = dd; col = palette[qi]; }
            }
            return col;
          }
          var textCol = bestContrast(dom);
          var strokeCol = bestContrast(other);
          ctx.save();
          ctx.font = '700 ' + fontPx.toFixed(2) + 'px Arial, Helvetica, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(1, fontPx * 0.09);
          ctx.strokeStyle = strokeCol;
          ctx.strokeText(abbr, cx, cy + fontPx * 0.03);
          ctx.fillStyle = textCol;
          ctx.fillText(abbr, cx, cy + fontPx * 0.03);
          ctx.restore();
        }
      }
      ctx.restore();

      var fullPct = total ? Math.round(full / total * 100) : 0;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        league: league.name,
        abbrs: drawn,
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'League', value: league.name },
          { name: 'Full %', value: fullPct + '%' }
        ]
      };
    }
  };
})();
