'use strict';
/* Motors, gas rooms, a process panel, and an auto plant that has to run again in weeks. */
{
const C = 'Factories', cab = () => scene.can('#5b6265');
const shop = k => { scene.plant('#59625f'); motor(150, H - 128, 1.05, { a: k > 9 ? time * 8 : 0 }); box(238, H - 176, 90, 96, STEEL, 5); disc(283, H - 128, 26, TEAL, 4, 0); if (k > 1) { box(60, 110, 120, 176, GRY, 5); disc(96, 150, 12, k > 9 ? GRN : INK, 3, 0); disc(144, 150, 12, k > 9 ? INK : RED, 3, 0); box(84, 190, 72, 70, INK, 3, 0); } if (k > 4) { armor([[120, 286], [120, H - 260], [138, H - 200]], 18); } if (k > 6) { box(250, 150, 60, 110, GRY, 4); disc(280, 182, 15, GRN, 4, 0); disc(280, 228, 15, RED, 4, 0); tube([[180, 200], [250, 200]], 9, RED); } };
work('motor', 'Wire a motor', C, { who: 'A 10 horse on a coolant pump, 208 three phase, with a start and stop station.', look: shop, end: 'Pumping' }, [
  st('Size the wire', 'The table says 30.8 amps for 10 hp at 208', 12, V.rough('pickMotorWire'), 'Table amps times 1.25 for the wire. The nameplate is for the overloads.'),
  st('Prove it dead', 'Known live, the motor leads, known live', 12, V.rough('voltMotor'), 'Your lock is on the disconnect. Test anyway.'),
  st('Meg the windings', 'Hold it a full minute', 10, V.rough('megmotor'), '500 volts on a motor this size. If there is a drive, lift its leads off first.'),
  st('Tie the wye', 'Nine leads, low volts. Which three tie together?', 12, V.rough('spotWye'), 'Low wye: 1-7, 2-8, 3-9 to the lines, and 4-5-6 tied to each other.'),
  st('Land the lines', 'L1, L2, L3 and the ground', 14, V.rough('landMotor'), 'Rings on every lead in the peckerhead, bolted, then taped like you mean it.'),
  st('Set the heaters', 'Nameplate says 28 A. Service factor 1.15', 12, V.rough('dialOverload'), 'Up to 125 percent of the nameplate with a 1.15 service factor. 28 makes 35.'),
  st('Wire the seal-in', 'Where does the holding contact go?', 12, V.rough('pickSealIn'), 'It holds around START when you let go. Lose power and it drops out and stays out.'),
  st('Bump it', 'A quick tap. Do not hold it', 12, V.rough('holdStart'), 'With the coupling apart. Some pumps come unscrewed if you run them backward.'),
  st('It ran backward', 'How do you turn it around?', 12, V.rough('pickAround'), 'Lock it out, swap any two, bump it again. On a drive, swap the output side.'),
  st('Clamp all three', 'Tap each leg', 12, V.rough('voltClamp'), 'Close to each other and under the nameplate. One low leg is a bad connection.'),
]);

const gas = k => { bg('#4d5659', 'brick'); floor(H - 74, CONC); box(L0(), H - 180, 130, 106, RED, 5); txt('GASOLINE', 58, H - 128, 25, PAPER); if (k > 0) { pipe(230, 60, 230, H * .36, 28); pipe(230, H * .36, 230, H - 190, 28); } if (k > 1) { box(196, H * .42, 68, 86, GRY, 5); disc(230, H * .42 + 43, 20, STEEL, 4, 0); } if (k > 8) { box(276, H * .42 + 20, 54, 36, RED, 4); txt('SEAL', 303, H * .42 + 38, 18, PAPER); } if (k > 9) { box(190, H - 190, 82, 90, GRY, 5); for (const [a, b] of [[-28, -30], [28, -30], [-28, 30], [28, 30]]) bolt(231 + a, H - 145 + b, 7); disc(231, H - 145, 14, GRN, 4, 0); } };
work('hazloc', 'Where gas can be', C, { who: 'A fuel pump room. Any spark in the pipe has to stay in the pipe.', look: gas, end: 'Sealed' }, [
  st('Read the room', 'Vapor is there on a normal day', 12, V.rough('pickRoom'), 'Division 1 is normal days. Division 2 is only when something leaks.'),
  st('Count the threads', 'Spin it in. Five full threads, wrench tight', 18, V.turn('pipe'), 'The flame has to cool on its way out along the threads. That is what they are for.'),
  st('Set the seal', 'How far from the box?', 12, V.rough('dialSeal'), 'Within 18 inches, and closer is better. Less pipe for a flame to run up.'),
  st('How full?', 'Wire fill inside a plain seal fitting', 12, V.rough('pickFill'), 'A quarter full, unless the fitting is listed for more.'),
  st('Before you pour', 'What comes first?', 16, V.rough('seqPour'), 'Test before the pour. After it, that wire is there forever.'),
  st('Pack the dam', 'Stuff the fiber down between the wires', 10, V.rough('dam'), 'Spread the wires apart. The compound has to touch each one all the way round.'),
  st('Mix it', 'Round and round. The clock is running', 16, V.turn('mix'), 'Clean cup, cold clean water, two of powder to one of water. It sets up fast.'),
  st('Pour the seal', 'Fill it to the line and stop', 12, V.rough('holdPour'), 'As deep as the trade size, never less than 5/8. Then tag it so nobody asks.'),
  st('Let it cure', 'Do not energize it. Do not touch it', 8, V.rough('waitCure'), 'Hours for gasoline, days for the nastier gases. It is on the package.'),
  st('Every bolt back', 'All six, no exceptions', 14, V.rough('xpbolts'), 'One missing bolt and it is not an explosionproof box. It is just a box.'),
]);
function clockFace(x, y, h) { disc(x, y, 54, PAPER, 6); for (let i = 0; i < 12; i++) line(x + Math.sin(i * T / 12) * 40, y - Math.cos(i * T / 12) * 40, x + Math.sin(i * T / 12) * 46, y - Math.cos(i * T / 12) * 46, 4, SLATE); line(x, y, x + Math.sin(h) * 26, y - Math.cos(h) * 26, 7); line(x, y, x + Math.sin(h * 6) * 38, y - Math.cos(h * 6) * 38, 5, RED); disc(x, y, 6, RED, 0, 0); }

const proc = k => { scene.plant('#4d5659'); box(24, 96, 190, H - 200, GRY, 6); rect(38, 110, 162, H - 228, '#e9edf6'); if (k > 2) for (const y of [150, 232, 314]) { box(50, y, 138, 14, STEEL, 2, 0); for (let i = 0; i < 6; i++) box(54 + i * 22, y - 24, 18, 42, [INK, BLU, BLU, RED, GRN, INK][i], 2, 0); } if (k > 7) for (let i = 0; i < 6; i++) disc(63 + i * 22, 218, 4, Math.sin(time * 5 + i * 2) > 0 ? GRN : INK, 0, 0); if (k > 1) for (let i = 0; i < 3; i++) tube([[70 + i * 44, 60], [70 + i * 44, 100]], 18, INK); box(232, H - 150, 160, 24, STEEL, 4); for (const x of [250, 310, 370]) disc(x, H - 116, 11, INK, 3); for (let i = 0; i < 3; i++) box(232 + ((i * 60 + (k > 11 ? time * 40 : 0)) % 170), H - 190, 36, 38, WOOD, 4); motor(306, H - 300, .6, { a: k > 9 ? time * 7 : 0 }); };
work('panel', 'A line in a factory', C, { who: 'One control panel, one conveyor, and a plant manager checking a watch.', look: proc, end: 'Good parts' }, [
  st('Glands in tight', 'Snug it down on the cable', 14, V.turn('gland'), 'The jacket goes all the way through the gland, with a bit showing inside.'),
  st('Stage the colors', 'Red is control. What is orange?', 12, V.rough('pickOrange'), 'Black power, red AC control, blue DC, orange still live. It teaches you once.'),
  st('Crimp the ferrule', 'Squeeze till the tool lets go', 12, V.rough('holdCrimp'), 'All the strands in, none out the side. Then tug it.'),
  st('One wire, one slot', 'Match the numbers', 14, V.rough('landDin'), 'One wire to a clamp unless the block is marked for two.'),
  st('Ring it out', 'One lead on each end. Power is off', 12, V.rough('voltRing'), 'Highlight what you tested, not what you think. Both ends, every wire.'),
  st('Wake it in stages', 'Which order?', 16, V.rough('seqWake'), 'One fuse at a time, with a meter. All at once and you smoke all of it at once.'),
  st('Check the input', 'Trip the real sensor, watch the light', 12, V.rough('spotProx'), '"Prox 12, on. Off. Next." Four hundred times.'),
  st('Set the 4 to 20', 'Tank is half full. What should it read?', 12, V.rough('dialLoop'), '4 is empty, 20 is full, 12 is half. Zero means the wire is broken.'),
  st('Bump the conveyor', 'Clear? Quick tap', 12, V.rough('holdJog'), 'Wrong way? Lock it out and swap two leads. Then bump it again.'),
  st('Clear the line', 'Before you hit start', 16, V.rough('seqClear'), 'Everybody takes off their own lock. Nobody takes off anybody else\'s.'),
  st('Production', 'Push it in', 9, V.rough('push', { back: on => proc(on ? 12 : 10), label: 'LINE 4 START' }), 'The first parts go in the scrap bin and everybody is smiling.'),
]);

const cell = k => { scene.plant('#4d5659'); rect(L0(), 84, R0() - L0(), 16, STEEL); if (k < 8) { robot(120, H - 96, 1.05, ORG, k ? .5 : Math.sin(time * 2) * .25); robot(300, H - 96, .9, ORG, k ? .4 : Math.cos(time * 2) * .25); } if (k < 7) for (const x of [120, 300]) tube([[x, 100], [x + 6, 150], [x, 210]], 12, INK); if (k < 1) car(210 + Math.sin(time) * 30, H - 80, .8, SLATE); if (k > 1) for (const x of [40, 360]) { box(x - 24, 140, 48, 70, GRY, 4); padlock(x, 200, .6); } if (k > 7) for (const x of [90, 150, 270, 330]) disc(x, H - 60, 5, INK, 0, 0); };
work('demo', 'Auto plant: tear-out', C, { who: 'Last car rolled off at midnight. Ninety robots have to go by the weekend.', look: cell, end: 'Bare slab' }, [
  st('Get your crew safe', 'E-stop is in. Can they walk in?', 12, V.rough('pickWalk'), 'An E-stop is not a lockout. A switch you can hang a lock on is.'),
  st('Every kind of energy', 'Shut them all. Not just the 480', 12, V.rough('energy'), 'Let the brake go and the arm comes down. Pin it or set it on a stand.'),
  st('Pin the arm', 'Shove the pin home', 9, V.rough('pinarm'), 'A stopped robot still weighs a ton. Gravity does not have a disconnect.'),
  st('Your lock, your life', 'One each. Fill the group box', 12, V.rough('locks'), 'One foreman\'s lock does not cover ten people. Everybody hangs their own.'),
  st('Try it', 'Hit START. You want nothing to happen', 12, V.rough('tapTry'), 'Try it, then put the button back to off. Then get your meter out.'),
  st('Now test it', 'Known live, the cell, known live', 12, V.rough('voltCell'), 'Trying it proves the button is dead. The meter proves the wire is.'),
  st('Mark what lives', 'One of these still feeds next door', 12, V.rough('spotLive'), 'Green on live, red on dead. Cut nothing you did not test yourself.'),
  st('Drop the cables', 'All three tested dead. Snip them', 12, V.rough('tapDrop'), 'At the plug end, coiled as you go. It goes to scrap by the ton.'),
  st('Now the feet', 'Sling is snug. Pull the anchors', 14, V.rough('anchors'), 'Hook it before you unbolt it. The feet come last, always.'),
  st('Grind the studs', 'Flush with the slab', 14, V.rough('coverStuds'), 'One stud left up is a flat tire on a forklift and a bad night for you.'),
]);

const newcell = k => { scene.plant('#59625f'); if (k > 0) { stickBus(110); } if (k > 1) for (const x of [70, 320]) { box(x - 26, 128, 52, 66, GRY, 4); line(x, 194, x, H - 190, 7, INK); } if (k > 2) { robot(110, H - 88, 1.1, ORG, k > 9 ? Math.sin(time * 2.4) * .4 : 0); robot(300, H - 88, 1, ORG, k > 9 ? Math.cos(time * 2.4) * .4 : 0); } if (k > 5) for (let i = 0; i < 6; i++) line(196, 250 + i * 34, 214, 250 + i * 34, 3, RED); if (k > 10) car(200, H - 72, .95, RED); };
function stickBus(y) { box(L0(), y - 18, R0() - L0(), 38, '#7c878a', 4); for (const x of [120, 260]) { box(x - 9, y - 24, 18, 50, GRY, 3, 0); } }
work('firstcar', 'Auto plant: first car', C, { who: 'New bus, new robots, new car. Launch is a date, not a goal.', look: newcell, end: 'Job one' }, [
  st('Hang the bus plug', 'Switch is OFF. Swing it in', 9, V.rough('busplug'), 'OFF going on and OFF coming off. Spread the welders around the phases.'),
  st('Plumb the robot', 'Shim it dead level', 14, V.rough('robot'), 'It repeats to a hair, but only from where you bolted it.'),
  st('Keep them apart', 'Motor cable and encoder cable', 12, V.rough('pickTrays'), 'Power makes noise, feedback hears it. Cross them square if you have to.'),
  st('Wire the E-stop', 'Two channels. Keep them separate', 14, V.rough('landEstop'), 'Two paths, each watched. If one fails the other still stops it.'),
  st('Set the light curtain', 'It takes half a second to stop', 12, V.rough('dialCurtain'), 'A hand moves 63 inches a second. Times the stop time, plus a bit for the sensor.'),
  st('Prove the curtain', 'Rod through top, middle, bottom', 12, V.rough('tapProve'), 'Top, middle, bottom, and press every last E-stop. Write each one down.'),
  st('Jog it slow', 'Hold the switch in the MIDDLE', 12, V.rough('steadyPendant'), 'Three positions: let go stops it, squeeze stops it, the middle runs, slowly.'),
  st('Point to point', 'Radio check. Tap them in turn', 12, V.rough('voltPoint'), 'Inputs, then outputs. Everybody out of the cell before you force one.'),
  st('Dry run', 'What goes first?', 16, V.rough('seqDry'), 'The robot dances with nothing in its hands and grown adults film it.'),
  st('Release the car', 'Right as the light goes green', 12, V.rough('tapGo'), 'Everybody signs something. Then it does it again, about every minute, for years.'),
]);
}
