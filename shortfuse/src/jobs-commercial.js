'use strict';
/* Offices, towers and what feeds them. */
{
const C = 'Big buildings', tw = () => scene.can('#5b6265');
const emt = (p, w = 20) => bentPipe(p, w, STEEL);
const office = k => { bg('#7d8a88', ''); rect(L0(), 60, R0() - L0(), 60, '#4a5254'); if (k > 1) { for (const x of [60, 200, 340]) line(x, 60, x, 104, 5, STEEL); box(L0(), 100, R0() - L0(), 10, STEEL, 3, 0); } if (k > 5) for (let i = 0; i < 3; i++) emt([[L0(), 92 - i * 13], [300 - i * 16, 92 - i * 13], [326 - i * 10, 110], [326 - i * 10, H * .42]], 10); if (k > 7) { box(296, H * .42, 60, 100, GRY, 4); } line(L0(), 122, R0(), 122, 6, PAPER); for (const x of [10, 130, 250, 370]) { rect(x, 118, 4, 14, PAPER); } if (k > 9) for (const x of [70, 190]) { box(x - 46, 122, 92, 16, k > 12 ? AMB : PAPER, 3); if (k > 12) { g.fillStyle = 'rgba(227,154,43,.25)'; g.beginPath(); g.moveTo(x - 46, 138); g.lineTo(x + 46, 138); g.lineTo(x + 100, H - 80); g.lineTo(x - 100, H - 80); g.fill(); } } rect(L0(), H - 80, R0() - L0(), H, BARE ? CONC : '#4e5a66'); line(L0(), H - 80, R0(), H - 80, 4); /* no desks till the board is up */ if (!BARE) for (const x of [90, 220]) { box(x - 50, H - 150, 100, 12, WOOD, 3); line(x - 40, H - 138, x - 40, H - 80, 5); line(x + 40, H - 138, x + 40, H - 80, 5); box(x - 18, H - 186, 40, 30, k > 12 ? '#9cc4d2' : INK, 3); } if (k > 11) box(140, H - 86, 34, 12, STEEL, 3); };
work('fitout', 'Office fit-out', C, { who: 'Third floor, bare deck. Tenant moves in the first of the month.', look: office, end: 'Desks lit' }, [
  st('Set the inserts', 'Knock one in at every chalk mark', 14, V.rough('inserts'), 'Goes in before the pour. Miss it and you are drilling concrete overhead.'),
  st('Level the trapeze', 'Run the nut till the bubble sits', 14, V.rough('trapeze'), 'Everything you hang on it copies it. Crooked rack, crooked pipes.'),
  st('Mark the stub', 'Half-inch EMT, 12 in stub. Take-up is 5', 12, V.rough('dialStub'), 'Half inch takes up 5, three-quarter 6, one inch 8. The number on the shoe wins.'),
  st('Bend the 90', 'Lean on it. Stop at 90', 12, V.rough('holdBend'), 'Heavy foot pressure, or it kinks. Go a hair past and let it spring back.'),
  st('Mark the offset', 'Get over a 4 in beam with 30 degree bends', 12, V.rough('dialOffset'), 'Depth times 2 at 30 degrees, 2.6 at 22-1/2, 1.4 at 45.'),
  st('Roll it over', 'Half a turn before the second bend', 12, V.rough('dialRoll'), 'Forget to roll it and you made a kick. Roll it crooked and you made a dog leg.'),
  st('Ream it', 'Knock the burr off the inside', 14, V.turn('ream'), 'The burr you leave is the wire you skin.'),
  st('Strap the run', '3 ft from the box, then every 10', 14, V.rough('strapEmt'), 'Within 3 ft of every box and fitting, then every 10 ft.'),
  st('Clip the lights', 'Four clips each. Hit them all', 12, V.rough('tapClips'), 'Clipped to the grid, and your cable never hangs on the ceiling wires.'),
  st('Make up the 277', 'Brown is this hot. Gray is its neutral', 14, V.rough('landLight277'), 'Brown, orange, yellow and gray is custom. The rule is to identify it and post it.'),
  st('Where to core', 'The scan is on the floor. Tap clear concrete', 12, V.rough('spotCore'), 'Scan first. Poke-throughs have a minimum spacing too, and the fire rating depends on it.'),
  st('Lights on', 'Throw the lighting panel', 9, V.rough('on', { back: on => { office(on ? 13 : 10); }, label: '277 LIGHTING' }), 'Three hundred feet of light. The foreman takes a picture of your rack, not of you.'),
]);

const pullLook = k => { scene.plant('#5b6265'); box(18, H * .3, 100, 150, GRY, 5); box(280, H * .3, 100, 150, GRY, 5); emt([[68, H * .3], [70, 130], [110, 100], [280, 100], [326, 130], [330, H * .3]], 34); if (k > 3 && k < 10) { reel(70, H - 120, .8, INK, k > 7 ? time : 0); } if (k > 8) for (const [i, c] of [BRN, ORG, YEL, GRY, GRN].entries()) { wire([[290 + i * 17, H * .3 + 14], [292 + i * 17, H * .3 + 130]], c, 9); wire([[30 + i * 17, H * .3 + 14], [32 + i * 17, H * .3 + 130]], c, 9); } if (k > 10) glow(195, 60, 10, GRN); };
work('pull', 'The big wire pull', C, { who: 'Four 500s and a ground, 300 feet, four 90s. Everybody on a radio.', look: pullLook, end: 'Head is out' }, [
  st('Prove the pipe', 'Drag the mandrel through', 9, V.rough('mandrel'), 'Better a mandrel finds the crushed 90 than four 500s do.'),
  st('Vac the string in', 'Hold the hose tight on the pipe', 12, V.rough('holdVac'), 'Foam mouse, a good seal on the hose, and listen for the thump.'),
  st('Step it up', 'What pulls what?', 16, V.rough('seqRope'), 'String pulls rope, rope pulls wire. String alone snaps at the last 90.'),
  st('Which side pays off?', 'It has to roll straight into the pipe', 12, V.rough('pickReel'), 'No S bends. Level the shaft, grease the holes, chock the stand.'),
  st('Tape both ends', 'Match the far end', 14, V.rough('landPhases'), 'Tape one end only and you get to ring out four identical blacks.'),
  st('Make up the head', 'Which one goes in the pipe?', 12, V.rough('pickHead'), 'Stagger the layers, tape it smooth, no loose edge to catch a bushing.'),
  st('Soap it', 'All over the head', 14, V.rough('coverSoap'), 'Lube the wire, not the rope. Soap on the rope and the capstan just spins.'),
  st('Where do you stand?', 'The rope is about to load up', 12, V.rough('spotStand'), 'Out of line, out of the coil. A right-angle sheave gets you there.'),
  st('PULL!', 'Hold it. Let off before the red', 13, V.rough('holdTug'), 'Steady hands on the tail do the pulling, not the switch.'),
  st('Cut off the bruise', 'Everything that was in the grip is scrap', 12, V.rough('tapBruise'), 'Cut it back a few feet past the grip, and leave slack on both ends.'),
  st('Meg it', 'Hold a full minute', 10, V.rough('megwire'), 'Before anything is landed. Drives, SPDs and meters come off the wire first.'),
]);

const shaft = k => { bg('#6b6f6c', 'brick'); for (const y of [H * .24, H * .5, H * .76]) { rect(L0(), y, R0() - L0(), 26, CONC); line(L0(), y, R0(), y, 4); line(L0(), y + 26, R0(), y + 26, 4); } for (const x of [80, 130, 180]) { if (k > 0) pipe(x, 60, x, H, 30, STEEL); for (const y of [H * .24, H * .5, H * .76]) { if (k > 7) ell(x, y, 24, 7, RED, 3, 0); } } if (k > 4) for (const y of [H * .32, H * .58]) { box(56, y, 150, 44, GRY, 4); for (const x of [80, 130, 180]) pg([[x - 12, y + 6], [x + 12, y + 6], [x + 6, y + 36], [x - 6, y + 36]], WOOD, 3, 0); } if (k > 6) for (const y of [H * .3, H * .56]) { box(260, y, 90, 100, GRY, 4); rect(272, y + 14, 66, 72, '#2a3033'); if (k > 9) { glow(305, y + 24, 7, GRN); } } };
work('riser', 'Forty-story riser', C, { who: 'Electric closets stacked floor over floor. 500s, top to bottom.', look: shaft, end: 'Power on forty' }, [
  st('Set the sleeve', 'Next deck up. Slide it under the laser', 12, V.rough('dialSleeve'), 'An inch off here and the pipe jogs on every floor for forty floors.'),
  st('Start at which end?', 'The reels are down in the lobby', 12, V.rough('pickShaft'), 'Going down, gravity does the work. Get the reels up while there is still a hoist.'),
  st('Feather the brake', 'Keep the speed in the middle', 12, V.rough('steadyBrake'), 'Going down it fails by running away. Going up it fails by tearing at the top.'),
  st('Which floors?', '500 copper. How far apart are the supports?', 12, V.rough('pickEvery'), 'Bigger wire, closer supports: 4/0 every 80 ft, 500 copper every 50.'),
  st('Drive the wedges', 'Top one first', 12, V.rough('wedges'), 'The weight pulls it tighter. Thunk.'),
  st('Tap it off', 'Same phase, same place, every floor', 14, V.rough('landTap'), 'A, B, C: front to back, top to bottom, left to right.'),
  st('Torque the lugs', 'The label says 375', 12, V.rough('dialCtLug'), 'By the label, every lug, with a wrench that clicks.'),
  st('Pack the hole', 'Mineral wool, stuffed tight', 10, V.rough('wool'), 'Wool to the depth the system calls for. Spray foam is not a firestop.'),
  st('Tool the red bead', 'All the way round, flush on top', 14, V.rough('traceBead'), 'One tested system, wool and sealant to match. Then a label with the system number.'),
  st('Bring it up', 'Floor by floor, no load', 9, V.rough('on', { back: on => shaft(on ? 10 : 9), label: 'RISER A' }), 'Voltage and rotation on every floor before anybody plugs in.'),
]);

const stick = (x, y, w = 200, o = {}) => { box(x, y - 32, w, 64, o.c || '#7c878a', 5); line(x + 8, y - 16, x + w - 8, y - 16, 3); line(x + 8, y + 16, x + w - 8, y + 16, 3); if (o.top !== 0) tag('TOP', x + w / 2, y - (o.flip ? -8 : 8), 17); };
const busRun = k => { scene.plant('#59625f'); const y = 128; for (const x of [70, 195, 320]) if (k > 1) { line(x - 24, 60, x - 24, y + 40, 5, STEEL); line(x + 24, 60, x + 24, y + 40, 5, STEEL); box(x - 36, y + 34, 72, 12, STEEL, 3); } for (let i = 0; i < 3; i++) if (k > 2 + i) { stick(L0() + i * 140, y, 138); } if (k > 6) for (const x of [L0() + 139, L0() + 279]) { box(x - 14, y - 38, 28, 76, GRY, 4); bolt(x, y, 9); } if (k > 8) { box(150, y + 32, 90, 110, GRY, 5); rect(160, y + 48, 70, 24, INK); at(246, y + 90, k > 10 ? -.7 : .7, 1, () => box(0, -7, 40, 14, RED, 3)); pipe(195, y + 142, 195, H - 170, 18); } box(130, H - 170, 130, 98, BLU, 5); disc(195, H - 124, 26, k > 10 ? AMB : INK, 4); };
work('busduct', 'Hang the bus duct', C, { who: '1,600 amps of plug-in bus down the length of the floor.', look: busRun, end: 'Bus is hot' }, [
  st('Find the piece', 'The print wants 14 next', 12, V.rough('spotStick'), 'Every stick is numbered to the print. Keep them dry and capped.'),
  st('Meg it on the floor', '1,000 volts, before it goes up', 10, V.rough('megstick'), 'Skipping this is the classic mistake. A bad stick is easy to fix down here.'),
  st('Level the hangers', 'Bubble in the middle', 14, V.rough('hangers'), 'And never where a joint lands. You have to get a wrench on it.'),
  st('This side up', 'Roll it until TOP is up', 12, V.rough('dialTop'), 'TOP to TOP, ground side to ground side. Every joint.'),
  st('Slide it in', 'Ease it. Do not force it', 9, V.rough('busstick'), 'Lift by the housing, two people an end. Never drag it together with the bolt.'),
  st('Snap the head off', 'Turn the outer head till it shears', 14, V.turn('shear'), 'CRACK. The outer head breaks off at the right torque. The number depends on the maker.'),
  st('Find the one you missed', 'It still has its outer head', 12, V.rough('spotMissed'), 'Count the little hexes in the bucket. One per joint, or somebody goes back up.'),
  st('Meg the joint', 'Every joint, not just the last one', 10, V.rough('megjoint'), 'Test only at the end and you hunt one bad joint through 200 ft.'),
  st('Before you plug in', 'Hanging a bus plug. What first?', 16, V.rough('seqPlug'), 'OFF first, every maker. Never plug in with a load on it.'),
  st('Light the bus', 'No load on it yet', 9, V.rough('on', { back: () => busRun(9), label: 'BUS 1,600 A' }), 'Upstream first, every plug switched off. Let it sit, then add load.'),
  st('Scan it warm', 'Find the hot joint', 12, V.rough('spotHot'), 'A loose joint shows up as heat. Shut it down and fix it, then scan every year.'),
]);

const bank = k => { scene.dirt(110); if (k < 11) { pg([[60, 108], [330, 108], [310, H - 70], [80, H - 70]], '#3a2d21', 5, 0); } if (k > 1 && k < 9) for (const x of [70, 306]) box(x, 100, 16, H - 180, YEL, 4); const X = [130, 195, 260], Y = [H - 200, H - 140]; if (k > 8) { box(92, H - 246, 206, 156, k > 9 ? '#a5564a' : CONC, 5, 0); } if (k > 3) for (const x of X) for (const y of Y) { disc(x, y, 24, GRY, 4, 0); disc(x, y, 16, INK, 0, 0); if (k > 11) disc(x, y, 7, YEL, 2, 0); } if (k > 10) { tube([[80, H - 290], [310, H - 290]], 9, RED, 0); } };
work('ductbank', 'Bury a duct bank', C, { who: 'Six 4-inch pipes from the street to the building, in concrete.', look: bank, end: 'Under the road' }, [
  st('Call before you dig', 'What happens first?', 16, V.rough('seqDig'), 'Business days, not weekends. Most towns want a trench permit too.'),
  st('Drop the box in', 'Six feet deep. Nobody goes in first', 9, V.rough('trench'), 'Protection at 5 ft, a ladder at 4. Dirt weighs more than your truck.'),
  st('Pitch the bottom', 'Tip it 4 inches in 100 feet, toward the manhole', 12, V.rough('dialPitch'), 'Toward the manhole, away from the building. No bellies.'),
  st('Glue and quarter-turn', 'Push, twist, and hold it', 12, V.rough('holdGlue'), 'Let go early and it creeps back out. Then concrete gets in the joint.'),
  st('Snap the spacers', 'One at every mark', 12, V.rough('spacers'), 'Concrete has to get all the way round each pipe. Keep the couplings staggered.'),
  st('Tie it down', 'Drive the stakes. It wants to float', 14, V.rough('stakes'), 'Empty pipe floats in wet concrete. Ask the guy in hip boots standing on it.'),
  st('Cap every end', 'All six, then count them', 12, V.rough('caps'), 'One open end is one pipe full of concrete.'),
  st('Pour it even', 'Left, right, left. Keep it level', 12, V.rough('steadyBank'), 'Low and slow, both sides. Vibrate it, but keep the vibrator off the pipe.'),
  st('Dye it red', 'All across the top', 14, V.rough('coverDye'), 'Red means electric. It saves the next guy with an excavator.'),
  st('Roll the tape', 'A foot up, not on the pipe', 12, V.rough('dialTape'), 'About a foot over the bank, so the digger sees tape before trouble.'),
  st('Mandrel every pipe', 'Drag it through, all six', 11, V.rough('sixpipes'), 'Half an inch under the pipe size. Leave mule tape in every one and cap the spares.'),
]);

const gear = k => { scene.plant('#59625f'); for (let i = 0; i < 3; i++) if (k > i * 1.2) { const x = 20 + i * 84; box(x, 110, 82, H - 190, '#7c8a8c', 5); for (let q = 0; q < 3; q++) { box(x + 10, 130 + q * (H - 230) / 3, 62, (H - 260) / 3, GRY, 3); box(x + 32, 144 + q * (H - 230) / 3, 18, 26, k > 11 ? (q ? GRN : RED) : INK, 2, 0); } } if (k > 5) { box(290, H - 220, 96, 142, SLATE, 5); for (let i = 0; i < 6; i++) line(302, H - 200 + i * 11, 374, H - 200 + i * 11, 4); txt('75', 338, H - 104, 34, PAPER); } if (k > 7) armor([[272, 150], [320, 140], [338, 200], [338, H - 220]], 18); if (k > 11) { glow(330, 110, 14, AMB); } };
work('gear', 'Switchgear and a transformer', C, { who: 'New 480 gear, and a 75 kVA to make 208/120 for the offices.', look: gear, end: 'She is singing' }, [
  st('Level the pad', 'Shim it. The breakers will tell on you', 14, V.rough('gearpad'), 'Out of level and the sections never mate and the breakers never rack.'),
  st('Roll it in', 'Slow. It is top-heavy', 12, V.rough('steadySkates'), 'Six guys, four skates, one doorway half an inch too narrow.'),
  st('Bolt up', 'What gets bolted first?', 16, V.rough('seqGear'), 'Start every bolt by hand before you tighten any.'),
  st('Stack the washers', 'From the bus out', 11, V.rough('washers'), 'The crown faces the nut. Upside down, it cannot keep the squeeze on.'),
  st('Cross pattern', 'Follow the numbers', 12, V.rough('cross'), 'In passes, to the number on the label. One bolt to full first cocks the joint.'),
  st('Stripe it', 'One swipe across nut and bar', 12, V.rough('tapStripe'), 'Torque first, stripe second. The stripe is a promise.'),
  st('Free the core', 'Loosen the hold-downs. Leave them in', 12, V.rough('holdCore'), 'Bolted solid it hums the whole floor. Pull the painted shipping braces too.'),
  st('Land the 480', 'Three hots and no neutral. Match the tags', 14, V.rough('landDelta'), 'Three hots and a ground. A delta primary has no place for a neutral.'),
  st('Bond it once', 'Neutral to ground: how many places?', 12, V.rough('pickBond'), 'At XO or the first disconnect. One or the other, with the ground wire right there.'),
  st('Land the 208', 'X1, X2, X3 and the neutral', 14, V.rough('landWye'), 'Black, red, blue and white on this side. Brown, orange, yellow on the other.'),
  st('Energize it', 'Nothing on it yet', 9, V.rough('on', { back: on => gear(on ? 11 : 10), label: 'XFMR T-1' }), 'No load first. That hum is 120 cycles, somewhere between B flat and B.'),
  st('Read the volts', 'Phase to phase, to neutral, to ground', 12, V.rough('voltGear'), '208, 120, and 120 to ground. If the ground reading wanders, the bond is missing.'),
]);

const ctcab = k => { scene.cellar(); box(40, 90, 200, H - 200, GRY, 6); rect(54, 104, 172, H - 228, '#2a3033'); for (const [i, c] of [BRN, ORG, YEL].entries()) { const x = 84 + i * 56; line(x, 104, x, H - 124, 16, CU); if (k > 1) { box(x - 24, H * .4, 48, 42, INK, 4); disc(x, H * .4 + 21, 12, CU, 3, 0); disc(x + 16, H * .4 + 8, 4, PAPER, 0, 0); } if (k > 4) tube([[x, H * .4 + 44], [x + 10, H * .66], [270, H * .66 + i * 8], [306, H * .54]], 5, c, 0); } if (k > 2) { box(276, H * .5, 80, 50, INK, 4); for (let i = 0; i < 4; i++) box(284 + i * 17, H * .5 + 8, 11, 32, k > 6 ? PAPER : RED, 2, 0); } if (k > 7) meterCan(316, H * .3, .72, { t: k > 9 ? '00318' : '00000' }); if (k > 9) padlock(352, H * .3 + 50, .4, AMB); };
work('meters', 'CT metering', C, { who: 'A big 800 amp service. The power company owns this part, and you ride with their tech.', look: ctcab, end: 'Every kilowatt counted' }, [
  st('Which metering?', '800 amps', 12, V.rough('pickMetering'), 'Around here, over 400 amps goes to CTs. Check with your utility.'),
  st('Which way in?', 'The dot goes toward the line side', 12, V.rough('pickDot'), 'H1 to the line. One CT backward and the meter reads about a third.'),
  st('Short them first', 'Three shorting screws, before you touch a wire', 12, V.rough('shorts'), 'A CT with nothing hooked to it can make thousands of volts. Shorted, it is safe.'),
  st('Wire the test switch', 'Match current with its own phase', 14, V.rough('landSwitch'), 'Each current with its own voltage, and the secondary grounded in one place only.'),
  st('Plan the last part', 'Switch is wired, shorts are in. What order from here?', 16, V.rough('seqLoop'), 'The meter gives the CTs somewhere to go. Only then do the shorts come out.'),
  st('Check the jaws', 'This can came off another job. One jaw got hot', 12, V.rough('spotJaw'), 'Cooked jaws get replaced. Bend them back and they cook again.'),
  st('Set the meter', 'Square, firm, all at once', 9, V.rough('setmeter'), 'Gloves, face shield, no load. Half seated on one side is how sockets burn.'),
  st('Do the math', 'CTs are 800 to 5. Clamp says 2 amps', 12, V.rough('pickRatio'), '800 to 5 is 160 to 1, so 2 A means 320. Get it wrong and every bill is wrong.'),
  st('Seal it', 'Snap', 12, V.rough('pushTag'), 'Only the utility cuts that seal. Call first, or explain it to them later.'),
  st('What is a CT?', 'A donut round the big copper. Slide it down', 11, V.rough('gapCt'), 'Too big for a plain meter. The CT sends it 5 amps, and the bill multiplies it back.'),
]);

const fa = k => { scene.wall('#a9b0a4'); rect(L0(), 60, R0() - L0(), 40, '#6b7470'); line(L0(), 100, R0(), 100, 4); box(26, H * .36, 110, 150, RED, 5); rect(40, H * .36 + 14, 82, 44, k > 10 ? '#b8c4a6' : INK); if (k > 10) txt('NORMAL', 81, H * .36 + 37, 19); for (let i = 0; i < 3; i++) disc(54 + i * 26, H * .36 + 84, 7, k > 10 && !i ? GRN : k > 7 && k < 11 && i === 1 ? AMB : INK, 2, 0); if (k > 2) pipe(80, H * .36, 80, 97, 15, STEEL); if (k > 6) for (const x of [180, 270, 360]) { ell(x, 122, 30, 12, PAPER, 4); ell(x, 132, 18, 7, PAPER, 3); } if (k > 6) { box(280, H * .42, 50, 64, RED, 4); box(288, H * .42 + 30, 34, 12, PAPER, 2, 0); box(200, H * .32, 46, 56, RED, 4); disc(223, H * .32 + 18, 11, PAPER, 3, 0); } if (k > 1) { box(166, H - 200, 60, 80, GRY, 4); padlock(196, H - 160, .6); } };
work('firealarm', 'Fire alarm', C, { who: 'Four floors, one loop, and a fire inspector coming Thursday.', look: fa, end: 'System normal' }, [
  st('Before you touch it', 'Who gets a phone call?', 12, V.rough('pickCall'), 'Put it on test with both. Write down the name and the time.'),
  st('Lock the breaker on', 'Its own circuit, marked in red', 9, V.rough('lockon'), 'Nothing else on it. No GFCI, no AFCI, and the breaker number posted at the panel.'),
  st('Pull the red cable', 'Along the hooks, off the grid wires', 14, V.rough('traceCable'), 'On its own supports. Never on the ceiling wires, never strapped to somebody\'s pipe.'),
  st('Check it bare', 'Meter the pair before devices go on', 12, V.rough('pickBare'), 'No shorts, no grounds, nothing connected. Bare pairs only.'),
  st('In and out', 'How does the wire go under the screw?', 12, V.rough('pickInOut'), 'The wire has to break at every device. That is what supervision is.'),
  st('End of the line', 'Where does the resistor go?', 12, V.rough('spotEol'), 'At the farthest device. The panel maker sets the value, so read the sheet.'),
  st('Twist the heads on', 'Leave the dust cap on', 10, V.turn('smoke'), 'Caps come off when the sanding stops, not before.'),
  st('Break it on purpose', 'Lift one wire. What should the panel say?', 12, V.rough('pickLifted'), 'On a regular two-wire zone: open is trouble, short is alarm.'),
  st('Test every one', 'Canned smoke, every head', 12, V.rough('heads'), 'All of them, not one per floor. The attestation says all of them.'),
  st('Prove it gets out', 'Pull it and wait for dispatch', 9, V.rough('pullfire', { dir: 'down', y: () => H * .55, back: () => fa(9), label: 'PULL STATION', on: 'READY', off: 'FIRE', red: 1 }), 'Horns are half of it. The signal has to reach the fire department.'),
  st('Wrap it up', 'What comes first?', 16, V.rough('seqWrap'), 'Left on test over a weekend is no fire alarm at all.'),
]);
function wall0() { scene.wall('#a9b0a4'); }
}

/* a patient room: two feeds, two grounds, red ones that never go out */
{
const spots = [[96, 0], [162, 1], [228, 1], [294, 0]], RED1 = '#c8352b', hy = () => H * .4, grade = (x, y, r) => { recept(x, y, .74, { c: r ? RED1 : '#f3efe4' }); disc(x, y, 3.2, GRN, 0, 0); };
const bed = (k = 99) => { scene.wall('#d6d2be'); const y = hy(); box(48, y - 62, 294, 124, '#dfe5e4', 5); rect(56, y - 52, 278, 8, '#9fb4b1'); if (BARE && k > 1) { rect(140, 60, 110, y - 122, '#2f2a22'); armor([[182, 60], [182, y - 62]], 18, '#9aa39f'); line(176, 60, 176, y - 62, 3, GRN); for (const x of [140, 250]) scene.steel(x, 60, y - 62, 20); } /* the bay is open till the board goes up */ if (k > 1) for (const [x, r] of spots) if (k > 4 || r && k > 3) grade(x, y + 6, r); if (k > 5) for (const [x, r] of spots) if (r) { box(x - 24, y + 42, 48, 13, PAPER, 1.5, 0); txt('CR-2 14', x, y + 49, 10, INK); }
  box(70, H - 190, 250, 44, '#eef2f1', 8); box(80, H - 206, 74, 26, '#ffffff', 10); box(60, H - 236, 14, 130, STEEL, 4); box(316, H - 206, 12, 100, STEEL, 4); for (const x of [84, 306]) disc(x, H - 78, 11, INK, 3); if (k > 6) { box(262, y - 132, 84, 58, '#1d2a30', 5); g.strokeStyle = '#58e08a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 70; i++) { const u = (i / 70 + time * .4) % 1, v = u > .45 && u < .6 ? Math.sin((u - .45) / .15 * T) * 18 : 0; i ? g.lineTo(269 + i, y - 103 - v) : g.moveTo(269, y - 103 - v); } g.stroke(); } };
/* the street is gone. A second here is about two on the wall clock: the engine catches, then each switch throws itself */
let dk = 0; const dark = sec => { const n = Math.min(9, Math.floor(sec * 2)), at = [3.1, 3.8, 5], on = at.filter(t => sec > t).length; if (sec < .3) dk = 0; if (dk < 1 && sec > 1.3) { dk = 1; tone(38, 3.6, .3, 'sawtooth', 62); snd.scrape(300, .3); } if (dk && dk <= on) { dk++; snd.clang(); kick(8); }
  bed(9); g.fillStyle = `rgba(8,10,20,${on > 1 ? .18 : on ? .6 : .8})`; g.fillRect(-OX, 0, W + 2 * OX, H); if (on > 1) { g.save(); g.globalAlpha = .35; for (const [x, r] of spots) if (r) glow(x, hy(), 40, RED1); g.restore(); }
  ['Life safety', 'Critical', 'Equipment'].forEach((t, i) => tag(t, 75 + i * 120, 96, 19, on > i ? AMB : DIM, INK)); if (on > 1) tag(Math.floor(at[1] * 2) + ' seconds', 195, H * .66, 46, AMB, INK); else txt(String(n), 195, H * .6, 90, PAPER, 'center', 1); if (!on) txt(sec > 1.3 ? 'The engine catches' : 'Dark', 195, H * .6 + 70, 26, PAPER); };
work('bed', 'Patient room', 'Hospital', { who: 'Somebody is going to be on a monitor in this bed. It gets two of everything.', end: 'Power fails, monitor does not', look: bed }, [
  st('Two feeds', 'What feeds the outlets at one bed?', 12, V.rough('pickFeeds'), 'One normal, one critical. Lose either panel and the bed still has power.'),
  st('Which cable?', 'It needs two separate grounds', 12, V.rough('pickMc'), 'The armor is one ground. The insulated green inside is the other. Both have to be there.'),
  st('Land it', 'Critical feed. Green goes to the outlet', 14, V.rough('landCritical'), 'Insulated copper green, all the way to the screw on every outlet at the bed.'),
  st('How many?', 'At a regular patient bed', 12, V.rough('pickEight'), 'Eight at a regular bed and 14 in critical care. A duplex counts as two.'),
  st('Snap them in', 'Hospital grade. Look for the green dot', 12, V.rough('tapGrade'), 'The dot means it was built to hold a plug and take a beating.'),
  st('Mark the red ones', 'Panel and circuit, on the critical outlets', 12, V.rough('tapMark'), 'When a pump alarms at 3 am, nobody has time to trace a circuit.'),
  st('Kill the street', 'Pull the normal power and watch the monitor', 9, V.rough('off', { label: 'NORMAL', hold: 5.6, back: (d, sec) => dark(sec) }), 'Ten seconds, and the generator has the critical branch. The red ones come back first.'),
]);
}
