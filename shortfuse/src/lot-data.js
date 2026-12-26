'use strict';
/* the data center: the model, the order of trades, which steps make a task. See docs/adding-a-level.md */
{
const { TASKS, FOR, wire, some, T1, add } = LOT;
Object.assign(TASKS, {
  dcway: 'Two ways in:0,1|Pipe for both sides:2,3', dcgear: 'Set the gear:0,1', dcgen: 'Set the engines:0,1|Same way round:2', dcups: 'Feed the UPS:0,1|Hands off:2', dcbus: 'Hang the busway:0,1',
  dcbatt: 'Build the string:0|Close the string:1,2', dcrack: 'Ground the rack:0|Tap both tracks:1,2|One cord each side:3,4', dctest: 'Load it up:0,1|Lose a side:2|Pull the plug:3',
});
Object.assign(FOR, {
  dcway: ['Two street feeds', 'side A and side B'], dcgear: ['Main gear, side A', '480 volts'], dcgen: ['Diesel engine, side A', '480 V, three phase'], dcups: ['UPS, side A', '480 V, three phase'], 'dcups:3': ['Wiring inspection', 'before the board'], dcbus: ['Busway over the racks', 'side A, 415 volts'],
  dcbatt: ['UPS battery', '40 in a row, 480 V DC'], dcrack: ['Server rack', 'one feed from each side'], dctest: ['The whole hall', 'load banks for servers'],
});
/* the model wants to know how far along each job is, so the lot's own painter keeps it */
let now = null;
const l = add({ id: 'data', name: 'The data center', sub: 'Two of everything', bays: 3, bw: 3.3, fl: 2, fh: 2.9, d: 5.6, skin: '#d5dad9', sm: 'rib', steel: '#7d858a', wall: '#cdd2d1', fc: '#c9cdca', ground: '#66803f', gm: 'grass', blank: 1, old: ['dig'], up: 1.4, lum: 1,
  at: { gear: [0, 0], batt: [1, 0], hall: [1, 1] }, roof: DATA.roof, face: DATA.face, fit: (p, v, Y, x0, L, has) => DATA.fit(p, v, Y, x0, L, has, now) },
  () => [...some('dcway', 'yardB', 1), ...some('dcway', 'yardA', 2), T1('Concrete', 'Pour the slab', 'found'), T1('Ironworkers', 'Stand the steel', 'frame'), T1('Siding crew', 'Close it in', 'shell'), T1('Roofers', 'Roof on, chillers up', 'roof'),
    ...wire('dcgear', 'gear'), T1('Crane crew', 'Set two diesels', 'gens'), ...some('dcgen', 'yardA', 1), ...some('dcups', 'gear', 1), ...some('dcbus', 'hall', 1), T1('The other crew', 'Side B, the same again', 'sideb'), ...some('dcups', 'gear', 2), T1('Drywall', 'Hang the board', 'board'),
    ...wire('dcbatt', 'batt'), T1('Rack crew', 'Roll in empty racks', 'racks'), ...wire('dcrack', 'hall'), ...some('dcgen', 'yardA', 2), ...wire('dctest', 'hall'), T1('Everybody', 'Servers roll in', 'close')]);
Object.assign(l.rooms, DATA.rooms); l.size[0] += 1.6;
const make = l.make; l.make = (p, v, o) => { now = o; make(p, v, o); };
}
