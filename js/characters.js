/* Original flat-style holiday + cosplay character heads (decorative only). */
(function () {
  var SKIN = "#f1c4a5", INK = "#2b2522", CHEEK = "#f08f86";
  var eyes = function (y, gap) {
    gap = gap || 7;
    return '<circle cx="' + (50 - gap) + '" cy="' + y + '" r="2.6" fill="' + INK + '"/>' +
           '<circle cx="' + (50 + gap) + '" cy="' + y + '" r="2.6" fill="' + INK + '"/>';
  };
  var cheeks = function (y) {
    return '<circle cx="39" cy="' + y + '" r="3.4" fill="' + CHEEK + '" opacity=".75"/>' +
           '<circle cx="61" cy="' + y + '" r="3.4" fill="' + CHEEK + '" opacity=".75"/>';
  };

  window.STM23_CHARACTERS = [
    { name: "Santa", bg: "#1f6b45", svg:
      '<path d="M27 58 Q27 93 50 95 Q73 93 73 58 Z" fill="#f7f3ee"/>' +
      '<rect x="33" y="40" width="34" height="30" rx="12" fill="' + SKIN + '"/>' +
      cheeks(60) + eyes(53) +
      '<circle cx="50" cy="60" r="3.6" fill="#e7957c"/>' +
      '<path d="M37 67 Q44 61 50 66 Q56 61 63 67 Q56 72 50 69 Q44 72 37 67Z" fill="#fff"/>' +
      '<path d="M31 41 Q36 15 60 17 Q75 19 80 35 Q71 30 64 34 L70 41 Z" fill="#d33a3a"/>' +
      '<rect x="27" y="36" width="46" height="9" rx="4.5" fill="#fff"/>' +
      '<circle cx="80" cy="36" r="6" fill="#fff"/>' },

    { name: "Astronaut", bg: "#3c5aa8", svg:
      '<rect x="20" y="49" width="7" height="14" rx="2.5" fill="#c9ccd3"/>' +
      '<rect x="73" y="49" width="7" height="14" rx="2.5" fill="#c9ccd3"/>' +
      '<circle cx="50" cy="56" r="26" fill="#f4f4f6"/>' +
      '<rect x="31" y="41" width="38" height="28" rx="14" fill="#1f2a44"/>' +
      '<path d="M38 52 Q41 46 50 46" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>' +
      '<circle cx="62" cy="60" r="2" fill="#fff" opacity=".5"/>' +
      '<rect x="35" y="80" width="30" height="7" rx="3.5" fill="#c9ccd3"/>' },

    { name: "Elf", bg: "#c8323c", svg:
      '<path d="M34 53 L19 43 L35 64 Z" fill="' + SKIN + '"/>' +
      '<path d="M66 53 L81 43 L65 64 Z" fill="' + SKIN + '"/>' +
      '<rect x="32" y="40" width="36" height="38" rx="15" fill="' + SKIN + '"/>' +
      cheeks(64) + eyes(57) +
      '<path d="M45 68 Q50 72 55 68" stroke="' + INK + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 45 Q40 9 72 12 Q60 22 70 45 Z" fill="#2e8b57"/>' +
      '<rect x="28" y="41" width="44" height="8" rx="4" fill="#1d5e3a"/>' +
      '<circle cx="73" cy="13" r="4.6" fill="#f2b73f"/>' },

    { name: "Ninja", bg: "#7a2d3a", svg:
      '<rect x="29" y="33" width="42" height="48" rx="19" fill="#1f1f26"/>' +
      '<rect x="32" y="50" width="36" height="13" rx="6.5" fill="' + SKIN + '"/>' +
      eyes(56.5) +
      '<path d="M38 52 L46 54 M62 52 L54 54" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="29" y="43" width="42" height="6" fill="#d33a3a"/>' +
      '<path d="M70 44 L84 39 L81 47 L86 52 L70 49 Z" fill="#d33a3a"/>' },

    { name: "Reindeer", bg: "#e8a52c", svg:
      '<path d="M37 37 L31 20 M31 27 L22 22 M34 31 L25 33 M63 37 L69 20 M69 27 L78 22 M66 31 L75 33" stroke="#7b4f33" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="29" cy="47" rx="8" ry="4.2" transform="rotate(-28 29 47)" fill="#94603f"/>' +
      '<ellipse cx="71" cy="47" rx="8" ry="4.2" transform="rotate(28 71 47)" fill="#94603f"/>' +
      '<rect x="33" y="36" width="34" height="46" rx="17" fill="#a8714f"/>' +
      '<ellipse cx="50" cy="71" rx="12.5" ry="9" fill="#ead0b2"/>' +
      eyes(53) +
      '<circle cx="50" cy="64" r="5.4" fill="#e2333b"/><circle cx="48" cy="62" r="1.6" fill="#fff"/>' },

    { name: "Wizard", bg: "#2a8585", svg:
      '<path d="M33 60 Q34 93 50 97 Q66 93 67 60 Z" fill="#dfe3e8"/>' +
      '<rect x="34" y="42" width="32" height="26" rx="11" fill="' + SKIN + '"/>' +
      eyes(54) +
      '<rect x="38" y="48" width="9" height="3.5" rx="1.75" fill="#dfe3e8"/><rect x="53" y="48" width="9" height="3.5" rx="1.75" fill="#dfe3e8"/>' +
      '<path d="M38 66 Q44 61 50 65 Q56 61 62 66 Q56 70 50 68 Q44 70 38 66Z" fill="#fff"/>' +
      '<path d="M29 45 Q46 30 52 5 Q58 28 71 45 Z" fill="#5b3fa0"/>' +
      '<ellipse cx="50" cy="45" rx="28" ry="5" fill="#46307f"/>' +
      '<path d="M50 22 l1.5 3 3.3.4-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.4z" fill="#f2c94c"/>' +
      '<circle cx="59" cy="36" r="1.6" fill="#f2c94c"/><circle cx="42" cy="38" r="1.3" fill="#f2c94c"/>' },

    { name: "Snowman", bg: "#23343a", svg:
      '<circle cx="50" cy="60" r="20" fill="#fbfbfb"/>' +
      '<rect x="34" y="19" width="32" height="24" rx="3" fill="#1e1e22"/>' +
      '<rect x="34" y="36" width="32" height="5" fill="#c8323c"/>' +
      '<rect x="27" y="40" width="46" height="6" rx="3" fill="#1e1e22"/>' +
      eyes(56) +
      '<path d="M50 60 L67 63.5 L50 66 Z" fill="#f08a24"/>' +
      '<circle cx="43" cy="71" r="1.5" fill="#333"/><circle cx="48" cy="73" r="1.5" fill="#333"/><circle cx="53" cy="73" r="1.5" fill="#333"/><circle cx="58" cy="71" r="1.5" fill="#333"/>' +
      '<rect x="31" y="77" width="38" height="8" rx="4" fill="#c8323c"/>' },

    { name: "Pirate", bg: "#d96a24", svg:
      '<rect x="33" y="40" width="34" height="40" rx="14" fill="' + SKIN + '"/>' +
      '<path d="M36 67 Q50 85 64 67 Q61 80 50 81 Q39 80 36 67 Z" fill="#5a3a24"/>' +
      eyes(57) +
      '<path d="M41 68 Q46 64 50 67 Q54 64 59 68" stroke="#5a3a24" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M31 51 Q31 29 50 29 Q69 29 69 51 Z" fill="#c8323c"/>' +
      '<circle cx="42" cy="40" r="2" fill="#fff"/><circle cx="52" cy="35" r="2" fill="#fff"/><circle cx="60" cy="43" r="2" fill="#fff"/>' +
      '<path d="M67 45 L81 40 L78 48 L83 54 L68 51 Z" fill="#c8323c"/>' +
      '<circle cx="33" cy="66" r="3.4" fill="none" stroke="#f2b73f" stroke-width="2"/>' }
  ];

  window.STM23_characterSVG = function (c, opts) {
    opts = opts || {};
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"' +
      (opts.title ? ' role="img" aria-label="' + c.name + '"' : ' aria-hidden="true" focusable="false"') + '>' +
      (opts.noBg ? '' : '<rect width="100" height="100" fill="' + c.bg + '"/>') + c.svg + '</svg>';
  };
})();
