---
title: "EDL Playground"
summary: "Un simulador de aterrizajes planetarios en Rust y Bevy. Elige un planeta y un vehículo, y míralo entrar a la atmósfera, abrir su paracaídas y pilotar su propio aterrizaje."
coverAlt: "Una cápsula desciende bajo un paracaídas naranja por el cielo azul de la Tierra, con su trayectoria trazada detrás"
tags: [Rust, Bevy, egui, Física]
media:
  - alt: "El simulador en la Tierra con el paracaídas recién abierto: los ajustes del planeta y del vehículo a la izquierda, la telemetría en vivo y los límites a la derecha, y la línea de tiempo con una gráfica de altitud contra velocidad abajo"
    caption: "La Tierra, justo después de abrir el paracaídas"
  - alt: "La sonda Huygens cuelga de su paracaídas sobre la bruma naranja de Titán, y la hoja de decisión la muestra como el vehículo más ligero que cumple todos los límites"
    caption: "Titán, donde Huygens gana la hoja de decisión"
---

Durante InspiraSTEM 2026 participé en *Aeronáutica para el futuro*, un taller sobre cómo aterrizan las naves en otros planetas. Funcionaba con cuadernos de Python: cinco planetas, cinco vehículos y una pregunta, *¿qué vehículo puede aterrizar aquí?* Ahora que estoy aprendiendo Rust y Bevy, volví a esos cuadernos y los convertí en algo que se puede ver.

En lugar de tres gráficas separadas por fase, el simulador vuela todo el descenso: la entrada, el paracaídas, la separación del escudo térmico y de la cubierta trasera, el encendido de los motores y el aterrizaje. Si cambias cualquier cosa (masa, escudo, paracaídas, empuje, ángulo de entrada), vuelve a simular los cinco vehículos en unos milisegundos, así la hoja de decisión siempre coincide con los ajustes actuales.

## Dos modelos lado a lado

La parte de física no tiene gráficos y simula el vuelo dos veces:

- **El modelo del taller** reproduce los cuadernos exactamente: suelo plano, ángulo de trayectoria fijo, arrastre constante y un paracaídas que se abre al instante. Sus pruebas comparan las 25 combinaciones de planeta y vehículo con los valores de los cuadernos originales.
- **La simulación completa** es la que ves: un planeta redondo con gravedad que disminuye con la distancia, sustentación con ángulo de alabeo, arrastre que cambia con el número de Mach, un paracaídas que tarda en llenarse, calentamiento y un aterrizaje que de verdad se pilota. Se integra con Runge–Kutta de cuarto orden.

Como la física es distinta, los ganadores también: con los ajustes por defecto el modelo del taller encuentra un vehículo para cada planeta, mientras que la simulación completa solo lo encuentra en la Tierra: en los demás planetas, cada vehículo rompe al menos un límite durante el descenso. La hoja de decisión muestra ambos resultados, y explicar la diferencia es la mitad de la diversión.

## Pilotar el aterrizaje

Los cuadernos estimaban el aterrizaje con dos fórmulas. Aquí el módulo lo vuela: por encima de un punto de espera a 20 m de altura, pide exactamente el frenado que lleva su velocidad de descenso a la de aterrizaje a esa altura, mientras anula su velocidad lateral en el mismo tiempo. El arrastre cuenta como frenado, así que los motores solo aportan lo que el aire no da.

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

Por debajo del punto de espera baja a 0.75 m/s constantes hasta tocar el suelo, como la grúa aérea que bajó a Curiosity en Marte.

Los datos de planetas y vehículos, los límites y el modelo original vienen del taller de Oscar Tejada y Patricia Ortíz.
