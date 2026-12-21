import type { FormKitNode } from '@formkit/core'
import { nextTick } from 'vue'
import { clonePlain } from '../utils/clonePlain'

export function useFormKitRepeater() {
  function addRepeaterHandler(node: FormKitNode): void {
    // Always works on a copy: FormKit's `input()` short-circuits (`commitRaw` only, no
    // `commit`) when handed the very array the node already holds, so mutating the
    // current value in place and re-inputting it would never reach v-model or the form.
    const moveElement = <T>(source: T[], index1: number, index2: number): T[] => {
      const array = [...source]
      const [element] = array.splice(index1, 1)
      if (element !== undefined) {
        array.splice(index2, 0, element)
      }
      return array
    }

    // The nested `list` node (see the comment in repeater.ts on the `addList(...)`
    // call) only ever receives this outer node's value one-way, via its schema
    // `value: '$value'` binding - it is NOT a real parent/child of this outer
    // node in FormKit's node graph (confirmed empirically: `provide(parentSymbol,
    // node)` only happens for non-'input'-type nodes, and this outer node's
    // type is 'input', so the schema-rendered list node never gets registered
    // as its child - `node.children` stays empty and nothing bubbles between
    // them). So there's no event to listen for; every mutation handler below
    // must explicitly propagate the new array to this outer node itself,
    // right alongside the existing `parentNode.input(...)` call on the list
    // node - otherwise this outer node's `.value` (and `v-model`) goes stale
    // after any insert/remove/clone/move/drag-reorder.
    const syncOuterValue = (value: object[]): void => {
      node.input(value, false)
    }

    node.on('created', () => {
      if (node.context) {
        let dragStartIndex: number | null = null
        let dragOverIndex: number | null = null
        // Deep-cloned per row, so rows never share a nested array/object with
        // each other or with the `newItem` prop. `clonePlain`, not `cloneAny`: that
        // would rebuild a `CalendarDate` value as a plain object without its methods.
        const makeNewItem = (): object => clonePlain(node.context?.newItem || {})

        // Makes the list and row element ids unique per repeater instance. Not random: a
        // server-rendered page and its hydration create the repeater twice, and an id
        // that differs between the two is a hydration mismatch. FormKit's own node id is
        // unique per node and the same on both sides.
        const instanceId = String(node.props.id ?? node.name)

        node.context.listName = node.name
        // Sizes stay undefined unless set, so UButton / app.config defaults apply.
        // The schema compiler resolves an unset `$buttonSize` to undefined and Vue
        // omits an undefined prop, so nothing renders as a literal or empty value.
        node.context.buttonVariant = node.context.buttonVariant || 'ghost'
        node.context.renderMoveButtons = !node.context.hideMoveButtons
        node.context.draggable = !!node.context.draggable
        node.context.renderDragHandle = !!node.context.displayDragHandle
        node.context.dragHandleIconName = node.context.dragHandleIconName || 'i-lucide-grip-vertical'
        node.context.internalDragHandleClass = node.context.dragHandleClass ? `formkit-repeater-drag-handle ${node.context.dragHandleClass}` : 'formkit-repeater-drag-handle'
        node.context.internalListItemClass = `formkit-item ${node.context.listItemClass ?? 'flex items-start gap-2'}`
        node.context.buttonGroupClass ??= 'flex items-center gap-1 shrink-0'
        // Icon-only buttons need accessible names; English defaults, overridable per prop.
        node.context.moveUpLabel ??= 'Move up'
        node.context.moveDownLabel ??= 'Move down'
        node.context.removeLabel ??= 'Remove item'
        node.context.cloneLabel ??= 'Duplicate item'
        node.context.addBelowLabel ??= 'Add item below'
        node.context.dragHandleLabel ??= 'Drag to reorder'
        node.context.internalListId = `formkit-items-${instanceId}`

        // These derive from props that may change after creation (a reactive
        // `:max-items`, `:hide-button-group`, ...). `node.props` is a plain FormKit
        // Proxy, so they are recomputed on the matching `prop:*` events.
        const syncDerivedOptions = (): void => {
          const context = node.context
          if (!context)
            return
          const { minItems, maxItems, hideButtonGroup, listClass } = node.props as Record<string, unknown>
          context.renderButtons = !hideButtonGroup
          context.internalListClass = `formkit-items ${listClass ?? 'flex flex-col gap-2'}`
          context.minItems = minItems !== undefined && minItems !== null ? minItems : 0
          context.maxItems = maxItems !== undefined && maxItems !== null ? maxItems : Number.POSITIVE_INFINITY
          context.repeaterValidation = [['length', context.minItems, context.maxItems]]
        }
        syncDerivedOptions()
        for (const prop of ['minItems', 'maxItems', 'hideButtonGroup', 'listClass'])
          node.on(`prop:${prop}`, syncDerivedOptions)

        node.context.getListItemClass = (index: number): string => {
          if (dragOverIndex === index && dragStartIndex !== index)
            return `${node.context?.internalListItemClass} formkit-repeater-drop-target ring-2 ring-primary bg-primary/10`
          return node.context?.internalListItemClass?.toString() ?? ''
        }

        node.context.getListItemId = (index: number): string => {
          return `formkit-item-${index}-${instanceId}`
        }

        node.context.insertNode = (parentNode: FormKitNode) => (): void => {
          // Guards on `.value` (not `._value`) specifically so the
          // `Array.isArray` check narrows the same property used below - both
          // are typed `unknown` on a bare `FormKitNode`, and TS doesn't know
          // they're the same array, so checking one doesn't narrow the other.
          if (parentNode && Array.isArray(parentNode.value)) {
            const newArray: object[] = [makeNewItem(), ...parentNode.value]
            parentNode.input(newArray, false)
            syncOuterValue(newArray)
          }
        }
        node.context.removeNode = (parentNode: FormKitNode, index: number) => (): void => {
          if (parentNode && Array.isArray(parentNode._value)) {
            const newArray = parentNode._value.filter((_: object, i: number): boolean => i !== index)
            parentNode.input(newArray, false)
            syncOuterValue(newArray)
          }
        }
        node.context.addNode = (parentNode: FormKitNode, index: number) => (): void => {
          if (parentNode && Array.isArray(parentNode.value)) {
            const array: object[] = [...parentNode.value]
            array.splice(index + 1, 0, makeNewItem())
            parentNode.input(array, false)
            syncOuterValue(array)
          }
        }
        node.context.cloneNode = (parentNode: FormKitNode, index: number) => (): void => {
          if (parentNode && Array.isArray(parentNode.value)) {
            const item: object = parentNode.value[index]
            const array: object[] = [...parentNode.value]
            array.splice(index + 1, 0, clonePlain(item))
            parentNode.input(array, false)
            syncOuterValue(array)
          }
        }
        const moveNodeUp = (parentNode: FormKitNode, index: number) => (): void => {
          if (parentNode && Array.isArray(parentNode._value)) {
            if (index > 0) {
              const newArray = moveElement(parentNode.value as object[], index - 1, index)
              parentNode.input(newArray, false)
              syncOuterValue(newArray)
            }
          }
        }
        const moveNodeDown = (parentNode: FormKitNode, index: number) => (): void => {
          if (parentNode && Array.isArray(parentNode.value)) {
            if (index < parentNode.value.length - 1) {
              const newArray = moveElement(parentNode.value as object[], index, index + 1)
              parentNode.input(newArray, false)
              syncOuterValue(newArray)
            }
          }
        }
        node.context.moveNodeUp = moveNodeUp
        node.context.moveNodeDown = moveNodeDown
        // Keyboard reordering for the drag handle. Reuses the move-button handlers,
        // then refocuses the handle by item index: rows are patched in place, so the
        // handle that had focus now belongs to the row that took the moved item's place.
        node.context.handleDragHandleKeydown = (parentNode: FormKitNode, index: number) => (event?: KeyboardEvent): void => {
          if (event?.key !== 'ArrowUp' && event?.key !== 'ArrowDown')
            return
          event.preventDefault()
          const length = Array.isArray(parentNode?.value) ? parentNode.value.length : 0
          const target = event.key === 'ArrowUp' ? index - 1 : index + 1
          if (target < 0 || target >= length)
            return
          const move = (event.key === 'ArrowUp' ? moveNodeUp : moveNodeDown)
          move(parentNode, index)()
          nextTick(() => {
            const row = document.getElementById(`formkit-item-${target}-${instanceId}`)
            row?.querySelector<HTMLElement>('.formkit-repeater-drag-handle')?.focus()
          })
        }
        node.context.dragNodeStart = (_parentNode: FormKitNode, index: number) => (event?: DragEvent): void => {
          dragStartIndex = index
          if (event?.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move'
            event.dataTransfer.setData('text/plain', String(index))
          }
        }
        node.context.dragNodeOver = (targetIndex: number) => (event?: DragEvent): void => {
          event?.preventDefault()
          dragOverIndex = targetIndex
          if (event?.dataTransfer)
            event.dataTransfer.dropEffect = 'move'
        }
        node.context.dragNodeLeave = (targetIndex: number) => (): void => {
          if (dragOverIndex === targetIndex)
            dragOverIndex = null
        }
        node.context.dropNode = (parentNode: FormKitNode, targetIndex: number) => (event?: DragEvent): void => {
          event?.preventDefault()
          if (!parentNode || !Array.isArray(parentNode.value)) {
            dragOverIndex = null
            return
          }

          const sourceFromEvent = Number.parseInt(event?.dataTransfer?.getData('text/plain') || '', 10)
          const sourceIndex = Number.isInteger(sourceFromEvent) ? sourceFromEvent : dragStartIndex

          if (sourceIndex === null || sourceIndex === targetIndex) {
            dragOverIndex = null
            return
          }
          if (sourceIndex < 0 || sourceIndex >= parentNode.value.length) {
            dragOverIndex = null
            return
          }

          const newArray = moveElement(parentNode.value as object[], sourceIndex, targetIndex)
          parentNode.input(newArray, false)
          syncOuterValue(newArray)
          dragStartIndex = null
          dragOverIndex = null
        }
        node.context.dragNodeEnd = (): void => {
          dragStartIndex = null
          dragOverIndex = null
        }
      }
    })
  }

  return { addRepeaterHandler }
}
