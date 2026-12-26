'use strict';
/* Old houses and old methods: BX, knob and tube, asbestos, mineral-insulated cable. */
{
const C = 'Behind old walls', plaster = () => { scene.wall('#b9a888'); cuts(L0(), 90, R0() - L0(), H - 200, 26, 'rgba(22,24,26,.35)', 26, .8); }, lath = () => { bg('#3b352c', ''); for (let y = 76; y < H; y += 30) rect(L0(), y, R0() - L0(), 21, '#94794f'); };
const bx = (p, w = 34) => armor(p, w, '#9aa39f'), tails = (x, y, a = [INK, PAPER], len = 90, w = 13) => a.forEach((c, i) => tube([[x, y], [x + (i - (a.length - 1) / 2) * 22, y - len * .5], [x + (i - (a.length - 1) / 2) * 34, y - len]], w, c));
work('bx', 'BX and MC', C, { who: 'Old armored cable feeds the hall. New box, new run, armor all the way.', end: 'Clad in steel', look(k) { scene.studs([70, 195, 320], { c: '#5a4a3a', run() { if (k > 3) bx([[230, H - 150], [230, H * .4], [212, H * .3], [160, H * .27], [116, H * .24], [100, H * .17], [100, 60]], 20); if (k > 10) armor([[288, H - 150], [288, 60]], 18, '#b9b3a0'); } }); if (k > 7) jbox(259, H - 130, 92); if (k > 7) coupling(230, H - 186, 30, 22); if (k > 10) coupling(288, H - 186, 28, 22); if (k > 9) strap(230, H * .6, 22, 0); if (k > 11) tag('Rough OK', 195, H * .16, 26, GRN, PAPER); } }, [
  st('Prove it dead', 'Live, dead, live', 12, V.rough('voltBx'), 'The cutter\'s own sheet says never on a live cable.'),
  st('Lay it in the cutter', 'Press the cable down in the groove', 9, V.rough('cutter'), 'It slits along the armor, not around it. Set the depth for thin MC.'),
  st('Crank it', 'Three or four turns. Quit when it goes easy', 12, V.rough('dialRoto'), 'It frees up when the armor is through. One more turn is one too many.'),
  st('Twist and pop', 'Back it off the other way', 16, V.turn('armor'), 'Two hands, opposite ways, then slide it off. Leave 6 in of wire.'),
  st('Trim the tail', 'Snip that sharp little spiral', 12, V.rough('tapTail'), 'Look for nicks while you are there. See copper, cut it back and start again.'),
  st('Tear the paper', 'Unwrap it back inside the armor', 12, V.rough('pushPaper'), 'AC has paper on each wire. MC has a plastic wrap. That is how you tell them apart.'),
  st('Red bushing', 'Push the bushing in between armor and wire', 9, V.rough('redhead'), 'Required on AC, and the inspector has to be able to see it. Optional on most MC.'),
  st('The skinny strip', 'That little aluminum bond strip in the BX', 12, V.rough('pickStrip'), 'Fold it back over the armor or snip it. The connector does the rest.'),
  st('Snug the locknut', 'Clockwise till it bites', 14, V.turn('lock'), 'Seat the connector, then the locknut. Check which armor it is listed for.'),
  st('Strap it', 'AC: a foot from the box, then every 4-1/2', 14, V.rough('strapAc'), 'AC every 4-1/2 ft, MC every 6. Both a foot from the box.'),
  st('Land the green', 'This run is MC. Its armor is not enough by itself', 14, V.rough('landGreen'), 'Ordinary MC needs its green landed on the box and the device.'),
  st('Old, old BX', 'No bond strip in it at all. Is the armor a ground?', 12, V.rough('pickOldBx'), 'No strip, no ground. Pull a new one before you hang a three-prong plug on it.'),
]);

const knobT = (x, y, k = 1) => at(x, y, 0, k, () => { disc(0, 0, 19, PAPER, 4); disc(0, 0, 11, PAPER, 3, 0); disc(0, 0, 4, INK, 0, 0); });
const kt = k => { bg('#3a342c', ''); if (k > 5) romex([[330, H], [330, 60]], 12, 15); for (const y of [H * .24, H * .5, H * .76]) box(L0(), y - 15, R0() - L0(), 30, WOOD, 3, 0); for (const x of [120, 230]) { if (k < 10) { tube([[x, 60], [x, H]], 9, INK, 0); for (const y of [H * .24, H * .5, H * .76]) { box(x - 9, y - 26, 18, 52, PAPER, 3, 0); } if (k < 9) for (const y of [H * .37, H * .63]) knobT(x, y, .8); } else if (k < 12) for (const y of [H * .24, H * .5, H * .76]) disc(x, y, 9, INK, 0, 0); else for (const y of [H * .24, H * .5, H * .76]) disc(x, y, 11, RED, 3); } };
work('knob', 'Pull the knob and tube', C, { who: 'A 1910 two-family. The insulation crew wants a letter that says no live knob and tube.', look: kt, end: 'Bucket of porcelain' }, [
  st('Trace the feed', 'Hot and neutral run apart. Follow this one', 14, V.rough('traceFeed'), 'They split at every tap, in mid-air. Two wires side by side may not be one circuit.'),
  st('Pull both fuses', 'The hot and the neutral', 12, V.rough('tapFuses'), 'Old panels fused the neutral too. Pull one and the other half can still bite.'),
  st('Prove against what?', 'There is no ground in knob and tube', 12, V.rough('pickProve'), 'Test each wire to an independent ground. The colors mean nothing in here.'),
  st('Find the 1974 job', 'Somebody tied into it. Where?', 12, V.rough('spotJob74'), 'NM cable and a wire nut hanging in the air. That is the danger, not the porcelain.'),
  st('New wires first', 'What order keeps the lights on?', 16, V.rough('seqLights'), 'Demo first and the tenants have no lights for a week.'),
  st('Fish the wall', 'Up from the cellar, round the blocking', 14, V.rough('traceFish'), 'Closed walls get fished. New work gets grounds, AFCI and GFCI.'),
  st('Cut both ends', 'At the panel and at every opening', 12, V.rough('tapEnds'), 'One end tied to a live tap and it is not dead. Air gap, cap, test again.'),
  st('Open the splice', 'Unwind the friction tape', 16, V.turn('untape'), 'A Western Union splice, soldered. Gray wire is tinned copper, not aluminum.'),
  st('Pop the knobs', 'Two hits apiece', 12, V.rough('tapKnobs'), 'Knobs every 4-1/2 ft, a hundred years ago. Keep a few for the dash.'),
  st('Reel it in', 'Pull the old wire down and coil it', 12, V.rough('pushReel'), 'The rubber crumbles in your hand. Scrap it, and wear the mask.'),
  st('Slide the tubes out', 'Out by the head, uphill side', 9, V.rough('tubes'), 'They sit tilted, head up, so gravity holds them. Do not hammer porcelain.'),
  st('Seal every hole', 'Firestop them', 12, V.rough('firestop'), 'Open holes between floors are a chimney. Now you can sign the letter.'),
]);

const cellarA = k => { scene.cellar(); const y = 130; if (k < 9) { tube([[L0(), y], [R0(), y]], 46, '#d9d5c6'); for (let x = -10; x < 400; x += 46) line(x, y - 22, x + 4, y + 22, 3, '#8d8875'); pg([[250, y + 14], [282, y + 20], [274, y + 44], [256, y + 36]], '#d9d5c6', 3); } pipe(L0(), 210, R0(), 210, 14, CU); box(L0() - 6, 236, R0() - L0() + 12, 28, WOOD, 3, 0); romex([[L0(), 250], [160, 246], [R0(), 254]], 12, 12); };
const stopTape = (y, s = 'ASBESTOS  DO NOT ENTER') => { at(195, y, -.03, 1, () => { box(-240, -18, 480, 36, YEL, 4); txt(s, 0, 2, 25); }); };
work('stop', 'Asbestos: stop', C, { who: 'A simple cellar circuit, right past that white pipe wrap.', end: 'Everybody breathing', look(k) { cellarA(0); if (k > 0) stopTape(H * .55); } }, [
  st('What stops the job?', 'One thing down here. Tap it', 12, V.rough('spotAsb'), 'White pipe wrap, 9 in floor tile, gray pebbly attic fill. Treat it as asbestos.'),
  st('Hands off it', 'Wait for a certified inspector', 8, V.rough('waitSurvey'), 'Not yours to sample, bag or sweep. A survey comes before the work.'),
  st('How big is it?', 'Which one could you do, with the training?', 12, V.rough('pickSmall'), 'Mass. lets trained trades do small jobs. Past that it is a licensed contractor.'),
  st('Which card?', 'For work that might disturb it', 12, V.rough('pickCard'), 'No card? Reroute the pipe or wait. Both are cheaper than a cleanup.'),
  st('Foam the spot', 'A good blob, then let go', 12, V.rough('holdFoam'), 'Shaving foam catches the dust. It is named in the Mass. rule for small holes.'),
  st('Drill through it', 'Slow. Stay in the foam', 12, V.rough('steadyFoam'), 'Never dry, never blow out the hole.'),
  st('Wipe it up wet', 'Wet rag, then into the marked bag', 14, V.rough('coverDust'), 'Wet wipe, then a HEPA vac. A broom or a shop vac just throws it in the air.'),
  st('Shut the air down', 'The crew is coming. Lock out the cellar fan', 9, V.rough('off', { dir: 'down', y: () => H * .5 - 55, back: () => cellarA(0), label: 'CELLAR FAN', red: 1 }), 'If the fan runs, the whole house gets it. Work power goes on GFCI.'),
  st('Stay behind the tape', 'Your good drill is in there', 8, V.rough('waitAir'), 'Back in only after the air test clears. Buy another drill.'),
]);

const tent = k => { bg('#8d9694', ''); if (k > 11) { scene.cellar(); pipe(L0(), 140, R0(), 140, 24, STEEL); return; } /* air is clear: plastic, fan and bags are gone */ if (k > 2) { rect(L0(), 60, R0() - L0(), H, '#a9bcc0'); for (let i = 0; i < 6; i++) { const x = 10 + i * 78, b = k > 4 ? Math.sin(time * 2 + i) * 8 : 0; tube([[x, 60], [x + 10 + b, H * .4], [x, H]], 3, 'rgba(232,224,203,.8)', 0); } } if (k < 9) { tube([[L0(), 140], [R0(), 140]], 48, '#d9d5c6'); for (let x = 0; x < 400; x += 50) line(x, 118, x + 4, 162, 3, '#8d8875'); } else pipe(L0(), 140, R0(), 140, 24, STEEL); if (k > 4) { box(286, H - 190, 96, 110, YEL, 5); disc(334, H - 134, 32, INK, 4); at(334, H - 134, time * 12, 1, () => { for (let i = 0; i < 4; i++) at(0, 0, i * T / 4, 1, () => box(-5, -26, 10, 26, STEEL, 2, 0)); }); } if (k > 9) { for (const x of [60, 130]) { pg([[x - 34, H - 76], [x - 40, H - 140], [x - 10, H - 164], [x + 10, H - 164], [x + 40, H - 140], [x + 34, H - 76]], YEL, 4); box(x - 7, H - 176, 14, 16, INK, 2, 0); } } };
work('abate', 'The abatement crew', C, { who: 'A licensed crew runs this one. You are on it for the week.', look: tent, end: 'Air is clear' }, [
  st('File the notice', 'When can the crew start?', 12, V.rough('pickNotice'), 'Ten working days ahead, for each building. Then signs, a sign-in log and a locked fan.'),
  st('Tape the vent', 'All the way round', 14, V.rough('traceVent'), 'Every vent, crack and doorway gets sealed before the sheeting goes up.'),
  st('Sheet the floor', 'Two layers. Keep pulling', 12, V.rough('pushSheet'), 'Floor: two layers of 6 mil, turned up the walls. Walls: two layers of 4 mil.'),
  st('Line up the decon', 'Walking in from outside', 16, V.rough('seqDecon'), 'Three rooms with flaps between. The only way in, and the only way out.'),
  st('Pull it negative', 'Turn up the fans to a hair past 0.02 inch', 12, V.rough('dialNegative'), 'The plastic sucks in, never out. At least 4 air changes an hour, day and night.'),
  st('Check with smoke', 'Tap the way it should drift', 12, V.rough('spotSmoke'), 'In. Always in. A smoke tube at the flap tells you in two seconds.'),
  st('Suit up', 'What goes on first?', 16, V.rough('seqSuit'), 'Fit-tested, clean shave, seal check. Everybody sounds like a scuba diver.'),
  st('Wet it down', 'Soapy water, all of it', 14, V.rough('coverWet'), 'Wet before, during and after, right up until it is in the bag.'),
  st('Lower it in the bag', 'Arms in the gloves. Do not drop it', 9, V.rough('glovebag'), 'One glove bag, one spot, used once. It never slides down to the next piece.'),
  st('Twist, bend, tape', 'Gooseneck it', 18, V.turn('bag'), 'Then a second bag over it, labeled. Sharp stuff goes in a drum.'),
  st('Coming out', 'What comes off first?', 16, V.rough('seqOut'), 'The mask is the last thing to go. Everything on you is still dust.'),
  st('Read the air', 'Which number lets people back in?', 12, V.rough('pickAir'), '0.010 fibers or less in every sample, taken by somebody who does not work for you.'),
]);

const miCable = (p, w = 24) => tube(p, w, CU), miBench = () => scene.bench('#5a6a63');
const mi = k => { scene.cellar(); for (let i = 0; i < 4; i++) { if (k > i * 3 - 1) { const y = 120 + i * 30; miCable([[L0(), y], [230 + i * 30, y], [250 + i * 30, y + 20], [250 + i * 30, H - 190]], 13); box(242 + i * 30, H - 206, 17, 26, OCHRE, 3); } } box(226, H - 182, 136, 108, RED, 5); txt('FIRE PUMP', 294, H - 128, 25, PAPER); if (k > 11) disc(294, H - 98, 9, AMB, 3); for (const x of [60, 160]) box(x, 104, 12, 122, STEEL, 3); };
work('mi', 'Mineral-insulated cable', C, { who: 'Copper tube, white powder, two hour fire rating. Fire pump feed.', look: mi, end: 'Organ pipes' }, [
  st('Work the bends out', 'Rub it straight with the block', 11, V.rough('straighten'), 'Once and done. Copper gets harder every time you bend it back.'),
  st('Cut it square', 'Saw it, back and forth', 11, V.rough('sawsquare'), 'The powder inside drinks water out of the air. Never leave an end open overnight.'),
  st('Before you strip it', 'What goes on the cable first?', 16, V.rough('seqGland'), 'Everybody makes one perfect end with the gland still sitting on the bench.'),
  st('Score the copper', 'Half way through. No more', 12, V.rough('dialScore'), 'Score half the wall. Then it breaks clean, flared out a hair.'),
  st('Peel it back', 'Roll it off like a sardine can', 16, V.turn('peel'), 'An inch at a time.'),
  st('Clean the wires', 'How do you get the powder off?', 12, V.rough('pickRag'), 'Dry cloth only. From here you have minutes, not hours.'),
  st('Meg it', 'Hold it a full minute', 10, V.rough('megmi'), 'Under 200 megohms dry, it has water in it. This one does.'),
  st('Cook the water out', 'Sweep the flame toward the open end only', 14, V.rough('coverCook'), 'Start a foot back and always move toward the end. Then let it cool.'),
  st('Thread the pot', 'Start it square', 14, V.turn('pot'), 'Brass threads itself onto the copper. Crooked at the start is crooked forever.'),
  st('Pack the compound', 'From one side only', 12, V.rough('pushPack'), 'Push till it comes out the far side. Pack from both and you trap air.'),
  st('Cap and crimp', 'Three dents round the rim', 12, V.rough('tapCrimp'), 'A little compound has to squeeze out. That is how you know it is full.'),
  st('Meg it again', 'Same minute, better number', 10, V.rough('megmi2'), '200 or better dry. Then ring out each wire and tag it, because they are all bare copper.'),
]);
}
