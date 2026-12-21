---
title: "Sistema de proyectiles"
summary: "Balas semirrealistas para shooters, con penetración, rebotes, tipos de bala y densidad de superficies."
coverAlt: "Trazadoras de balas cruzan un cielo nocturno"
tags: [Luau, Roblox, Física]
media:
  - alt: "Balas cruzando el mapa, cada una dejando una trazadora corta"
    caption: "Balas en vuelo"
  - alt: "Balas rebotando en una superficie con ángulos bajos"
    caption: "Rebote"
  - alt: "Una bala atraviesa una pared delgada y sigue de largo"
    caption: "Penetración"
---

Un sistema de proyectiles semirrealista para shooters, o para cualquier juego con balas. Cada tipo de bala se comporta distinto, y la superficie que golpea importa: su densidad decide si la bala la atraviesa, rebota o se detiene. Otros parámetros ajustan cómo viajan las balas.

## Cómo funciona

Las balas se simulan en el servidor. Una clase de proyectil `Base` se encarga del movimiento y la detección de impactos, y una subclase `Bullet` añade calibres, penetración y rebotes. Los efectos de impacto y penetración se envían a todos los clientes mediante un RemoteEvent, así que el servidor nunca crea partículas.

### Clases

`Base` es un proyectil simple: guarda desde dónde se disparó, divide su velocidad en una parte horizontal y otra vertical según el ángulo de disparo, y se registra en una lista compartida. `Bullet` hereda de ella mediante metatablas y solo reemplaza lo que las balas hacen distinto: la detección de impactos, qué pasa al impactar y cuándo eliminarla. Una granada o una flecha serían otra subclase de `Base`, usando el mismo bucle de actualización.

```lua
function baseProjectile.new(VELOCITY, ORIGIN, DIRECTION)
	local newProjectile = setmetatable({}, baseProjectile)

	newProjectile.initialVelocity = VELOCITY
	newProjectile.velocity = VELOCITY
	newProjectile.origin = ORIGIN
	newProjectile.position = ORIGIN
	newProjectile.direction = DIRECTION
	newProjectile.launchTime = os.clock()
	newProjectile.launchAngle = baseProjectile.calculateAngle(DIRECTION)
	newProjectile.verticalVel = VELOCITY * math.sin(newProjectile.launchAngle)
	newProjectile.horizontalVel = VELOCITY * math.cos(newProjectile.launchAngle)
	newProjectile.debris = false

	baseProjectile.projectiles[#baseProjectile.projectiles + 1] = newProjectile
	return newProjectile
end
```

```lua
local bulletClass = {}
bulletClass.__index = bulletClass
setmetatable(bulletClass, baseClass)

function bulletClass.new(ORIGIN: Vector3, DIRECTION: Vector3, CALIBER: string, COLOR: Color3, SHOOTER: Instance)
	local DATA = BULLET_DATA[CALIBER]
	local newBullet = baseClass.new(DATA.velocity, ORIGIN, DIRECTION)
	setmetatable(newBullet, bulletClass)

	newBullet.shooter = SHOOTER
	newBullet.caliber = CALIBER
	newBullet.length = DATA.length
	newBullet.diameter = DATA.diameter

	if COLOR then -- tracer rounds get a visible body with a coloured trail
		newBullet.body = newTracer(COLOR)
		newBullet.body.CFrame = CFrame.lookAt(ORIGIN, ORIGIN + DIRECTION)
		newBullet.body.Parent = workspace.Ignore
	end
	return newBullet
end
```

Solo las balas trazadoras tienen una pieza en el mundo. Las demás existen solo como datos, así que una ráfaga cuesta unas cuantas entradas en una tabla y no docenas de piezas.

### Trayectoria

En cada `Heartbeat`, la posición de cada proyectil se calcula a partir del tiempo desde el disparo en lugar de avanzar fotograma a fotograma, así que el arco no se desvía con los FPS. Después se lanza un rayo desde la posición anterior hasta la nueva para encontrar lo que la bala golpeó en medio.

```lua
local timeElapsed = (os.clock() - projectile.launchTime) * TIME_MULTIPLIER
projectile.oldPosition = projectile.position

local verticalMotion = (projectile.verticalVel * timeElapsed)
	+ (0.5 * PROJECTILE_GRAVITY * GRAVITY_MULTIPLIER * timeElapsed * timeElapsed) -- d = v0t + 1/2at^2
local horizontalMotion = projectile.horizontalVel * timeElapsed -- d = vt
projectile.position = projectile.origin
	+ ((projectile.direction * HORIZONTAL).Unit * horizontalMotion)
	+ (VERTICAL * verticalMotion)

projectile:hitDetection()
```

Los multiplicadores de tiempo y gravedad son atributos de una carpeta `Configuration`, así que se pueden ajustar mientras el juego corre. La cámara lenta es cambiar un solo atributo.

### Calibres y materiales

Los calibres usan velocidades de boca y longitudes de bala reales convertidas a studs (1 m = 3.57 studs), y cada material tiene una densidad y una dureza:

```lua
['7.62x39'] = {
	velocity = 710 * 3.57,
	length = 0.061,
	diameter = 0.027,
},

[Enum.Material.Metal] = {
	density = 30.5,
	hardness = 0.8,
	impact = 'metal',
	hole = true,
},
```

### Penetración

Al impactar, la bala calcula cuánto podría atravesar de ese material según su longitud, la relación de densidades y la velocidad que le queda. Un segundo rayo lanzado hacia atrás desde esa distancia encuentra el punto de salida. Si la pieza es más delgada que esa distancia, la bala sale por el otro lado, más lenta y un poco desviada.

```lua
local penetrationDistance = self.length * (BULLET_DENSITY / materialData.density) * velocityRatio
local furthestPenPoint = raycastResult.Position + (directionVector * (penetrationDistance + 0.3))
local penetrationPoint = workspace:Raycast(furthestPenPoint, raycastResult.Position - furthestPenPoint, rayParameters)

if penetrationPoint then
	local totalPenetration = (raycastResult.Position - penetrationPoint.Position).Magnitude
	if totalPenetration < penetrationDistance then
		local penetrationRatio = totalPenetration / penetrationDistance
		newVelocity = bulletVelocity - (bulletVelocity * penetrationRatio)
		-- exit at penetrationPoint, with up to CONTACT_ANGLE_DEVIATION degrees of deflection
	end
end
```

### Rebote

Si la bala no logra atravesar, los ángulos bajos, los materiales duros y las balas que ya perdieron velocidad aumentan la probabilidad de un rebote. La nueva dirección es la dirección del impacto reflejada sobre la normal de la superficie.

```lua
local angleOfImpact = math.pi / 2 - math.acos(-surfaceNormal:Dot(directionNormal))
local angleOfImpactRatio = math.deg(angleOfImpact) / 90

local ricochetChance = math.clamp(
	((1 - angleOfImpactRatio) * materialHardness * (bulletInitialVelocity / bulletVelocity)) * RICOCHET_CLAMP,
	0, RICOCHET_CLAMP
)
if ricochetChance > 20 and math.random(100) <= ricochetChance then
	newDirectionVector = directionNormal - (2 * directionNormal:Dot(surfaceNormal) * surfaceNormal)
	newVelocity = bulletVelocity - (bulletVelocity * (1 - angleOfImpactRatio) * (1 - materialHardness))
end
```

### Eliminar balas

Después de una penetración o un rebote, la bala empieza un nuevo arco desde el punto de contacto, con su nueva velocidad, su nueva dirección y un nuevo tiempo de disparo. En cada fotograma también revisa si debe eliminarse:

```lua
function bulletClass:debrisCheck()
	self.debris = (self.velocity < BULLET_VELOCITY_THRESHOLD)
		or (self.position.Y < BULLET_HEIGHT_THRESHOLD)
		or (self.aliveTime > BULLET_LIFE_SPAN)
end
```

El bucle de actualización junta las balas terminadas mientras recorre la lista y solo las elimina al final de la pasada, así la lista nunca cambia mientras se está recorriendo:

```lua
for i, projectile in BaseClass.projectiles do
	if projectile.debris then
		DEBRIS[#DEBRIS + 1] = projectile
	else
		-- move it, check for hits, then:
		if not projectile.debris then
			projectile:debrisCheck()
		end
	end
end
for i, projectile in DEBRIS do
	table.remove(BaseClass.projectiles, table.find(BaseClass.projectiles, projectile))
	if projectile.body then
		projectile.body:Destroy()
	end
end
DEBRIS = {}
```

### Efectos en los clientes

El servidor nunca crea partículas. En cada impacto envía un solo mensaje a todos los clientes con dónde golpeó la bala, el color de la superficie y el estilo de impacto del material. Cada cliente reproduce las chispas, el polvo o las astillas por su cuenta.

```lua
function bulletClass:hit(hitType, impactDirection, raycastResult, impactEffect, bulletHole, penetrationResult)
	local hitCFrame = CFrame.lookAt(raycastResult.Position, raycastResult.Position - impactDirection)
	if (hitType == "Stopped") then
		EFFECTS_COMMUNICATION:FireAllClients('bullet_impact', hitCFrame, raycastResult.Instance.Color, impactEffect)
		self.debris = true
	elseif (hitType == "Ricochet") then
		EFFECTS_COMMUNICATION:FireAllClients('bullet_impact', hitCFrame, raycastResult.Instance.Color, impactEffect .. '_ricochet')
	elseif (hitType == "Penetration") then
		local penetrationCFrame = CFrame.lookAt(penetrationResult.Position, penetrationResult.Position - impactDirection)
		EFFECTS_COMMUNICATION:FireAllClients('bullet_penetration', hitCFrame, penetrationCFrame, raycastResult.Instance.Color, impactEffect)
	end
end
```

Un modo de depuración dibuja cada tramo de la trayectoria, coloreado de verde a rojo a medida que la bala pierde velocidad, junto con los puntos de entrada, salida y rebote.
