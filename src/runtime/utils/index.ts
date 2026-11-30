// Public helpers, exported as `@sfxcode/nuxt-ui-formkit/utils` - for forms
// built without `FUDataEdit`/`FUAutoForm`, which apply them already.
export { emptyGroupsToNull, nullGroupsToObjects, schemaGroupPaths } from './nullGroups'
export type { NullGroupPaths } from './nullGroups'
export { diffFormValue, isSameFormValue, mergeFormValue } from './formValue'
export type { FormValueChanges } from './formValue'
