<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed } from 'vue'
import type { FormKitOutputUi } from '../../utils/useFormKitOutput'
import { useFormKitOutput } from '../../utils/useFormKitOutput'
import { toSafeImageSrc } from '../../utils/safeUrl'

export interface FormKitOutputAvatarValue {
  src?: string
  alt?: string
  text?: string
  icon?: string
}

export interface FormKitOutputAvatarProps {
  /** Shown when the value has no image (or an unsafe one) and no `text`. */
  icon?: string
  alt?: string
  size?: '3xs' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'
  chip?: boolean | Record<string, unknown>
  ui?: FormKitOutputUi
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputAvatarProps>,
    required: true,
  },
})

// The field value is the image URL, or an object with `src`/`alt`/`text`/`icon`.
const avatar = computed<FormKitOutputAvatarValue>(() => {
  const value = props.context._value
  if (typeof value === 'string')
    return { src: value }
  return value && typeof value === 'object' ? value as FormKitOutputAvatarValue : {}
})

// A consumer-supplied URL ends up in `<img src>`; only image-safe schemes pass.
const src = computed(() => toSafeImageSrc(avatar.value.src))

const { containerClass, ui } = useFormKitOutput(props.context)
</script>

<template>
  <div
    :id="context.id"
    :class="containerClass"
    :style="context?.attrs?.style"
  >
    <UAvatar
      :src="src"
      :alt="avatar.alt ?? context.alt"
      :text="avatar.text"
      :icon="avatar.icon ?? context.icon"
      :size="context.size"
      :chip="context.chip"
      :ui="ui?.avatar"
    />
  </div>
</template>
