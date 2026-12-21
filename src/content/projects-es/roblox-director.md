---
title: "Director: registros de datos tipados"
summary: "Un módulo de Luau de código abierto que carga los módulos de datos de un juego desde carpetas a registros tipados, publicado como paquete de Wally."
tags: [Luau, Roblox, Código abierto, Wally]
---

Los juegos basados en datos terminan con docenas de ModuleScripts de armas, habilidades o NPCs, cada uno requerido a mano en algún lugar, sin nada que revise que sus datos tengan la forma correcta. Director reemplaza eso con registros: apuntas uno a una carpeta, carga todos los módulos que hay dentro, guarda cada uno bajo su nombre y te lo devuelve con su tipo.

Es de código abierto bajo la licencia MIT y está publicado en Wally como `ulises-aragon/director`, con documentación de la API generada por Moonwave.

## Registros

Un registro es un contenedor tipado para un tipo de dato. Carga los ModuleScripts de una carpeta, usa el nombre de cada script como su ID y devuelve los datos con el tipo `T`, así que un error en los datos aparece en el verificador de tipos y no en una prueba de juego.

```lua
-- Create a registry for weapon data
local weaponRegistry: Registry<WeaponData> = director.createRegistry("Weapons", weaponsFolder)

-- Fetch specific weapons with type safety
local sword: WeaponData? = weaponRegistry:fetch("Sword")
local bow: WeaponData? = weaponRegistry:fetch("Bow")
```

## Fábricas

Los datos crudos no siempre son lo que el juego quiere usar. Una fábrica convierte cada módulo en un objeto propiamente dicho mientras se carga, así el registro guarda instancias listas para usar:

```lua
function registry.factorize<T>(self: Registry<T>, factory: (data: any) -> T): ()
	self.factory = factory
end
```

## Cargar todo al iniciar

Cada registro vive en su propio ModuleScript. `director.run` requiere todos los registros de una carpeta y los carga, cada uno de forma asíncrona, y resuelve una Promise cuando todos terminaron. Un registro que falla al cargar se reporta y se salta en lugar de detener a los demás.

```lua
function director.run(directory: Folder): Promise
	local errors = 0
	local promises: { Promise } = {}

	for _, descendant in directory:GetDescendants() do
		if not descendant:IsA("ModuleScript") then
			continue
		end

		local registryModule: Registry<any>
		local success, err = pcall(function()
			registryModule = require(descendant :: ModuleScript) :: Registry<any>
		end)
		if not success then
			warn(`Failed to load registry: "{descendant.Name}" - {err}`)
			errors += 1
			continue
		end

		table.insert(promises, registryModule:debug(debugEnabled):load())
	end

	return Promise.new(function(resolve: () -> ())
		Promise.all(promises):await()
		log(`Finished running registries with {errors} errors`)
		resolve()
	end)
end
```

Director sigue en desarrollo: la versión 0.1.1 está en Wally, y viene más.
