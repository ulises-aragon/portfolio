---
title: EDL Playground
tab: software
kind: project
summary: A planetary landing simulator in Rust and Bevy. Pick a planet and a vehicle, then watch it enter the atmosphere, open its parachute and fly its own landing.
cover: /media/work/edl-playground.webp
coverAlt: "A capsule descends under an orange parachute through Earth's blue sky, its trajectory traced behind it"
tags: [Rust, Bevy, egui, Physics]
repo: https://github.com/ulises-aragon/edl-playground
order: 1
hue: 200
# hidden until the repo is public: delete this line to publish the page
media:
  - src: edl-playground/earth.webp
    alt: "The playground on Earth with the parachute just opened: the planet and vehicle settings on the left, live telemetry and the pass/fail limits on the right, the timeline and an altitude-versus-speed plot below"
    caption: Earth, just after the parachute opened
    width: 1600
    height: 960
  - src: edl-playground/titan.webp
    alt: "The Huygens probe hangs under its parachute over Titan's orange haze, with the decision sheet showing it as the lightest vehicle that passes every limit"
    caption: Titan, where Huygens wins the decision sheet
    width: 1600
    height: 960
---

During InspiraSTEM 2026 I took part in *Aeronáutica para el futuro*, a workshop on how spacecraft land on other planets. It ran on Python notebooks: five planets, five vehicles and one question, *which vehicle can land here?* Now that I'm learning Rust and Bevy, I went back to those notebooks and turned them into something you can watch.

Instead of three separate charts per phase, the playground flies the whole descent: entry, the parachute, the heat shield and backshell coming off, the engines lighting, and touchdown. Change anything (mass, shield, canopy, thrust, entry angle) and it re-simulates all five vehicles in a few milliseconds, so the decision sheet always matches the current settings.

## Two models side by side

The physics crate has no graphics and runs the flight twice:

- **The workshop model** reproduces the notebooks exactly: flat ground, a fixed flight-path angle, constant drag and an instant parachute. Its tests check all 25 planet and vehicle combinations against values from running the original notebooks.
- **The full simulation** is what you watch: a round planet with inverse-square gravity, lift with a bank angle, drag that changes with Mach number, a parachute that takes time to fill, heating, and a landing that is actually flown. It's integrated with fourth-order Runge–Kutta.

Because the physics differs, so do the winners: with the default settings the workshop model finds a vehicle for every planet, while the full simulation only finds one on Earth: on the other planets, every vehicle breaks at least one limit on the way down. The decision sheet shows both scores, and explaining the gap is half the fun.

## Flying the landing

The notebooks estimated the landing with two formulas. Here the lander flies it: above a hover point 20 m up, it asks for exactly the braking that brings its descent rate down to touchdown speed at that height, while cancelling its sideways speed over the same time. Drag counts towards the braking, so the engines only supply what the air doesn't.

```rust
/// Non-gravitational acceleration the descent profile asks for.
fn profile(&self, altitude: f64, velocity: DVec2, gravity: f64) -> DVec2 {
    let sink_rate = -velocity.y;
    let height = altitude - self.hover_altitude;

    if height <= 0.0 || sink_rate <= self.touchdown_speed {
        let target = DVec2::new(0.0, -self.touchdown_speed);
        return DVec2::new(0.0, gravity) + (target - velocity) * self.gain;
    }

    let braking = (sink_rate * sink_rate - self.touchdown_speed.powi(2)) / (2.0 * height);
    let time_to_go = 2.0 * height / (sink_rate + self.touchdown_speed);
    DVec2::new(-velocity.x / time_to_go, gravity + braking)
}
```

Below the hover point it sinks at a steady 0.75 m/s until it touches down, the way the sky crane lowered Curiosity onto Mars.

The planet and vehicle data, limits and original model come from the workshop by Oscar Tejada and Patricia Ortíz.
