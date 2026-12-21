// What the module auto-imports into a consumer's app, and what it keeps to itself. The module registers
// exactly `publicImports` (never a whole directory), so a new export in `runtime/composables` is internal
// until it is added here - and `test/public-api.test.ts` fails until every export is classified one way
// or the other. The same list is the "auto-imported" part of docs/api/public-api.md.

export interface PublicImport {
  /** File under `runtime/composables`, without extension. */
  file: string
  /** Values (functions) to auto-import. */
  names: string[]
  /** Types to auto-import. */
  types?: string[]
}

export const publicImports: PublicImport[] = [
  { file: 'useFormKitForm', names: ['useFormKitForm'], types: ['UseFormKitFormOptions'] },
  { file: 'useFormKitOverlay', names: ['useFormKitOverlay'], types: ['FormKitOverlayEditOptions', 'FormKitOverlayAutoOptions'] },
  { file: 'useFormKitAutoForm', names: ['useFormKitAutoForm', 'inferFormSchema', 'inferFormSchemaFromValibot', 'inferFormSchemaFromZod'], types: ['AutoFormOverride', 'AutoFormOverrides'] },
  { file: 'useFormKitEditor', names: ['useFormKitEditor'] },
  { file: 'useFormKitEditorSchema', names: ['useFormKitEditorSchema'] },
  { file: 'useFormKitSchema', names: ['useFormKitSchema'] },
]

/** Exports of `runtime/composables` that are implementation details of the components and definitions. */
export const internalComposableExports: Record<string, string[]> = {
  useFormKitAutoForm: ['inferFormSchemaFromSamples', 'ValibotLikePipeEntry', 'ValibotLikeSchema', 'ZodLikeCheck', 'ZodLikeSchema'],
  useFormKitListboxTransfer: ['useFormKitListboxTransfer'],
  useFormKitMultiStep: ['useFormKitMultiStep'],
  useFormKitRepeater: ['useFormKitRepeater'],
  useFormKitStandardSchema: ['attachStandardSchema'],
}
