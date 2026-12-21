---
title: "Roguelike en Rust"
summary: "Un dungeon crawler por turnos escrito en Rust con libtcod, con pisos procedurales, IA de monstruos, hechizos, equipo y partidas guardadas."
coverAlt: "El jugador explora un piso de mazmorra generado proceduralmente, con la barra de vida y el registro de mensajes bajo el mapa"
tags: [Rust, libtcod, Videojuegos]
media:
  - alt: "Gameplay del roguelike: explorando pisos de la mazmorra, peleando con orcos y bajando las escaleras"
    caption: "Gameplay"
  - alt: "La pantalla de título: nueva partida, continuar y salir, sobre pixel art de un pasillo de mazmorra iluminado con antorchas"
    caption: "Menú principal"
  - alt: "El jugador explora un piso mientras el campo de visión revela habitaciones y túneles"
    caption: "Explorando la mazmorra"
  - alt: "El jugador pelea con monstruos y luego elige qué estadística mejorar al subir de nivel"
    caption: "Combate y subida de nivel"
  - alt: "El jugador abre el inventario y luego baja las escaleras al siguiente piso"
    caption: "Inventario y escaleras"
---

Un dungeon crawler clásico por turnos, escrito en Rust con [libtcod](https://github.com/libtcod/libtcod). Explora pisos generados proceduralmente, pelea con orcos y trolls, lee pergaminos, encuentra equipo y mira qué tan profundo puedes llegar.

Lo hice siguiendo el [Roguelike Tutorial in Rust + tcod](https://tomassedovic.github.io/roguelike-tutorial/) de Tomas Sedovic para aprender y practicar Rust, y después reorganicé el código en módulos.

## Características

- **Mazmorras procedurales**: habitaciones y túneles aleatorios en cada piso, con escaleras que bajan más profundo.
- **Campo de visión**: las zonas exploradas se recuerdan, y los objetos y escaleras siguen visibles una vez vistos.
- **Monstruos con IA**: orcos y trolls te persiguen y atacan; los monstruos confundidos deambulan sin rumbo.
- **Hechizos y objetos**: pociones de curación, y pergaminos de rayo, bola de fuego y confusión que se apuntan con el ratón.
- **Equipo**: espadas y escudos con ranuras, equipamiento automático y bonificaciones de estadísticas.
- **Subida de nivel**: gana experiencia al derrotar enemigos y elige qué mejorar (vida, ataque o defensa).
- **Dificultad progresiva**: los pisos más profundos generan más monstruos, enemigos más fuertes y mejor botín.
- **Guardar y continuar**: el juego se guarda al salir y puedes retomarlo desde el menú principal.
