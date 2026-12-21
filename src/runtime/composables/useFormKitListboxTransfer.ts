import type { FormKitFrameworkContext } from '@formkit/core'
import { computed, nextTick, ref, toRaw, watch, type Ref } from 'vue'
import type { ListboxItem, FormKitListboxProps } from '../components/inputs/FUListbox.vue'

/**
 * Transfer-mode state and handlers for `FUListbox` (source/target lists,
 * selections, move/sort handlers and native drag-and-drop).
 */
export function useFormKitListboxTransfer(
  context: FormKitFrameworkContext & FormKitListboxProps,
  // `useFormKitInput` returns these untyped (and Nuxt UI's own ListboxItem differs from ours).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  modelValue: Ref<any>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  listItems: Ref<any[]>,
  isItemDraggable: () => boolean | undefined,
) {
  // Transfer List
  const targetItems = ref<ListboxItem[]>(modelValue.value || [])
  const sourceSelection = ref<ListboxItem[]>([])
  const targetSelection = ref<ListboxItem[]>([])

  const sourceItems = computed(() => {
    // Guard against non-transfer instances: `targetItems` is only ever meant to
    // hold an array in transfer mode (it seeds from `modelValue`, which for
    // single/multiple non-transfer listboxes can be a string, object, etc.) —
    // and the new drag-and-drop watchers below evaluate this computed eagerly
    // for every FUListbox instance on the page, transfer mode or not.
    if (context.displayMode !== 'transfer' || !Array.isArray(targetItems.value))
      return []
    const valueKey = context?.valueKey || 'value'
    return listItems.value.filter(item => !targetItems.value.some(t => t[valueKey] === item[valueKey]))
  })

  const sourceContainerRef = ref<HTMLElement>()
  const targetContainerRef = ref<HTMLElement>()
  // Source has no independent ordering (it's `items` minus whatever's in
  // `targetItems`), so a dragover-hovered item there only needs a simple
  // "this will be removed from Selected" highlight, not an insertion line.
  const sourceDragActive = ref(false)
  // The index of the target item currently being dragged over, and whether the
  // drop would land before or after it — drives a precise insertion-line
  // indicator rather than a whole-row highlight.
  const dragOverTargetIndex = ref<number | null>(null)
  const dragOverPosition = ref<'before' | 'after' | null>(null)

  // Renders the insertion-line indicator without mutating the underlying target
  // items (which would risk leaking the indicator class back into the source
  // list, since both share the same item object references).
  // Typed `any[]`, matching `sourceItems`' own effective type just above (it
  // resolves loosely through `items`, which is itself untyped `context.options`/
  // `context.attrs.items`) - `targetItems` alone is more strictly typed
  // (`ListboxItem[]`, this file's own declaration), which otherwise makes only
  // this computed's `:items` binding fail against `UListbox`'s actual
  // `ListboxItem` type (its `chip`/`avatar` fields are typed more narrowly
  // than this module's own public `ListboxItem`, e.g. `chip?: ChipProps`
  // rather than `string | number | Record<string, unknown>`).
  const targetDisplayItems = computed<Record<string, unknown>[]>(() => {
    if (context.displayMode !== 'transfer' || !Array.isArray(targetItems.value))
      return []
    return targetItems.value.map((item, index) => {
      if (index !== dragOverTargetIndex.value || !dragOverPosition.value)
        return item
      const insertionClass = dragOverPosition.value === 'before'
        ? 'border-t-2 border-primary'
        : 'border-b-2 border-primary'
      return { ...item, class: [item.class, insertionClass] }
    })
  })

  // Reka UI's ListboxItem doesn't expose a way to set arbitrary attributes on its
  // rendered root, so `transferItemDraggable` sets the `draggable` DOM property
  // directly on the already-rendered item elements instead of layering a
  // separate draggable overlay on top (an overlay would sit above the item's own
  // click-to-select content in paint order and swallow those clicks — the exact
  // element that handles clicks must stay the one that's draggable).
  function applyItemDraggable(container: HTMLElement | undefined, enabled: boolean) {
    if (!container)
      return
    container.querySelectorAll<HTMLElement>('[data-slot="item"]').forEach((el) => {
      el.draggable = enabled
    })
  }

  watch(
    [sourceItems, sourceContainerRef, isItemDraggable],
    () => nextTick(() => applyItemDraggable(sourceContainerRef.value, !!isItemDraggable())),
    { immediate: true },
  )
  watch(
    [targetDisplayItems, targetContainerRef, isItemDraggable],
    () => nextTick(() => applyItemDraggable(targetContainerRef.value, !!isItemDraggable())),
    { immediate: true },
  )

  function findItemIndex(container: HTMLElement | undefined, target: EventTarget | null): number {
    const itemEl = (target as HTMLElement | null)?.closest('[data-slot="item"]')
    if (!itemEl || !container)
      return -1
    return Array.from(container.querySelectorAll('[data-slot="item"]')).indexOf(itemEl)
  }

  // Whether the drop should land before or after the hovered item, based on
  // which half of its row the cursor is currently over.
  function findDropPosition(target: EventTarget | null, clientY: number): 'before' | 'after' {
    const itemEl = (target as HTMLElement | null)?.closest('[data-slot="item"]')
    if (!itemEl)
      return 'after'
    const rect = itemEl.getBoundingClientRect()
    return clientY < rect.top + rect.height / 2 ? 'before' : 'after'
  }

  function moveElement<T>(array: T[], fromIndex: number, toIndex: number): T[] {
    const result = [...array]
    const [element] = result.splice(fromIndex, 1)
    if (element !== undefined)
      result.splice(toIndex, 0, element)
    return result
  }

  function onSourceDragStart(event: DragEvent) {
    const index = findItemIndex(sourceContainerRef.value, event.target)
    if (index === -1)
      return
    event.dataTransfer?.setData('text/plain', JSON.stringify({ origin: 'source', index }))
    // 'copyMove' (not 'copy') so it stays a spec-compatible pairing with whatever
    // dropEffect the browser derives on dragover, regardless of drag origin.
    if (event.dataTransfer)
      event.dataTransfer.effectAllowed = 'copyMove'
  }

  function onSourceDragEnter(event: DragEvent) {
    event.preventDefault()
  }

  function onSourceDragOver(event: DragEvent) {
    event.preventDefault()
    // The filter <input> natively accepts text drops unless explicitly
    // suppressed — show "not allowed" there rather than letting it look like a
    // valid place to drop an item.
    if ((event.target as HTMLElement | null)?.tagName === 'INPUT') {
      if (event.dataTransfer)
        event.dataTransfer.dropEffect = 'none'
      sourceDragActive.value = false
      return
    }
    sourceDragActive.value = true
    if (event.dataTransfer)
      event.dataTransfer.dropEffect = 'move'
  }

  function onSourceDrop(event: DragEvent) {
    event.preventDefault()
    sourceDragActive.value = false
    if ((event.target as HTMLElement | null)?.tagName === 'INPUT')
      return

    let payload: { origin: 'source' | 'target', index: number } | undefined
    try {
      payload = JSON.parse(event.dataTransfer?.getData('text/plain') || '')
    }
    catch {
      return
    }
    // Only items dragged out of the target list can be dropped back into
    // source — dragging a source item onto source itself is a no-op.
    if (!payload || payload.origin !== 'target' || typeof payload.index !== 'number')
      return

    const draggedItem = targetItems.value[payload.index]
    if (!draggedItem)
      return
    const valueKey = context?.valueKey || 'value'
    targetItems.value = targetItems.value.filter(item => item[valueKey] !== draggedItem[valueKey])
  }

  function onTargetDragStart(event: DragEvent) {
    const index = findItemIndex(targetContainerRef.value, event.target)
    if (index === -1)
      return
    event.dataTransfer?.setData('text/plain', JSON.stringify({ origin: 'target', index }))
    if (event.dataTransfer)
      event.dataTransfer.effectAllowed = 'copyMove'
  }

  function onTargetDragEnter(event: DragEvent) {
    // Some browsers only treat a drop target as valid if dragenter's default is
    // also prevented, not just dragover's.
    event.preventDefault()
  }

  function onTargetDragOver(event: DragEvent) {
    event.preventDefault()
    const index = findItemIndex(targetContainerRef.value, event.target)
    if (index === -1) {
      dragOverTargetIndex.value = null
      dragOverPosition.value = null
    }
    else {
      dragOverTargetIndex.value = index
      dragOverPosition.value = findDropPosition(event.target, event.clientY)
    }
    // Leave dropEffect at the browser's default (derived from effectAllowed) rather
    // than hardcoding one value — we can't read dataTransfer's payload to know the
    // drag's origin until drop, and a mismatched dropEffect/effectAllowed pairing
    // can cause some browsers to reject the drop.
  }

  function onTargetDrop(event: DragEvent) {
    event.preventDefault()
    const hoveredIndex = dragOverTargetIndex.value
    const position = dragOverPosition.value
    dragOverTargetIndex.value = null
    dragOverPosition.value = null

    let payload: { origin: 'source' | 'target', index: number } | undefined
    try {
      payload = JSON.parse(event.dataTransfer?.getData('text/plain') || '')
    }
    catch {
      return
    }
    if (!payload || typeof payload.index !== 'number')
      return

    const dropIndex = hoveredIndex === null
      ? targetItems.value.length
      : (position === 'after' ? hoveredIndex + 1 : hoveredIndex)

    if (payload.origin === 'source') {
      const draggedItem = sourceItems.value[payload.index]
      if (!draggedItem)
        return
      const newItems = [...targetItems.value]
      newItems.splice(dropIndex, 0, draggedItem)
      targetItems.value = newItems
    }
    else {
      if (payload.index === dropIndex)
        return
      const adjustedIndex = dropIndex > payload.index ? dropIndex - 1 : dropIndex
      targetItems.value = moveElement(targetItems.value, payload.index, adjustedIndex)
    }
  }

  function onDragEnd() {
    dragOverTargetIndex.value = null
    dragOverPosition.value = null
    sourceDragActive.value = false
  }

  function moveTargetItemUp(index: number) {
    if (index <= 0)
      return
    targetItems.value = moveElement(targetItems.value, index, index - 1)
  }

  function moveTargetItemDown(index: number) {
    if (index >= targetItems.value.length - 1)
      return
    targetItems.value = moveElement(targetItems.value, index, index + 1)
  }

  function transferSelected() {
    targetItems.value = [...targetItems.value, ...sourceSelection.value]
    sourceSelection.value = []
  }

  function transferAll() {
    targetItems.value = [...targetItems.value, ...sourceItems.value]
    sourceSelection.value = []
  }

  function removeSelected() {
    const valueKey = context?.valueKey || 'value'
    targetItems.value = targetItems.value.filter(item => !targetSelection.value.some(t => t[valueKey] === item[valueKey]))
    targetSelection.value = []
  }

  function removeAll() {
    targetItems.value = []
    targetSelection.value = []
  }

  // Shallow identity comparison on raw items: the v-model echo hands back a
  // reactive proxy (never compare against the emitted object), and this also
  // stops the two watchers below from ping-ponging.
  function sameItems(a: unknown, b: unknown): boolean {
    const rawA = toRaw(a)
    const rawB = toRaw(b)
    if (rawA === rawB)
      return true
    if (!Array.isArray(rawA) || !Array.isArray(rawB) || rawA.length !== rawB.length)
      return false
    return rawA.every((item, i) => toRaw(item) === toRaw(rawB[i]))
  }

  watch(targetItems, (newVal) => {
    if (!sameItems(newVal, modelValue.value))
      modelValue.value = newVal
  })

  // Outside changes (resetForm, reload, node.input(), async data) must reach the pane.
  watch(modelValue, (newVal) => {
    const next = Array.isArray(newVal) ? newVal : []
    if (!sameItems(next, targetItems.value))
      targetItems.value = [...next]
  })

  return {
    targetItems,
    sourceSelection,
    targetSelection,
    sourceItems,
    sourceContainerRef,
    targetContainerRef,
    sourceDragActive,
    targetDisplayItems,
    onSourceDragStart,
    onSourceDragEnter,
    onSourceDragOver,
    onSourceDrop,
    onTargetDragStart,
    onTargetDragEnter,
    onTargetDragOver,
    onTargetDrop,
    onDragEnd,
    moveTargetItemUp,
    moveTargetItemDown,
    transferSelected,
    transferAll,
    removeSelected,
    removeAll,
  }
}
