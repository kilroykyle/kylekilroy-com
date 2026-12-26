'use strict';
/* The parts of a house that come before the first box and after the last plate, and the inspector who stands between. */
{
const C = 'Start to finish', dirt = () => bg('#4a3a2b', '');
/* smoke alarm, ringing or not */
const horn = (x, y, on, k = 1) => { disc(x, y, 40 * k, PAPER, 5); disc(x, y, 25 * k, '#d9d6cb', 3, 0); disc(x + 15 * k, y - 15 * k, 5 * k, on ? RED : GRN, 0, 0); if (on) for (let i = 0; i < 3; i++) { const q = (time * 1.6 + i / 3) % 1; g.globalAlpha = 1 - q; ring0(x, y, (42 + q * 34) * k); g.globalAlpha = 1; } };
const ring0 = (x, y, r) => { g.lineWidth = 5; g.strokeStyle = HOT; g.beginPath(); g.arc(x, y, r, 0, T); g.stroke(); };
const cab = k => { scene.wall('#6f6a60', 'conc'); panel(195, H * .46, 200, H * .62, { n: 6, on: () => k > 2 }); if (k > 0) for (let i = 0; i < 5; i++) { const x = 135 + i * 30; tube([[x, 60], [x, H * .15]], 13, i % 2 ? PAPER : '#e8c22e'); } if (k > 1) { box(306, H * .3, 66, 130, PAPER, 3); for (let i = 0; i < 7; i++) line(314, H * .3 + 16 + i * 16, 358 - (i % 3) * 9, H * .3 + 16 + i * 16, 3); } };
work('start', 'From dirt to keys', C, { who: 'Somebody has to be first on the lot and last out the door.', look: cab, end: 'Keys handed over' }, [
  st('Plumb the temp pole', 'Swipe it upright, then let go. Watch the bubble', 14, V.rough('pole'), 'Braced both ways, with GFCI receptacles. No saws on this lot until it is hot.'),
  st('Clamp the rebar', 'Copper to the steel in the footing. Clamp it', 16, V.turn('ufer'), '20 ft of rebar in the footing beats any rod. Use a clamp listed for it.'),
  st('Get it off the dirt', 'Lift the bars 3 inches. The truck is backing in', 14, V.rough('lift'), '2 in. of concrete all around it, at least. Inspector looks before the pour.'),
  st('What goes in first?', 'Panel is open and every cable is in', 16, V.rough('seqPanel'), 'Hots last, over the top. Main is outside, so grounds and neutrals get separate bars.'),
  st('One to a hole', 'One neutral under every screw', 12, V.rough('neutrals'), 'Two neutrals under one screw works loose and floats. One each.'),
  st('Chain the red', 'Cable from the last smoke, up to this one. Match them', 18, V.rough('landSmoke'), '14/3 from one to the next. Leave a red capped and half of them sleep through it.'),
  st('Which one is dead?', 'You hit TEST. One is not screaming', 12, V.rough('spotQuiet'), 'Press one and all of them go. If one stays quiet, somebody left the red wire capped.'),
  st('Write it down', 'What goes on the directory?', 12, V.rough('pickDirectory'), 'Clear and specific, so a stranger can find it in the dark.'),
  st('Hands off', 'Wait for the wire inspector', 8, V.rough('waitLook'), 'Nothing gets covered until it is inspected. Hands in your pockets.'),
]);
/* what he is looking at, building by building */
const HANDS = id => { const J = q => JOBS.find(j => j.id === q); if (id === 'decker') J('bx').look(11); else if (id === 'hospital') { scene.wall('#d6d2be'); scene.studs([60, 195, 330], { steel: 1, run() { armor([[125, 60], [125, H * .52]], 18, '#9aa39f'); armor([[265, 60], [265, H * .52]], 18, '#9aa39f'); } }); for (const [x, c] of [[125, GRY], [265, RED]]) { jbox(x, H * .56, 74); tag(c === RED ? 'Critical' : 'Normal', x, H * .67, 18); } } else if (id === 'tower') J('fitout').look(8); else if (id === 'factory') J('hazloc').look(4); else if (id === 'house' || id === 'four1') J('romex').look(11); else J('bx').look(11); };
}
