import type { FormKitExtendableSchemaRoot } from '@formkit/core'
import type autoAnimateType from '@formkit/auto-animate'
import { createNode } from '@formkit/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../src/runtime/formkit/definitions/repeater'

vi.mock('@formkit/auto-animate', () => ({ default: vi.fn() }))

// The plugin keeps module-level state (pending flag, observer, attached set) and the Nuxt test
// environment can share modules between test files, so load a fresh copy of it, together with
// the mocked auto-animate, for every test.
let autoAnimate: typeof autoAnimateType
let createAutoAnimatePlugin: typeof import('../../src/runtime/formkit/plugins/autoAnimate').createAutoAnimatePlugin

// The repeater renders `formkit-items-<id>`, never the bare node id, so the plugin must not wait
// for `document.getElementById(<node id>)`.
function buildRepeaterSchema(targets: Record<string, string[]>) {
  const node = createNode({
    type: 'input',
    props: { type: 'nuxtUIRepeater', id: 'anim-repeater', definition: nuxtUIRepeaterDefinition },
    plugins: [createAutoAnimatePlugin({}, targets)],
  })
  ;(node.props.definition!.schema as FormKitExtendableSchemaRoot)({})
}

function renderMarkedElement() {
  const el = document.createElement('div')
  el.id = 'formkit-items-anim-repeater'
  el.setAttribute('data-auto-animate', 'true')
  document.body.appendChild(el)
  return el
}

beforeEach(async () => {
  vi.useFakeTimers()
  vi.resetModules()
  autoAnimate = (await import('@formkit/auto-animate')).default
  createAutoAnimatePlugin = (await import('../../src/runtime/formkit/plugins/autoAnimate')).createAutoAnimatePlugin
  vi.mocked(autoAnimate).mockClear()
})

afterEach(() => {
  // Discard, don't run: running pending timers can chase a self-rescheduling timer into vitest's
  // "10000 timers" abort, and the plugin module is reloaded for every test anyway.
  vi.clearAllTimers()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('createAutoAnimatePlugin rendered element lookup', () => {
  it('animates a repeater that is the only target, without any other marked input', async () => {
    buildRepeaterSchema({ nuxtUIRepeater: ['input'] })
    const el = renderMarkedElement()

    await vi.advanceTimersByTimeAsync(400)

    expect(autoAnimate).toHaveBeenCalledTimes(1)
    expect(vi.mocked(autoAnimate).mock.calls[0]![0]).toBe(el)
  })

  it('disconnects the observer once the element is rendered', async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
    buildRepeaterSchema({ nuxtUIRepeater: ['input'] })
    renderMarkedElement()

    await vi.advanceTimersByTimeAsync(400)

    expect(disconnect).toHaveBeenCalled()
    disconnect.mockRestore()
  })

  it('gives up and disconnects when the marked element never renders', async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
    buildRepeaterSchema({ nuxtUIRepeater: ['input'] })

    await vi.advanceTimersByTimeAsync(11_000)

    expect(disconnect).toHaveBeenCalled()
    expect(autoAnimate).not.toHaveBeenCalled()
    disconnect.mockRestore()
  })
})

describe('createAutoAnimatePlugin options per plugin instance', () => {
  function markedNode(id: string, options: Record<string, unknown>) {
    const node = createNode({
      type: 'input',
      props: { type: 'nuxtUIRepeater', id, definition: nuxtUIRepeaterDefinition },
      plugins: [createAutoAnimatePlugin(options, { nuxtUIRepeater: ['input'] })],
    })
    ;(node.props.definition!.schema as FormKitExtendableSchemaRoot)({})
    return node
  }

  it('keeps the options of an element when another plugin instance is created later', async () => {
    markedNode('first', { duration: 111 })
    const el = document.createElement('div')
    el.setAttribute('data-auto-animate', 'first-default')
    document.body.appendChild(el)
    markedNode('second', { duration: 222 })

    await vi.advanceTimersByTimeAsync(400)

    expect(vi.mocked(autoAnimate).mock.calls[0]![1]).toEqual({ duration: 111 })
  })

  it('drops the options of a node when it is destroyed', async () => {
    const node = markedNode('gone', { duration: 333 })
    node.destroy()
    const el = document.createElement('div')
    el.setAttribute('data-auto-animate', 'gone-default')
    document.body.appendChild(el)

    await vi.advanceTimersByTimeAsync(400)

    expect(vi.mocked(autoAnimate).mock.calls[0]![1]).toEqual({})
  })
})
