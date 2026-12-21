---
title: Inventory systems
tab: roblox
kind: project
summary: Two inventory systems for Roblox, a Foxhole-style slot inventory built from small reusable parts and a Tarkov-style grid inventory with containers and item rotation.
cover: /media/work/grid-inventory.webp
coverAlt: "The grid inventory, with items in the character's pockets and a military backpack"
tags: [Luau, Roblox, UI, Systems]
order: 6
hue: 265
media:
  - src: grid-inventory/logistics.mp4
    alt: "The slot inventory: equipping a rifle and pistol into weapon slots, swapping uniforms and moving stacks of wood and nails around the backpack"
    caption: "Slot inventory, inspired by Foxhole"
    poster: grid-inventory/logistics.webp
    width: 1280
    height: 720
  - src: grid-inventory/inventory.mp4
    alt: "Moving and rotating items between containers in the grid inventory"
    caption: "Grid inventory, inspired by Escape From Tarkov"
    poster: grid-inventory/inventory.webp
    width: 854
    height: 480
---

Two takes on inventories. The first, inspired by Foxhole's logistics, is a slot inventory where everything is put together from a few small, reusable pieces. The second is a grid inventory modelled on Escape From Tarkov: items take up cells by their size, move between containers and rotate to fit. Both systems are designed under the same principles.

## The slot inventory

The system is built from three parts that know nothing about the game they're in:

- **Registry**: a typed container that loads every item definition from a folder.
- **Slot**: holds one stack of an item, with an optional filter and validation rule.
- **Inventory**: a list of slots plus named slots, which can be attached to anything in the world.

A player's backpack, their weapon slots, a supply crate or a vehicle's storage are all the same `Inventory`, set up differently. All the logic runs on the server, and clients only receive a serialised copy.

### Items are data

Each item is a ModuleScript in a folder. A typed `Registry` loads the whole folder at start-up, so adding an item means adding a file, with no code changes.

```lua
local data: ItemData = {
	id = 'rifle',
	name = 'Rifle',
	icon = 'http://www.roblox.com/asset/?id=11949885071',

	stack = 1,
	tags = { 'weapon', 'primary' },

	tool = ReplicatedStorage.InventoryStorage.Assets.Tools.Rifle,
}
```

```lua
function Registry.load<T>(self: Registry<T>, folder: Instance, recursive: boolean?)
	if (recursive == nil) then
		recursive = true
	end

	for _, child in folder:GetChildren() do
		if (recursive) then
			self:load(child)
		end
		if (not child:IsA("ModuleScript")) then continue end

		local source = require(child) :: T
		if (self.handler) then
			self.handler(source)
		end
		self:add(source)
	end
end
```

The same generic `Registry<T>` also backs a block registry, so it isn't tied to items.

### Building an inventory

An inventory is put together with chained calls. This is the whole setup for a character: ten backpack slots, two weapon slots that only take items with the matching tag, and a uniform slot with a rule that it can never be left empty.

```lua
local newInventory = InventoryClass.new():attach(character):make(10)

local primarySlot = newInventory:newSlot('primary'):filtering('primary')
local secondarySlot = newInventory:newSlot('secondary'):filtering('secondary')
local uniformSlot = newInventory:newSlot('uniform'):filtering('uniform'):validates(function(update): boolean
	return not ((update.amount <= 0) or (update.id == tostring(nil)))
end)
```

`attach` ties the inventory to a model, so anything in the world can find it and it cleans itself up when the model is destroyed. A crate that adds wood to whoever touches it is four lines:

```lua
local inventory = InventoryClass.fromInstance(player.Character)
if (inventory) then
	inventory:add('wood', 1)
end
```

### Slots handle stacking

A slot checks the item's filter and validation rule before anything changes, fills up to the item's stack size, and returns whatever didn't fit. `Inventory.add` then passes the leftover to the next slot with space, until everything is placed or there's nowhere left to put it.

```lua
function Slot.add(self: Slot, itemId: string, quantity: number): number?
	if (self.content.id ~= NULL) and (self.content.id ~= itemId) then return quantity end
	local previous = table.clone(self.content)

	local data = ItemRegistry:fetch(itemId)
	if (not data) then return quantity end
	if (self.filter ~= NULL) and data.tags and (table.find(data.tags, self.filter) == nil) then return quantity end

	local excess = quantity - (data.stack - self.content.amount)
	-- the slot's validation rule can still refuse the change here

	self.content.id = itemId
	if (excess > 0) then
		self.content.amount = data.stack
		self.updated:Fire(previous)
		return excess
	end
	self.content.amount += quantity
	self.updated:Fire(previous)
	return
end
```

```lua
function Inventory.add(self: Inventory, itemId: string, quantity: number?): number?
	local quantity = quantity or 1

	local availableSlot = self:getAvailableSlot(itemId)
	if (not availableSlot) then return quantity end

	local excess = availableSlot:add(itemId, quantity)
	if (excess) then
		return self:add(itemId, excess)
	end
	return
end
```

### Behaviour hooks onto signals

Slots fire an `updated` signal with their previous contents, so features attach from outside instead of living in the inventory. Equipping weapons is just a listener on the weapon slots: an item that comes with a `Tool` is given to the player when it enters the slot, and taken away when it leaves.

```lua
for _, slot in { primarySlot, secondarySlot } do
	slot.updated:Connect(function(previous)
		if (slot:isEmpty()) then
			-- unequip and remove the tool of the item that just left
		else
			local data = ItemRegistry:fetch(slot:getContent().id)
			if (data and data.tool) then
				data.tool:Clone().Parent = player.Backpack
			end
		end
	end)
end

newInventory.updated:Connect(function()
	UPDATE_R:FireClient(player, SerializedInventory.serializeInventory(newInventory))
end)
```

### The server stays in charge

Clients only ask to move or transfer between two slots. The server checks that both inventories and slots exist, and that the player is within reach of any inventory that isn't their own, before it touches anything.

```lua
local inventory = InventoryClass.fromId(identifier)
if (not inventory) then return end

if (inventory.attachment) and (inventory.attachment ~= character) then
	local distance = (character:GetPivot().Position - inventory.attachment:GetPivot().Position).Magnitude
	if (distance > MAX_MANIPULATION_DISTANCE) then return end
end

if (mainSlot.content.id ~= secondarySlot.content.id) and (not secondarySlot:isEmpty()) then
	mainSlot:swap(secondarySlot)
else
	mainSlot:move(secondarySlot)
end
```

## The grid inventory

A grid inventory system modelled on Escape From Tarkov. Items take up cells by their size, move between containers and rotate to fit, covering the full range of this kind of inventory.
