import type { FormKitNode } from '@formkit/core'
import { getCurrentInstance, nextTick, ref, watch } from 'vue'
import { clonePlain } from '../utils/clonePlain'
import { useFormkitLocale } from '../utils/frameworkLocale'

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
        // A ref: the row class is read during render, so the drop-target highlight must be reactive.
        const dragOverIndex = ref<number | null>(null)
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
        node.context.internalListId = `formkit-items-${instanceId}`
        node.context.dragHintId = `formkit-hint-${instanceId}`
        node.context.liveRegionId = `formkit-live-${instanceId}`
        node.context.announcement = ''

        // Everything with a default is derived from `node.props` and recomputed on every
        // matching `prop:*` event. Seeding once with `??=` would lose the default when a
        // prop is later set back to `undefined`. `node.props` is a plain FormKit Proxy,
        // so the events are the only trigger; the results land on the reactive context.
        // Icon-only buttons need accessible names. The defaults follow the Nuxt UI locale (en/de/fr built in,
        // extendable through `messages.formkit`); each is overridable per prop.
        const { t, code } = useFormkitLocale()
        const labelDefaults = (): Record<string, string> => ({
          insertButtonLabel: t('addItem'),
          moveUpLabel: t('moveUp'),
          moveDownLabel: t('moveDown'),
          removeLabel: t('removeItem'),
          cloneLabel: t('duplicateItem'),
          addBelowLabel: t('addItemBelow'),
          dragHandleLabel: t('dragToReorder'),
          dragHandleHint: t('dragHandleHint'),
          movedAnnouncement: t('movedTo', { position: '{position}', total: '{total}' }),
        })
        const syncDerivedOptions = (): void => {
          const context = node.context
          if (!context)
            return
          const props = node.props as Record<string, unknown>
          const { minItems, maxItems, hideButtonGroup, hideMoveButtons, listClass, listItemClass, dragHandleClass } = props
          // Sizes stay undefined unless set, so UButton / app.config defaults apply.
          // The schema compiler resolves an unset `$buttonSize` to undefined and Vue
          // omits an undefined prop, so nothing renders as a literal or empty value.
          context.buttonVariant = props.buttonVariant || 'ghost'
          context.buttonGroupClass = props.buttonGroupClass ?? 'flex items-center gap-1 shrink-0'
          for (const [key, fallback] of Object.entries(labelDefaults()))
            context[key] = props[key] ?? fallback
          context.renderMoveButtons = !hideMoveButtons
          context.draggable = !!props.draggable
          context.renderDragHandle = !!props.displayDragHandle
          context.dragHandleIconName = props.dragHandleIconName || 'i-lucide-grip-vertical'
          context.internalDragHandleClass = dragHandleClass ? `formkit-repeater-drag-handle ${dragHandleClass}` : 'formkit-repeater-drag-handle'
          context.internalListItemClass = `formkit-item ${listItemClass ?? 'flex items-start gap-2'}`
          context.renderButtons = !hideButtonGroup
          context.internalListClass = `formkit-items ${listClass ?? 'flex flex-col gap-2'}`
          context.minItems = minItems !== undefined && minItems !== null ? minItems : 0
          context.maxItems = maxItems !== undefined && maxItems !== null ? maxItems : Number.POSITIVE_INFINITY
          context.repeaterValidation = [['length', context.minItems, context.maxItems]]
        }
        syncDerivedOptions()
        // A locale switch re-derives the default labels (bound to this component's scope, so it ends with it).
        if (getCurrentInstance())
          watch(code, syncDerivedOptions)
        for (const prop of ['minItems', 'maxItems', 'hideButtonGroup', 'hideMoveButtons', 'listClass', 'listItemClass', 'dragHandleClass',
          'buttonVariant', 'buttonGroupClass', 'draggable', 'displayDragHandle', 'dragHandleIconName', ...Object.keys(labelDefaults())])
          node.on(`prop:${prop}`, syncDerivedOptions)

        // The drag handle is a tab stop only while the repeater is usable.
        node.context.getHandleTabindex = (): number => node.context?.disabled ? -1 : 0

        node.context.getListItemClass = (index: number): string => {
          if (dragOverIndex.value === index && dragStartIndex !== index)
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
          // Space on a role="button" would scroll the page; it has no action here.
          if (event?.key === ' ' || event?.key === 'Spacebar') {
            event.preventDefault()
            return
          }
          if (event?.key !== 'ArrowUp' && event?.key !== 'ArrowDown')
            return
          // Leave browser/assistive-tech shortcuts alone, and do nothing when disabled.
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || node.context?.disabled)
            return
          event.preventDefault()
          const length = Array.isArray(parentNode?.value) ? parentNode.value.length : 0
          const target = event.key === 'ArrowUp' ? index - 1 : index + 1
          if (target < 0 || target >= length)
            return
          const move = (event.key === 'ArrowUp' ? moveNodeUp : moveNodeDown)
          move(parentNode, index)()
          if (node.context) {
            node.context.announcement = String(node.props.movedAnnouncement ?? labelDefaults().movedAnnouncement)
              .replace('{position}', String(target + 1))
              .replace('{total}', String(length))
          }
          // Only ever reached from a keydown in the browser; the guard keeps the file under the SSR global check.
          if (import.meta.client) {
            nextTick(() => {
              const row = document.getElementById(`formkit-item-${target}-${instanceId}`)
              row?.querySelector<HTMLElement>('.formkit-repeater-drag-handle')?.focus()
            })
          }
        }
        // Own drag payload type. Tags the drag with this repeater instance so a drop from
        // another (e.g. nested) repeater is never applied here. `text/plain` stays set
        // because Firefox does not start a drag without it.
        const dragType = 'application/x-formkit-repeater'
        // A drag is "ours" only while this instance started it; a nested repeater's drag
        // never sets this on the outer instance, so the outer row's handlers let it pass.
        const isOwnDrag = (): boolean => dragStartIndex !== null
        const clearDrag = (): void => {
          dragStartIndex = null
          dragOverIndex.value = null
        }
        node.context.dragNodeStart = (_parentNode: FormKitNode, index: number) => (event?: DragEvent): void => {
          // Ignore drags that began on a descendant (inner repeater row, selected text).
          if (event && event.target !== event.currentTarget)
            return
          event?.stopPropagation()
          dragStartIndex = index
          if (event?.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move'
            event.dataTransfer.setData(dragType, `${instanceId}:${index}`)
            event.dataTransfer.setData('text/plain', String(index))
          }
        }
        node.context.dragNodeOver = (targetIndex: number) => (event?: DragEvent): void => {
          if (!isOwnDrag())
            return
          event?.preventDefault()
          event?.stopPropagation()
          dragOverIndex.value = targetIndex
          if (event?.dataTransfer)
            event.dataTransfer.dropEffect = 'move'
        }
        node.context.dragNodeLeave = (targetIndex: number) => (event?: DragEvent): void => {
          if (!isOwnDrag())
            return
          event?.stopPropagation()
          // Moving onto a child element fires dragleave on the row; the pointer is still inside.
          const current = event?.currentTarget as Node | null | undefined
          if (current && event?.relatedTarget instanceof Node && current.contains(event.relatedTarget))
            return
          if (dragOverIndex.value === targetIndex)
            dragOverIndex.value = null
        }
        node.context.dropNode = (parentNode: FormKitNode, targetIndex: number) => (event?: DragEvent): void => {
          const payload = event?.dataTransfer?.getData(dragType) || ''
          const [payloadInstance, payloadIndex] = payload.split(/:(?=[^:]*$)/)
          // Not a drag of this repeater (other instance, external files/text): leave it alone.
          if (payload ? payloadInstance !== instanceId : !isOwnDrag())
            return
          event?.preventDefault()
          event?.stopPropagation()
          if (!parentNode || !Array.isArray(parentNode.value)) {
            clearDrag()
            return
          }

          const sourceFromEvent = Number.parseInt(payloadIndex ?? '', 10)
          const sourceIndex = Number.isInteger(sourceFromEvent) ? sourceFromEvent : dragStartIndex

          if (sourceIndex === null || sourceIndex === targetIndex
            || sourceIndex < 0 || sourceIndex >= parentNode.value.length) {
            clearDrag()
            return
          }

          const newArray = moveElement(parentNode.value as object[], sourceIndex, targetIndex)
          parentNode.input(newArray, false)
          syncOuterValue(newArray)
          clearDrag()
        }
        node.context.dragNodeEnd = (event?: DragEvent): void => {
          if (isOwnDrag())
            event?.stopPropagation()
          clearDrag()
        }
      }
    })
  }

  return { addRepeaterHandler }
}
