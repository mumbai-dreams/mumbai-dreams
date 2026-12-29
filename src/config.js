/* Every number worth tuning, most important first. The game reads them live through tune.<name>.
   value = what ships; min, max and step = the slider in the tweak panel (tune.js, backquote key). */
window.CONFIG = {
  seed: 0,                                                              // 0 = a different city evening every time; any other number repeats it exactly
  engine_power:    { value: 1.0,  min: 0.5, max: 2.0, step: 0.05 },     // your vehicle's pull, times its own figure
  top_speed:       { value: 1.0,  min: 0.6, max: 1.6, step: 0.05 },     // times the vehicle's own top speed
  steering:        { value: 1.0,  min: 0.6, max: 1.5, step: 0.05 },     // how far the wheels turn
  tyre_grip:       { value: 1.0,  min: 0.5, max: 1.8, step: 0.05 },     // lower slides more
  body_roll:       { value: 1.0,  min: 0.0, max: 2.5, step: 0.1 },      // lean and dive on the springs
  camera_distance: { value: 1.0,  min: 0.6, max: 1.8, step: 0.05 },
  camera_spring:   { value: 150,  min: 60,  max: 400, step: 10 },       // higher follows tighter
  walk_speed:      { value: 3.3,  min: 1.5, max: 5.0, step: 0.1 },      // metres a second
  run_speed:       { value: 6.1,  min: 3.0, max: 10,  step: 0.1 },      // metres a second
  jump_speed:      { value: 6.6,  min: 3.0, max: 10,  step: 0.1 },      // metres a second at take-off
  damage_dealt:    { value: 1.0,  min: 0.3, max: 3.0, step: 0.05 },     // your punches, kicks and bat
  damage_taken:    { value: 1.0,  min: 0.0, max: 3.0, step: 0.05 },     // what crews, police and traffic do to you
  crash_damage:    { value: 1.0,  min: 0.0, max: 3.0, step: 0.05 },     // what crashes do to your vehicle
  mission_time:    { value: 1.0,  min: 0.6, max: 2.0, step: 0.05 },     // times every mission clock
  fare_pay:        { value: 1.0,  min: 0.3, max: 4.0, step: 0.1 },      // times the meter and the tip
  police_heat:     { value: 1.0,  min: 0.0, max: 3.0, step: 0.05 },     // how fast stars build up
  police_forget:   { value: 1.0,  min: 0.2, max: 4.0, step: 0.1 },      // how fast they fade once you are clear
  traffic:         { value: 1.0,  min: 0.0, max: 1.6, step: 0.1 },      // times the preset's vehicle count
  crowd:           { value: 1.0,  min: 0.0, max: 1.6, step: 0.1 },      // times the preset's people count
  street_dogs:     { value: 1.0,  min: 0.0, max: 2.0, step: 0.1 },
  day_speed:       { value: 1.0,  min: 0.0, max: 20,  step: 0.5 },      // 1 = a day in 48 minutes; 0 stops the clock
  shower_chance:   { value: 1.0,  min: 0.0, max: 2.0, step: 0.1 },      // how often the rain comes back
  hit_pause:       { value: 0.045, min: 0.0, max: 0.15, step: 0.005 },  // seconds the world holds on a clean hit
  volume:          { value: 1.0,  min: 0.0, max: 1.5, step: 0.05 },     // times the sound slider
  road_overlay:    { value: 0,    min: 0,   max: 3,   step: 1 },        // 1 draws lanes, crossings, turning paths and faults on the road, 2 the walking network too, 3 with a bus
};
