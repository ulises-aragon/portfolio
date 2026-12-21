---
title: Projectile system
tab: roblox
kind: project
summary: Semi-realistic bullets for shooters, with penetration, ricochet, bullet types and surface density.
cover: /media/work/projectile-system.webp
coverAlt: "Bullet tracers streak across a night sky"
tags: [Luau, Roblox, Physics]
order: 5
hue: 300
media:
  - src: projectile-system/fly.mp4
    alt: "Bullets fly across the map, each leaving a short tracer"
    caption: "Bullets in flight"
    poster: projectile-system/fly.webp
    loop: true
    width: 854
    height: 480
  - src: projectile-system/bounce.mp4
    alt: "Bullets ricochet off a surface at shallow angles"
    caption: "Ricochet"
    poster: projectile-system/bounce.webp
    loop: true
    width: 854
    height: 480
  - src: projectile-system/penetration.mp4
    alt: "A bullet passes through a thin wall and keeps going"
    caption: "Penetration"
    poster: projectile-system/penetration.webp
    loop: true
    width: 854
    height: 480
---

A semi-realistic projectile system for shooters, or any game with bullets. Each bullet type behaves differently, and the surface it hits matters: its density decides whether the bullet penetrates, ricochets or stops. Other parameters tune how bullets travel.

## How it works

Bullets are simulated on the server. A `Base` projectile class handles movement and hit detection, and a `Bullet` subclass adds calibers, penetration and ricochets. Impact and penetration effects are sent to every client through a RemoteEvent, so the server never spawns particles.

### Classes

`Base` is a plain projectile: it stores where it was launched from, splits its speed into horizontal and vertical parts from the launch angle, and registers itself in a shared list. `Bullet` inherits from it through metatables and overrides only what bullets do differently: hit detection, what happens on a hit and when to remove it. A grenade or an arrow would be another subclass of `Base`, using the same update loop.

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

Only tracer rounds get a part in the world. Every other bullet exists only as data, so a burst of fire costs a few table entries rather than dozens of parts.

### Trajectory

Every `Heartbeat`, each projectile's position is calculated from the time since launch rather than stepped frame by frame, so the arc doesn't drift with the frame rate. Then a ray is cast from the previous position to the new one to find what the bullet hit in between.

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

Time and gravity multipliers are attributes on a `Configuration` folder, so they can be tuned while the game runs. Slow motion is a single attribute change.

### Calibers and materials

Calibers use real muzzle velocities and bullet lengths converted to studs (1 m = 3.57 studs), and every material has a density and a hardness:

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

### Penetration

On a hit, the bullet works out how far it could travel through that material, based on its length, the density ratio and its remaining speed. A second ray cast backwards from that distance finds the exit point. If the part is thinner than the distance, the bullet comes out the other side, slower and slightly deflected.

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

### Ricochet

If the bullet doesn't get through, shallow angles, hard materials and bullets that have already lost speed raise the chance of a ricochet. The new direction is the hit direction reflected across the surface normal.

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

### Removing bullets

After a penetration or ricochet, the bullet starts a new arc from the contact point, with its new speed and direction and a fresh launch time. Each frame it also checks whether it should be removed:

```lua
function bulletClass:debrisCheck()
	self.debris = (self.velocity < BULLET_VELOCITY_THRESHOLD)
		or (self.position.Y < BULLET_HEIGHT_THRESHOLD)
		or (self.aliveTime > BULLET_LIFE_SPAN)
end
```

The update loop collects finished bullets while it iterates and removes them only after the pass, so the list never changes while it's being walked:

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

### Effects on the clients

The server never creates particles. On every hit, it sends one message to all clients with where the bullet hit, the colour of the surface and the material's impact style. Each client plays the sparks, dust or splinters locally.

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

A debug mode draws each path segment, coloured from green to red as the bullet loses speed, plus entry, exit and ricochet points.
