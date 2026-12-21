---
title: "Sistemas de inventario"
summary: "Dos sistemas de inventario para Roblox: un inventario por ranuras estilo Foxhole hecho de piezas pequeñas y reutilizables, y un inventario en cuadrícula estilo Tarkov con contenedores y rotación de objetos."
coverAlt: "El inventario en cuadrícula, con objetos en los bolsillos del personaje y una mochila militar"
tags: [Luau, Roblox, UI, Sistemas]
media:
  - alt: "El inventario por ranuras: equipando un rifle y una pistola en las ranuras de armas, cambiando uniformes y moviendo pilas de madera y clavos por la mochila"
    caption: "Inventario por ranuras, inspirado en Foxhole"
  - alt: "Moviendo y rotando objetos entre contenedores en el inventario en cuadrícula"
    caption: "Inventario en cuadrícula, inspirado en Escape From Tarkov"
---

Dos versiones de un inventario. La primera, inspirada en la logística de Foxhole, es un inventario por ranuras donde todo se arma a partir de unas pocas piezas pequeñas y reutilizables. La segunda es un inventario en cuadrícula inspirado en Escape From Tarkov: los objetos ocupan celdas según su tamaño, se mueven entre contenedores y rotan para caber. Ambos sistemas estan diseñados bajo los mismos principios.

## El inventario por ranuras

El sistema está hecho de tres partes que no saben nada del juego en el que están:

- **Registry**: un contenedor tipado que carga todas las definiciones de objetos desde una carpeta.
- **Slot**: guarda una pila de un objeto, con un filtro y una regla de validación opcionales.
- **Inventory**: una lista de ranuras más ranuras con nombre, que puede adjuntarse a cualquier cosa del mundo.

La mochila de un jugador, sus ranuras de armas, una caja de suministros o el almacenamiento de un vehículo son todos el mismo `Inventory`, configurado de otra forma. Toda la lógica corre en el servidor, y los clientes solo reciben una copia serializada.

### Los objetos son datos

Cada objeto es un ModuleScript dentro de una carpeta. Un `Registry` tipado carga la carpeta completa al iniciar, así que añadir un objeto es añadir un archivo, sin tocar código.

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

El mismo `Registry<T>` genérico también sostiene un registro de bloques, así que no está atado a los objetos.

### Armar un inventario

Un inventario se arma con llamadas encadenadas. Esta es toda la configuración de un personaje: diez ranuras de mochila, dos ranuras de armas que solo aceptan objetos con la etiqueta correspondiente y una ranura de uniforme con la regla de que nunca puede quedar vacía.

```lua
local newInventory = InventoryClass.new():attach(character):make(10)

local primarySlot = newInventory:newSlot('primary'):filtering('primary')
local secondarySlot = newInventory:newSlot('secondary'):filtering('secondary')
local uniformSlot = newInventory:newSlot('uniform'):filtering('uniform'):validates(function(update): boolean
	return not ((update.amount <= 0) or (update.id == tostring(nil)))
end)
```

`attach` une el inventario a un modelo, así cualquier cosa del mundo puede encontrarlo, y se limpia solo cuando el modelo se destruye. Una caja que le da madera a quien la toque son cuatro líneas:

```lua
local inventory = InventoryClass.fromInstance(player.Character)
if (inventory) then
	inventory:add('wood', 1)
end
```

### Las ranuras manejan las pilas

Una ranura revisa el filtro y la regla de validación del objeto antes de cambiar nada, se llena hasta el tamaño máximo de pila del objeto y devuelve lo que no cupo. `Inventory.add` pasa el sobrante a la siguiente ranura con espacio, hasta que todo queda colocado o ya no hay dónde ponerlo.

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

### El comportamiento se engancha a señales

Las ranuras disparan una señal `updated` con su contenido anterior, así que las funciones se conectan desde fuera en lugar de vivir dentro del inventario. Equipar armas es solo un oyente en las ranuras de armas: un objeto que trae una `Tool` se le da al jugador cuando entra en la ranura y se le quita cuando sale.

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

### El servidor manda

Los clientes solo piden mover o transferir entre dos ranuras. El servidor revisa que ambos inventarios y ranuras existan, y que el jugador esté al alcance de cualquier inventario que no sea el suyo, antes de tocar nada.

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

## El inventario en cuadrícula

Un sistema de inventario en cuadrícula inspirado en Escape From Tarkov. Los objetos ocupan celdas según su tamaño, se mueven entre contenedores y rotan para caber, cubriendo todo lo que se espera de este tipo de inventario.
