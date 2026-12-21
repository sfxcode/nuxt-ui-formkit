# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## v2.0.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.9.0...v2.0.0)

### 🚀 Enhancements

- **output:** Add nuxtUIOutputEditor for markdown, sanitized html and json ([0f636c6](https://github.com/sfxcode/nuxt-ui-formkit/commit/0f636c6))
- **file-upload:** Add upload with progress and size validation rules ([122c1cf](https://github.com/sfxcode/nuxt-ui-formkit/commit/122c1cf))
- **data-edit:** Add responsive columns prop to FUDataEdit and FUDataView ([c700047](https://github.com/sfxcode/nuxt-ui-formkit/commit/c700047))
- **repeater:** Add keyboard reordering and ghost button variant ([e83165c](https://github.com/sfxcode/nuxt-ui-formkit/commit/e83165c))
- **repeater:** Add localizable aria-label props and token-based sample backgrounds ([dfd8756](https://github.com/sfxcode/nuxt-ui-formkit/commit/dfd8756))
- **repeater:** Announce keyboard reorder to screen readers and honor disabled state ([c6537b6](https://github.com/sfxcode/nuxt-ui-formkit/commit/c6537b6))
- **diagnostics:** Warn in dev about silent no-ops ([71f373f](https://github.com/sfxcode/nuxt-ui-formkit/commit/71f373f))
- ⚠️  Define the public api and stop auto-importing internal composables ([8925f3a](https://github.com/sfxcode/nuxt-ui-formkit/commit/8925f3a))
- **locale:** ⚠️  Follow the nuxt ui locale for validation messages ([e88515d](https://github.com/sfxcode/nuxt-ui-formkit/commit/e88515d))
- **locale:** Translate the module's own strings with the nuxt ui locale ([0756efe](https://github.com/sfxcode/nuxt-ui-formkit/commit/0756efe))
- **locale:** Translate the editor schema labels ([7495c53](https://github.com/sfxcode/nuxt-ui-formkit/commit/7495c53))
- **module:** Add locales, autoAnimate and iconLoader module options ([1664b9e](https://github.com/sfxcode/nuxt-ui-formkit/commit/1664b9e))
- **module:** Register own input and output definitions by path ([2d867e8](https://github.com/sfxcode/nuxt-ui-formkit/commit/2d867e8))
- **module:** Register own plugins by path and list the custom output sample ([89552be](https://github.com/sfxcode/nuxt-ui-formkit/commit/89552be))

### 🩹 Fixes

- **listbox:** Sync transfer target with model value and keep whole items with valueKey ([11d0131](https://github.com/sfxcode/nuxt-ui-formkit/commit/11d0131))
- **form:** Follow registry remounts in useFormKitForm ([4fb88e6](https://github.com/sfxcode/nuxt-ui-formkit/commit/4fb88e6))
- **multi-step:** Forward consumer ui prop instead of formkit context ui ([b97b037](https://github.com/sfxcode/nuxt-ui-formkit/commit/b97b037))
- **date:** Parse zoned and zoneless iso strings in date value conversion ([840c145](https://github.com/sfxcode/nuxt-ui-formkit/commit/840c145))
- **inputs:** Keep search term uncontrolled in input-menu and listbox ([3ee6dc4](https://github.com/sfxcode/nuxt-ui-formkit/commit/3ee6dc4))
- **valibot:** Resolve function defaults and clone blank repeater defaults ([957bf37](https://github.com/sfxcode/nuxt-ui-formkit/commit/957bf37))
- **plugins:** Keep consumer label section when adding the required asterisk ([adf783c](https://github.com/sfxcode/nuxt-ui-formkit/commit/adf783c))
- **animate:** Attach auto-animate without id lookup and disconnect the observer ([fc75ed0](https://github.com/sfxcode/nuxt-ui-formkit/commit/fc75ed0))
- **module:** Include ts files in tailwind source and normalize windows paths ([6e38706](https://github.com/sfxcode/nuxt-ui-formkit/commit/6e38706))
- **output:** Render date-only and zoned values on their local day in FUOutputDate ([73416f4](https://github.com/sfxcode/nuxt-ui-formkit/commit/73416f4))
- **form-value:** Compare Time values and merge objects with unsafe keys in diff ([71ec6fa](https://github.com/sfxcode/nuxt-ui-formkit/commit/71ec6fa))
- **data-view:** Follow data prop in auto-form and stop mutating caller data ([22b31f1](https://github.com/sfxcode/nuxt-ui-formkit/commit/22b31f1))
- **schema:** Walk conditional branches for null groups and skip keys on for nodes ([172c31c](https://github.com/sfxcode/nuxt-ui-formkit/commit/172c31c))
- **color:** Accept case-insensitive, decimal and space-separated color functions ([cd2d207](https://github.com/sfxcode/nuxt-ui-formkit/commit/cd2d207))
- **hydration:** Keep time zone and auto-animate options per instance ([e17bbf5](https://github.com/sfxcode/nuxt-ui-formkit/commit/e17bbf5))
- **repeater:** React to option changes and commit moves, adds and clones ([76a180f](https://github.com/sfxcode/nuxt-ui-formkit/commit/76a180f))
- **data-edit:** Reload on in-place data, generate unique ids and fail fast on submit ([ff47652](https://github.com/sfxcode/nuxt-ui-formkit/commit/ff47652))
- **output:** Fall back to onIconClicked for leading and trailing icons ([d7e312f](https://github.com/sfxcode/nuxt-ui-formkit/commit/d7e312f))
- **inputs:** Blur color picker on focusout and name group inputs for assistive tech ([90f1f97](https://github.com/sfxcode/nuxt-ui-formkit/commit/90f1f97))
- **editor:** Handle form aliases, keep attrs on round trip and type color picker slots ([ea21cdd](https://github.com/sfxcode/nuxt-ui-formkit/commit/ea21cdd))
- **playground:** Reset live output editor data when switching content type ([1e88ed1](https://github.com/sfxcode/nuxt-ui-formkit/commit/1e88ed1))
- **output:** Render editor underline in markdown output ([afca389](https://github.com/sfxcode/nuxt-ui-formkit/commit/afca389))
- **output:** Block unsafe elements in markdown output ([f76ef87](https://github.com/sfxcode/nuxt-ui-formkit/commit/f76ef87))
- **output:** Whitelist markdown tags, harden underline and lazy-load output editor ([663388a](https://github.com/sfxcode/nuxt-ui-formkit/commit/663388a))
- **file-upload:** Keep submit blocked during uploads with validation rules ([5855ebb](https://github.com/sfxcode/nuxt-ui-formkit/commit/5855ebb))
- **file-upload:** Fail closed on invalid limits and merge custom messages ([1021afa](https://github.com/sfxcode/nuxt-ui-formkit/commit/1021afa))
- **repeater:** Resolve type errors in keyboard reorder ([fdb5f62](https://github.com/sfxcode/nuxt-ui-formkit/commit/fdb5f62))
- **repeater:** ⚠️  Render drop-target highlight and harden drag, keyboard and prop defaults ([b4bc0a5](https://github.com/sfxcode/nuxt-ui-formkit/commit/b4bc0a5))
- **module:** Default the diagnostics runtime option to true ([a9bdc09](https://github.com/sfxcode/nuxt-ui-formkit/commit/a9bdc09))
- **repeater:** Guard the keyboard reorder refocus for server rendering ([b5fc156](https://github.com/sfxcode/nuxt-ui-formkit/commit/b5fc156))
- **module:** Harden auto-registration and finish the 2.0 locale work ([19795fb](https://github.com/sfxcode/nuxt-ui-formkit/commit/19795fb))
- **module:** Silence NUXT_B2010 for the generated formkit plugin ([83e4fb7](https://github.com/sfxcode/nuxt-ui-formkit/commit/83e4fb7))

### 💅 Refactors

- **repeater:** Ship default layout classes and drop button wrapper ([54bf563](https://github.com/sfxcode/nuxt-ui-formkit/commit/54bf563))

### 📖 Documentation

- **playground:** Link output editor demo and add live editor-to-output example ([dd21d42](https://github.com/sfxcode/nuxt-ui-formkit/commit/dd21d42))
- **playground:** Show live output beside the editor with debug data ([506f6d4](https://github.com/sfxcode/nuxt-ui-formkit/commit/506f6d4))
- **playground:** Use non-requesting src in output editor samples ([3439585](https://github.com/sfxcode/nuxt-ui-formkit/commit/3439585))
- **playground:** Show columns in auto-form and container query in autosave ([747a7a9](https://github.com/sfxcode/nuxt-ui-formkit/commit/747a7a9))
- **playground:** Enable drag reordering on nested repeater inner list ([a2a6b7e](https://github.com/sfxcode/nuxt-ui-formkit/commit/a2a6b7e))
- **limitations:** Drop shipped features and fix registered component list ([493e614](https://github.com/sfxcode/nuxt-ui-formkit/commit/493e614))
- **repeater:** Fix the drag props and guard the docs against the definition ([7602b44](https://github.com/sfxcode/nuxt-ui-formkit/commit/7602b44))
- **migration:** Add the 2.0 migration guide and prepare the major release ([32315c5](https://github.com/sfxcode/nuxt-ui-formkit/commit/32315c5))
- **module:** Drop the NUXT_B2010 warning note now that it is silenced ([49d8c9e](https://github.com/sfxcode/nuxt-ui-formkit/commit/49d8c9e))
- Fix the gaps found by the 2.0 docs audit ([803bfc8](https://github.com/sfxcode/nuxt-ui-formkit/commit/803bfc8))
- **config:** Explain custom inputs and plugins with playground samples ([f919887](https://github.com/sfxcode/nuxt-ui-formkit/commit/f919887))

### 📦 Build

- ⚠️  Require node 22.12 and test the supported range in ci ([77061d1](https://github.com/sfxcode/nuxt-ui-formkit/commit/77061d1))

### 🏡 Chore

- **playground:** Remove unused col-6 classes from sample schemas ([e957c6f](https://github.com/sfxcode/nuxt-ui-formkit/commit/e957c6f))

### ✅ Tests

- **animate:** Load a fresh plugin module per test to avoid shared-state flake ([48345fd](https://github.com/sfxcode/nuxt-ui-formkit/commit/48345fd))
- **file-upload:** Cover submit waiting for uploads and size rules ([eb02df6](https://github.com/sfxcode/nuxt-ui-formkit/commit/eb02df6))

#### ⚠️ Breaking Changes

- ⚠️  Define the public api and stop auto-importing internal composables ([8925f3a](https://github.com/sfxcode/nuxt-ui-formkit/commit/8925f3a))
- **locale:** ⚠️  Follow the nuxt ui locale for validation messages ([e88515d](https://github.com/sfxcode/nuxt-ui-formkit/commit/e88515d))
- **repeater:** ⚠️  Render drop-target highlight and harden drag, keyboard and prop defaults ([b4bc0a5](https://github.com/sfxcode/nuxt-ui-formkit/commit/b4bc0a5))
- ⚠️  Require node 22.12 and test the supported range in ci ([77061d1](https://github.com/sfxcode/nuxt-ui-formkit/commit/77061d1))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.9.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.8.3...v1.9.0)

### 🚀 Enhancements

- **output:** Add convertValue to nuxtUIOutputText and nuxtUIOutputList ([014d66b](https://github.com/sfxcode/nuxt-ui-formkit/commit/014d66b))

### 📖 Documentation

- **input-tags:** Document and test convertValue and displayValue ([b4015a2](https://github.com/sfxcode/nuxt-ui-formkit/commit/b4015a2))

### 🏡 Chore

- **release:** Update release script to use minor versioning ([71fa2c0](https://github.com/sfxcode/nuxt-ui-formkit/commit/71fa2c0))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.8.3

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.8.2...v1.8.3)

### 🚀 Enhancements

- **a11y:** Name icon-only buttons and transfer lists, add axe tests ([b8aeb5e](https://github.com/sfxcode/nuxt-ui-formkit/commit/b8aeb5e))
- **module:** Add tailwindSource option to skip the runtime @source ([220dee7](https://github.com/sfxcode/nuxt-ui-formkit/commit/220dee7))

### 💅 Refactors

- **listbox:** Extract transfer mode into useFormKitListboxTransfer ([cbca63e](https://github.com/sfxcode/nuxt-ui-formkit/commit/cbca63e))
- **schema:** Share the schema walk between the zod and valibot adapters ([071e9b3](https://github.com/sfxcode/nuxt-ui-formkit/commit/071e9b3))
- **log:** Route console output through a prefixed warn/error helper ([c84de40](https://github.com/sfxcode/nuxt-ui-formkit/commit/c84de40))

### 📦 Build

- **deps:** Declare @nuxt/ui and @formkit/nuxt as peers, require node 20.19 ([877bcbd](https://github.com/sfxcode/nuxt-ui-formkit/commit/877bcbd))

### 🤖 CI

- Run lint and type checks, freeze lockfile for docs deploy ([db0e400](https://github.com/sfxcode/nuxt-ui-formkit/commit/db0e400))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.8.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.8.1...v1.8.2)

### 🩹 Fixes

- **data-edit:** Map button severity props to Nuxt UI color ([17bb3b5](https://github.com/sfxcode/nuxt-ui-formkit/commit/17bb3b5))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.8.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.8.0...v1.8.1)

### 🩹 Fixes

- **form:** Restore repeater row values on reset ([5e46d2b](https://github.com/sfxcode/nuxt-ui-formkit/commit/5e46d2b))
- **auto-form:** Keep the time of day for ISO date-time values ([6f2ff77](https://github.com/sfxcode/nuxt-ui-formkit/commit/6f2ff77))
- **styles:** Register runtime sources with Tailwind so layout classes are generated ([ae43f5c](https://github.com/sfxcode/nuxt-ui-formkit/commit/ae43f5c))
- **auto-form:** Warn when inferred schema depth is truncated ([a6c391c](https://github.com/sfxcode/nuxt-ui-formkit/commit/a6c391c))
- **package:** Change release versioning from minor to patch ([fee42df](https://github.com/sfxcode/nuxt-ui-formkit/commit/fee42df))

### 💅 Refactors

- **repeater:** Name the move helper moveElement ([45b854d](https://github.com/sfxcode/nuxt-ui-formkit/commit/45b854d))

### 📖 Documentation

- Add CLAUDE.md with project memory and commit conventions ([6aef854](https://github.com/sfxcode/nuxt-ui-formkit/commit/6aef854))

### 🏡 Chore

- Ignore .claude and .mcp.json ([0b1189f](https://github.com/sfxcode/nuxt-ui-formkit/commit/0b1189f))

### ✅ Tests

- **tree:** Pin defaultExpanded key matching (label by default, getKey for values) ([152d70b](https://github.com/sfxcode/nuxt-ui-formkit/commit/152d70b))
- **multi-step:** Pin that created-hook effects stop on unmount ([56ce855](https://github.com/sfxcode/nuxt-ui-formkit/commit/56ce855))

### 🎨 Styles

- **select-menu:** Order attributes per lint ([d01cf3a](https://github.com/sfxcode/nuxt-ui-formkit/commit/d01cf3a))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.8.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.7.0...v1.8.0)

### 🚀 Enhancements

- **multi-step:** Stepper render mode ([3fd44eb](https://github.com/sfxcode/nuxt-ui-formkit/commit/3fd44eb))
- **output:** NuxtUIOutputProgressGroup ([0cc72df](https://github.com/sfxcode/nuxt-ui-formkit/commit/0cc72df))
- **output:** NuxtUIOutputAvatar ([551435b](https://github.com/sfxcode/nuxt-ui-formkit/commit/551435b))

### 🩹 Fixes

- **dates:** Rebuild date values FormKit copied without their class ([436508a](https://github.com/sfxcode/nuxt-ui-formkit/commit/436508a))
- **inference:** Read exact-length rules in both schema engines ([bea8933](https://github.com/sfxcode/nuxt-ui-formkit/commit/bea8933))
- **select-menu:** Keep the typed search term ([b7c98a7](https://github.com/sfxcode/nuxt-ui-formkit/commit/b7c98a7))

### 📖 Documentation

- Stepper mode, new outputs, exact length, date values, repeater reset ([eb779b9](https://github.com/sfxcode/nuxt-ui-formkit/commit/eb779b9))

### ✅ Tests

- **e2e:** Value-fidelity page driving every input in a browser ([fff1b56](https://github.com/sfxcode/nuxt-ui-formkit/commit/fff1b56))

### 🤖 CI

- Run the browser smoke suite, client-only and with server rendering ([4ce77ef](https://github.com/sfxcode/nuxt-ui-formkit/commit/4ce77ef))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.7.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.6.0...v1.7.0)

### 🩹 Fixes

- **listbox:** Render plain-string options ([455ddb1](https://github.com/sfxcode/nuxt-ui-formkit/commit/455ddb1))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.6.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.5.0...v1.6.0)

### 🚀 Enhancements

- **autoform:** Infer irregular samples - nullable groups, edited value as sample, readonly overrides ([f555fef](https://github.com/sfxcode/nuxt-ui-formkit/commit/f555fef))
- **utils:** MergeFormValue, diffFormValue and useFormKitForm changes ([59f886f](https://github.com/sfxcode/nuxt-ui-formkit/commit/59f886f))

### 🩹 Fixes

- **data-edit:** Accept null for groups, keep the model clean ([f70c097](https://github.com/sfxcode/nuxt-ui-formkit/commit/f70c097))
- **select:** Keep the valueKey value for an object starting value ([e2ea510](https://github.com/sfxcode/nuxt-ui-formkit/commit/e2ea510))

### 📖 Documentation

- Irregular AutoForm data, select remote search, form value helpers ([a468ab3](https://github.com/sfxcode/nuxt-ui-formkit/commit/a468ab3))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.5.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.4.2...v1.5.0)

### 🚀 Enhancements

- **inputs:** Add nuxtUIToggle and nuxtUIToggleGroup ([f7af596](https://github.com/sfxcode/nuxt-ui-formkit/commit/f7af596))

### 🩹 Fixes

- **types:** Declare options on the list-based input types ([c1a3a2d](https://github.com/sfxcode/nuxt-ui-formkit/commit/c1a3a2d))

### 📖 Documentation

- **inputs:** Note the selected item in select trigger slots ([f397872](https://github.com/sfxcode/nuxt-ui-formkit/commit/f397872))
- Update input and output counts ([80f1211](https://github.com/sfxcode/nuxt-ui-formkit/commit/80f1211))

### 🏡 Chore

- **package:** Update dependencies - nuxt ui 4.13.0, formkit 2.9.0 ([22d2f03](https://github.com/sfxcode/nuxt-ui-formkit/commit/22d2f03))
- **playground:** Use toast.promise for clipboard copies ([a55db0d](https://github.com/sfxcode/nuxt-ui-formkit/commit/a55db0d))
- **release:** Update changelogen to use minor versioning ([a2c1b08](https://github.com/sfxcode/nuxt-ui-formkit/commit/a2c1b08))

### ✅ Tests

- Cast FormKit in h() calls for the FormKit 2.9 typings ([419a3f2](https://github.com/sfxcode/nuxt-ui-formkit/commit/419a3f2))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.4.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.4.1...v1.4.2)

### 🏡 Chore

- **package:** Update dependencies to latest versions - formkit 2.2.0 ([d5d2542](https://github.com/sfxcode/nuxt-ui-formkit/commit/d5d2542))
- **package:** Remove nuxt dependency ([a2a9103](https://github.com/sfxcode/nuxt-ui-formkit/commit/a2a9103))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.4.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.4.0...v1.4.1)

### 🚀 Enhancements

- **form-prefix:** Add library-neutral form prefix for inputs and outputs ([1b34625](https://github.com/sfxcode/nuxt-ui-formkit/commit/1b34625))
- **form-prefix:** Register the form names by default ([497b3d5](https://github.com/sfxcode/nuxt-ui-formkit/commit/497b3d5))

### 🏡 Chore

- **package:** Update release script to use patch versioning ([945d78d](https://github.com/sfxcode/nuxt-ui-formkit/commit/945d78d))

### ❤️ Contributors

- Sfxcode <tom@sfxcode.com>

## v1.4.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.10...v1.4.0)

### 🚀 Enhancements

- Ship a skill for AI coding assistants ([fd8db3b](https://github.com/sfxcode/nuxt-ui-formkit/commit/fd8db3b))

### 🩹 Fixes

- **skill:** An untouched checkbox is undefined, so use !== true ([160ff4b](https://github.com/sfxcode/nuxt-ui-formkit/commit/160ff4b))
- **FUDataEdit,FUDataView:** Render a field afresh when its type changes ([3561a58](https://github.com/sfxcode/nuxt-ui-formkit/commit/3561a58))

### 📖 Documentation

- **schema-forms:** The conditional example needs an id on the field it reads ([7268123](https://github.com/sfxcode/nuxt-ui-formkit/commit/7268123))
- Add a Generating Forms with AI page ([2c1c538](https://github.com/sfxcode/nuxt-ui-formkit/commit/2c1c538))
- Publish llms.txt, llms-full.txt and a Markdown copy of every page ([7018c0b](https://github.com/sfxcode/nuxt-ui-formkit/commit/7018c0b))
- **ai-forms:** Point at llms.txt and llms-full.txt ([b2e53d3](https://github.com/sfxcode/nuxt-ui-formkit/commit/b2e53d3))
- **ai-forms:** Explain how to install the skill ([e544634](https://github.com/sfxcode/nuxt-ui-formkit/commit/e544634))
- **ai-forms:** The playground editor can keep stale components ([1a48801](https://github.com/sfxcode/nuxt-ui-formkit/commit/1a48801))
- **ai-forms:** Drop the stale-component caveat for the playground editor ([aaacdeb](https://github.com/sfxcode/nuxt-ui-formkit/commit/aaacdeb))
- **ai-forms:** Add how the skill was tested ([bb584cc](https://github.com/sfxcode/nuxt-ui-formkit/commit/bb584cc))

### 🏡 Chore

- **package:** Update @nuxt/test-utils to version 4.3.4 ([bf27d60](https://github.com/sfxcode/nuxt-ui-formkit/commit/bf27d60))
- **package:** Update release script to use minor versioning ([785270a](https://github.com/sfxcode/nuxt-ui-formkit/commit/785270a))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.3.10

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.9...v1.3.10)

### 🩹 Fixes

- **repeater:** Attach auto-animate once per element ([d8dd338](https://github.com/sfxcode/nuxt-ui-formkit/commit/d8dd338))

### 📖 Documentation

- Use the module's createAutoAnimatePlugin and fix the repeater target ([2c0fb92](https://github.com/sfxcode/nuxt-ui-formkit/commit/2c0fb92))
- **repeater:** Add a Styling Best Practices section ([01cc670](https://github.com/sfxcode/nuxt-ui-formkit/commit/01cc670))
- **inputs:** Note the slider thumb overflow and the CSS fix ([3563a5a](https://github.com/sfxcode/nuxt-ui-formkit/commit/3563a5a))
- Add a Styling page ([86bdd16](https://github.com/sfxcode/nuxt-ui-formkit/commit/86bdd16))

### 🎨 Styles

- **playground:** Match the nested repeater to the sample ([3158884](https://github.com/sfxcode/nuxt-ui-formkit/commit/3158884))
- **playground:** Restyle the drag-and-drop repeater ([5ca9ff9](https://github.com/sfxcode/nuxt-ui-formkit/commit/5ca9ff9))
- **playground:** Add a landing hero and fix the header and nav ([961ac93](https://github.com/sfxcode/nuxt-ui-formkit/commit/961ac93))
- **playground:** Make form fields fill their column ([4da0fc3](https://github.com/sfxcode/nuxt-ui-formkit/commit/4da0fc3))
- **playground:** Keep the slider thumb off its label ([74b8956](https://github.com/sfxcode/nuxt-ui-formkit/commit/74b8956))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.3.9

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.8...v1.3.9)

### 🚀 Enhancements

- **config:** Accept a plugins option in createNuxtUiFormkitConfig ([95abb9b](https://github.com/sfxcode/nuxt-ui-formkit/commit/95abb9b))
- **multi-step:** Warn in dev when nuxtUIMultiStep has no multi-step plugin ([fe50a37](https://github.com/sfxcode/nuxt-ui-formkit/commit/fe50a37))

### 🩹 Fixes

- **inputs:** Make declared props actually reach the wrapped Nuxt UI component ([8f6d453](https://github.com/sfxcode/nuxt-ui-formkit/commit/8f6d453))
- **standard-schema:** Don't let unresolved, in-flight or throwing validations slip through ([7f7dada](https://github.com/sfxcode/nuxt-ui-formkit/commit/7f7dada))
- **output:** Only render links with a safe URL scheme ([9bc3482](https://github.com/sfxcode/nuxt-ui-formkit/commit/9bc3482))
- **output:** Don't throw when a color field holds a non-string ([b38e1b0](https://github.com/sfxcode/nuxt-ui-formkit/commit/b38e1b0))
- **dates:** Return undefined for malformed date strings instead of throwing ([b0bd551](https://github.com/sfxcode/nuxt-ui-formkit/commit/b0bd551))
- **repeater:** Deep-clone rows so they don't share nested values ([d008bbf](https://github.com/sfxcode/nuxt-ui-formkit/commit/d008bbf))
- **editor:** Emit compilable, complete code in editorDataToCode ([ba50413](https://github.com/sfxcode/nuxt-ui-formkit/commit/ba50413))
- **output:** Keep noopener noreferrer on _blank links with a custom rel ([0c48b95](https://github.com/sfxcode/nuxt-ui-formkit/commit/0c48b95))
- **autosave:** Survive corrupt drafts and unavailable localStorage ([2fcadbc](https://github.com/sfxcode/nuxt-ui-formkit/commit/2fcadbc))
- **standard-schema:** Don't clobber a node's own validating message ([0d2e743](https://github.com/sfxcode/nuxt-ui-formkit/commit/0d2e743))
- **useFormKitForm:** Run the submit handler only for a valid form and surface its failure ([a65f1da](https://github.com/sfxcode/nuxt-ui-formkit/commit/a65f1da))
- **output:** Make clickable icons keyboard and screen-reader accessible ([35e18b5](https://github.com/sfxcode/nuxt-ui-formkit/commit/35e18b5))
- **duration:** Treat unparseable parts as zero instead of returning NaN ([d311cbe](https://github.com/sfxcode/nuxt-ui-formkit/commit/d311cbe))
- **types:** Make FUInputTags max and FUColorPicker throttle optional ([4956f71](https://github.com/sfxcode/nuxt-ui-formkit/commit/4956f71))
- **autoform:** Drop zod's implicit safe-integer bounds from derived validation ([59cb464](https://github.com/sfxcode/nuxt-ui-formkit/commit/59cb464))
- **autoform:** Derive length rules from zod array min/max ([f72ff32](https://github.com/sfxcode/nuxt-ui-formkit/commit/f72ff32))
- **autoform:** Stop the schema adapters recursing forever on cyclic schemas ([5be4921](https://github.com/sfxcode/nuxt-ui-formkit/commit/5be4921))
- **overlay:** Give the form a copy of the data so Cancel/Discard leave the caller's object alone ([77a9780](https://github.com/sfxcode/nuxt-ui-formkit/commit/77a9780))
- **overlay:** Copy the data without flattening class instances like CalendarDate ([9203ea0](https://github.com/sfxcode/nuxt-ui-formkit/commit/9203ea0))
- **repeater:** Copy new and cloned rows without flattening class instances ([1f0d907](https://github.com/sfxcode/nuxt-ui-formkit/commit/1f0d907))
- **repeater:** Derive element ids from the node id instead of a random uuid ([eee939f](https://github.com/sfxcode/nuxt-ui-formkit/commit/eee939f))
- **dates:** Hydrate date fields in the server's time zone, then switch to the browser's ([5b554d6](https://github.com/sfxcode/nuxt-ui-formkit/commit/5b554d6))
- **editor-schema:** Count field ids per Vue app, not per module ([020258f](https://github.com/sfxcode/nuxt-ui-formkit/commit/020258f))
- **overlay:** Fail loudly when edit()/auto() is called on the server ([0a8d501](https://github.com/sfxcode/nuxt-ui-formkit/commit/0a8d501))
- **playground:** Make the date, time and link demo pages server-render cleanly ([03070fc](https://github.com/sfxcode/nuxt-ui-formkit/commit/03070fc))
- **calendar:** Don't jump back to today when a selection is cleared ([83bed0e](https://github.com/sfxcode/nuxt-ui-formkit/commit/83bed0e))

### 💅 Refactors

- **inputs:** Drop the dead @blur binding on FUInputDate and FUInputTime ([b3e2ea8](https://github.com/sfxcode/nuxt-ui-formkit/commit/b3e2ea8))
- **inputs:** Add commonProps to useFormKitInput ([9d884a7](https://github.com/sfxcode/nuxt-ui-formkit/commit/9d884a7))
- **inputs:** Spread commonProps in the text-like inputs ([711c818](https://github.com/sfxcode/nuxt-ui-formkit/commit/711c818))
- **inputs:** Spread commonProps in the select/menu family ([153333a](https://github.com/sfxcode/nuxt-ui-formkit/commit/153333a))
- **inputs:** Spread commonProps in the remaining wrapped inputs ([d0ec29f](https://github.com/sfxcode/nuxt-ui-formkit/commit/d0ec29f))
- **autoform:** Define the library-neutral schema IR ([231abfc](https://github.com/sfxcode/nuxt-ui-formkit/commit/231abfc))
- **autoform:** Add the valibot adapter to the schema IR ([6d5e576](https://github.com/sfxcode/nuxt-ui-formkit/commit/6d5e576))
- **autoform:** Add the zod adapter to the schema IR ([92a1446](https://github.com/sfxcode/nuxt-ui-formkit/commit/92a1446))
- **autoform:** Write schema inference once against the IR ([7562e42](https://github.com/sfxcode/nuxt-ui-formkit/commit/7562e42))
- **autoform:** Run both schema engines through adapter -> IR -> shared inference ([f9ea97d](https://github.com/sfxcode/nuxt-ui-formkit/commit/f9ea97d))
- **autoform:** Build repeater and group nodes through the shared builders ([414c868](https://github.com/sfxcode/nuxt-ui-formkit/commit/414c868))
- **inputs:** Drop the redundant @change/@update:model-value re-commit bindings ([9ad0d1d](https://github.com/sfxcode/nuxt-ui-formkit/commit/9ad0d1d))
- **inputs:** Remove the unused handleChange/handleInput helpers ([c66d124](https://github.com/sfxcode/nuxt-ui-formkit/commit/c66d124))

### 📖 Documentation

- **blur:** Explain why a null relatedTarget counts as focus having left ([727a8fb](https://github.com/sfxcode/nuxt-ui-formkit/commit/727a8fb))
- Add a Server-Side Rendering page and replace "SSR is untested" ([c61e893](https://github.com/sfxcode/nuxt-ui-formkit/commit/c61e893))

### 🏡 Chore

- **playground:** Make server rendering switchable with PLAYGROUND_SSR ([7ff6af2](https://github.com/sfxcode/nuxt-ui-formkit/commit/7ff6af2))

### ✅ Tests

- Guard definition props against component context reads ([27e1bdf](https://github.com/sfxcode/nuxt-ui-formkit/commit/27e1bdf))
- Fail when a schema references a component plugin.ts doesn't register ([dfbd4df](https://github.com/sfxcode/nuxt-ui-formkit/commit/dfbd4df))
- **autosave:** Pin that FUAutoForm forwards the autosave prop ([32ce79b](https://github.com/sfxcode/nuxt-ui-formkit/commit/32ce79b))
- **inputs:** Add blur wiring tests for FUInputTags and FUInputRating ([b544bb2](https://github.com/sfxcode/nuxt-ui-formkit/commit/b544bb2))
- **inputs:** Pin that inputs forward slots to the wrapped component ([6d0b7fc](https://github.com/sfxcode/nuxt-ui-formkit/commit/6d0b7fc))
- **inputs:** Guard that wrapped inputs spread commonProps ([63098b2](https://github.com/sfxcode/nuxt-ui-formkit/commit/63098b2))
- **autoform:** Pin wrapper, default and pipe behavior of both inference engines ([69bb5b7](https://github.com/sfxcode/nuxt-ui-formkit/commit/69bb5b7))
- **autoform,inputs:** Pin valibot email+url, tighten the commonProps guard ([23acb41](https://github.com/sfxcode/nuxt-ui-formkit/commit/23acb41))
- **autosave:** Wait out the debounce before clearing storage between tests ([0249097](https://github.com/sfxcode/nuxt-ui-formkit/commit/0249097))
- **repeater:** Pin that a newItem changed after mount reaches new rows ([77733a8](https://github.com/sfxcode/nuxt-ui-formkit/commit/77733a8))
- Wait on observable state instead of sleeping in the form and schema suites ([902903a](https://github.com/sfxcode/nuxt-ui-formkit/commit/902903a))
- **overlay:** Wait on observable state instead of sleeping in the overlay suites ([a388668](https://github.com/sfxcode/nuxt-ui-formkit/commit/a388668))
- **multi-step,data-edit:** Wait on observable state instead of sleeping ([5fe9f81](https://github.com/sfxcode/nuxt-ui-formkit/commit/5fe9f81))
- **repeater,auto-form:** Wait on observable state instead of sleeping ([b91b209](https://github.com/sfxcode/nuxt-ui-formkit/commit/b91b209))
- **inputs:** Wait on rendered output instead of sleeping after mount ([65a20d7](https://github.com/sfxcode/nuxt-ui-formkit/commit/65a20d7))
- **autosave:** Name the absence windows and convert the one positive wait ([dd28d7b](https://github.com/sfxcode/nuxt-ui-formkit/commit/dd28d7b))
- **support:** Steer new tests to vi.waitFor in wait.ts ([b7ee7cf](https://github.com/sfxcode/nuxt-ui-formkit/commit/b7ee7cf))
- **e2e:** Add an opt-in browser smoke harness for the playground ([5f9763c](https://github.com/sfxcode/nuxt-ui-formkit/commit/5f9763c))
- **e2e:** Smoke checks for the interactive playground pages ([fb769b0](https://github.com/sfxcode/nuxt-ui-formkit/commit/fb769b0))
- **e2e:** Server-render every registered type against the real server ([318af9b](https://github.com/sfxcode/nuxt-ui-formkit/commit/318af9b))
- **e2e:** Keep autosave server-safe, and check the server log in SSR runs ([74cb00c](https://github.com/sfxcode/nuxt-ui-formkit/commit/74cb00c))
- **e2e:** Hydrate every page with a repeater under SSR ([aae7eb8](https://github.com/sfxcode/nuxt-ui-formkit/commit/aae7eb8))
- **e2e:** Pin how the editor behaves on a server-rendered page ([ec4ae0d](https://github.com/sfxcode/nuxt-ui-formkit/commit/ec4ae0d))
- **e2e:** Run SSR with the server and the browser 26 hours apart, and check dates ([9f89940](https://github.com/sfxcode/nuxt-ui-formkit/commit/9f89940))
- **e2e:** Check the composables and per-request state on the server ([56050aa](https://github.com/sfxcode/nuxt-ui-formkit/commit/56050aa))
- **e2e:** Load every playground route under SSR ([82eb8c1](https://github.com/sfxcode/nuxt-ui-formkit/commit/82eb8c1))
- Fail when src/runtime touches a browser global where a server render can run it ([93a84ee](https://github.com/sfxcode/nuxt-ui-formkit/commit/93a84ee))

### 🎨 Styles

- **test:** Use a non-capturing group in the plugin registration scan ([4826ca2](https://github.com/sfxcode/nuxt-ui-formkit/commit/4826ca2))

### ❤️ Contributors

- Sfxcode <tom@sfxcode.com>

## v1.3.8

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.7...v1.3.8)

### 🚀 Enhancements

- **useFormKitForm:** Add isDirty state ([6c8dce0](https://github.com/sfxcode/nuxt-ui-formkit/commit/6c8dce0))
- **FUDataEdit:** Add autosave and dirtyBehavior props, export createAutosavePlugin ([a18279d](https://github.com/sfxcode/nuxt-ui-formkit/commit/a18279d))
- **useFormKitOverlay:** Add opt-in confirmDiscard for unsaved edits ([1b11893](https://github.com/sfxcode/nuxt-ui-formkit/commit/1b11893))

### 🩹 Fixes

- **plugins:** Remove dead addNuxtLabelPlugin and limit asterisk plugin to input definitions ([8a4ea09](https://github.com/sfxcode/nuxt-ui-formkit/commit/8a4ea09))
- **FUInputRating:** Narrow step type to the values UInputRating accepts ([c1f2b96](https://github.com/sfxcode/nuxt-ui-formkit/commit/c1f2b96))
- **autosave:** Strip internal slots key, mark restored drafts dirty, don't re-save a submitted draft ([66d5e27](https://github.com/sfxcode/nuxt-ui-formkit/commit/66d5e27))
- **FUColorPicker:** Reveal validation when a pointer interaction ends ([6606c6f](https://github.com/sfxcode/nuxt-ui-formkit/commit/6606c6f))

### 💅 Refactors

- **tests:** Add shared settle/settleAndWait helpers ([153cb26](https://github.com/sfxcode/nuxt-ui-formkit/commit/153cb26))

### 📖 Documentation

- Document isDirty, autosave, dirtyBehavior and confirmDiscard ([4215d5f](https://github.com/sfxcode/nuxt-ui-formkit/commit/4215d5f))
- **playground:** Add dedicated autosave demo page ([225af8b](https://github.com/sfxcode/nuxt-ui-formkit/commit/225af8b))
- Fix version requirements, @formkit/nuxt setup, color picker and select descriptions ([47a80a3](https://github.com/sfxcode/nuxt-ui-formkit/commit/47a80a3))
- Add Known Limitations page ([fabf22c](https://github.com/sfxcode/nuxt-ui-formkit/commit/fabf22c))
- Color picker blur behavior is now wired (pointer release) ([6e4a534](https://github.com/sfxcode/nuxt-ui-formkit/commit/6e4a534))

### 🏡 Chore

- Update Nuxt UI version to 4.12.0 in footer ([b78679b](https://github.com/sfxcode/nuxt-ui-formkit/commit/b78679b))
- **playground:** Drop inert formkitNuxtUi config key ([edbff0d](https://github.com/sfxcode/nuxt-ui-formkit/commit/edbff0d))

### ❤️ Contributors

- Sfxcode <tom@sfxcode.com>

## v1.3.7

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.6...v1.3.7)

### 🏡 Chore

- **ci:** Update GitHub Actions to latest pinned versions ([#1](https://github.com/sfxcode/nuxt-ui-formkit/pull/1))
- **tests:** Refactor wait function usage in test files and add a dedicated wait utility ([a9f7480](https://github.com/sfxcode/nuxt-ui-formkit/commit/a9f7480))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))
- Tom ([@sfxcode](https://github.com/sfxcode))

## v1.3.6

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.5...v1.3.6)

## v1.3.5

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.4...v1.3.5)

### 🩹 Fixes

- **config:** Update package import and version reference ([d53617f](https://github.com/sfxcode/nuxt-ui-formkit/commit/d53617f))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.3.4

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.3...v1.3.4)

### 📖 Documentation

- **overlay:** Clarify behavior of edit() and auto() regarding promise resolution ([a6bec3f](https://github.com/sfxcode/nuxt-ui-formkit/commit/a6bec3f))

### 🏡 Chore

- Update dependencies to latest versions ([4557bd9](https://github.com/sfxcode/nuxt-ui-formkit/commit/4557bd9))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.3.3

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.2...v1.3.3)

### 🩹 Fixes

- **blur:** Wire real DOM blur on FUSelect, FUSelectMenu, and FUSlider ([69b3e8e](https://github.com/sfxcode/nuxt-ui-formkit/commit/69b3e8e))

### 🏡 Chore

- Update dependencies to latest versions ([ccc4471](https://github.com/sfxcode/nuxt-ui-formkit/commit/ccc4471))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.3.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.1...v1.3.2)

## v1.3.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.3.0...v1.3.1)

### 📖 Documentation

- Add useFormKitEditor/useFormKitEditorSchema documentation ([45299a3](https://github.com/sfxcode/nuxt-ui-formkit/commit/45299a3))

### 🏡 Chore

- Update release script to use patch versioning for changelogen ([cdde3f6](https://github.com/sfxcode/nuxt-ui-formkit/commit/cdde3f6))
- Update dependencies to latest versions ([c2d9fbd](https://github.com/sfxcode/nuxt-ui-formkit/commit/c2d9fbd))
- Update Nuxt UI version to 4.11.0 in footer ([52b0187](https://github.com/sfxcode/nuxt-ui-formkit/commit/52b0187))
- Update @codemirror/state, @codemirror/view, @iconify-json/lucide, @iconify-json/simple-icons, and zod to latest versions ([fe0057f](https://github.com/sfxcode/nuxt-ui-formkit/commit/fe0057f))
- Update @nuxt/devtools to version 4.0.0-alpha.16 and related dependencies ([2b33a88](https://github.com/sfxcode/nuxt-ui-formkit/commit/2b33a88))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.3.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.12...v1.3.0)

### 🚀 Enhancements

- Implement input editor and schema for FormKit properties ([71922d5](https://github.com/sfxcode/nuxt-ui-formkit/commit/71922d5))
- Add input editor component for FormKit properties ([c8206f2](https://github.com/sfxcode/nuxt-ui-formkit/commit/c8206f2))
- Implement form builder component with drag-and-drop field templates ([82758cd](https://github.com/sfxcode/nuxt-ui-formkit/commit/82758cd))
- Add Input Editor and Form Builder links to navigation ([19d9f6c](https://github.com/sfxcode/nuxt-ui-formkit/commit/19d9f6c))
- Enhance USelect and USelectMenu components with responsive width adjustments ([234e753](https://github.com/sfxcode/nuxt-ui-formkit/commit/234e753))
- Implement structured field editor for FormKit properties with sync capabilities ([87da8d3](https://github.com/sfxcode/nuxt-ui-formkit/commit/87da8d3))
- Rename input editor functions to align with FormKit naming conventions ([7511e9d](https://github.com/sfxcode/nuxt-ui-formkit/commit/7511e9d))

### 🩹 Fixes

- Prevent FUDataEdit's default submit button from showing in form builder ([b0956e4](https://github.com/sfxcode/nuxt-ui-formkit/commit/b0956e4))
- Make Input Editor's $get() ids unique per mount to avoid registry races ([08f8540](https://github.com/sfxcode/nuxt-ui-formkit/commit/08f8540))
- Force h3Version 1 in vitest Nuxt environment to avoid unsafe h3-next import ([20079a6](https://github.com/sfxcode/nuxt-ui-formkit/commit/20079a6))

### 🏡 Chore

- Update release script to use minor versioning for changelogen ([c524640](https://github.com/sfxcode/nuxt-ui-formkit/commit/c524640))
- Update sass-embedded to version 1.102.0 ([82db2c4](https://github.com/sfxcode/nuxt-ui-formkit/commit/82db2c4))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.12

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.11...v1.2.12)

### 🏡 Chore

- Update dependencies in package.json - nuxt 4.5.2 ([9e28682](https://github.com/sfxcode/nuxt-ui-formkit/commit/9e28682))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.11

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.10...v1.2.11)

### 🚀 Enhancements

- Add tooltip support to FUIcon component ([3a88cf6](https://github.com/sfxcode/nuxt-ui-formkit/commit/3a88cf6))
- Add tooltip support to output components ([82d6ca5](https://github.com/sfxcode/nuxt-ui-formkit/commit/82d6ca5))
- Add tooltip support for icons in output components ([5c4fd53](https://github.com/sfxcode/nuxt-ui-formkit/commit/5c4fd53))
- Add tests for tooltip support in FUIcon and FUOutputText components ([c41f984](https://github.com/sfxcode/nuxt-ui-formkit/commit/c41f984))
- Register UTooltip and UUser components in Nuxt plugin ([906d7f4](https://github.com/sfxcode/nuxt-ui-formkit/commit/906d7f4))
- Add icon tooltip support to output documentation and examples ([cc5cba1](https://github.com/sfxcode/nuxt-ui-formkit/commit/cc5cba1))

### 🏡 Chore

- Update dependencies in package.json ([ef2170a](https://github.com/sfxcode/nuxt-ui-formkit/commit/ef2170a))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.10

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.9...v1.2.10)

### 🚀 Enhancements

- Rename examples to samples, add missing samples, fix links ([151e7e8](https://github.com/sfxcode/nuxt-ui-formkit/commit/151e7e8))

### 🏡 Chore

- Update dependencies ([6ae814b](https://github.com/sfxcode/nuxt-ui-formkit/commit/6ae814b))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.9

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.8...v1.2.9)

### 🚀 Enhancements

- Add Progress, Rating, User, and Badge output components ([042a9b5](https://github.com/sfxcode/nuxt-ui-formkit/commit/042a9b5))

### 🩹 Fixes

- Use Nuxt UI semantic tokens in output components for dark mode ([123154b](https://github.com/sfxcode/nuxt-ui-formkit/commit/123154b))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.8

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.7...v1.2.8)

### 🏡 Chore

- Update Nuxt packages and dependencies to latest versions -  4.5.0 ([a1c4b7b](https://github.com/sfxcode/nuxt-ui-formkit/commit/a1c4b7b))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.7

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.6...v1.2.7)

### 🚀 Enhancements

- Add nuxtUIInputRating/FUInputRating.vue for star-based rating input ([12fd5cb](https://github.com/sfxcode/nuxt-ui-formkit/commit/12fd5cb))

### 🏡 Chore

- Update dependencies to latest versions ([6ea834d](https://github.com/sfxcode/nuxt-ui-formkit/commit/6ea834d))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.6

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.5...v1.2.6)

### 🚀 Enhancements

- Infer FUAutoForm schema from a list of sample records ([8cd9a32](https://github.com/sfxcode/nuxt-ui-formkit/commit/8cd9a32))
- Add nuxtUITree/FUTree.vue for hierarchical selection ([35aae58](https://github.com/sfxcode/nuxt-ui-formkit/commit/35aae58))

### 🩹 Fixes

- Forward the FormKit field name via context.node.name, not context.name ([ea7515b](https://github.com/sfxcode/nuxt-ui-formkit/commit/ea7515b))

### 📖 Documentation

- Add cross-field validation example to standard-schema page ([b68d3c7](https://github.com/sfxcode/nuxt-ui-formkit/commit/b68d3c7))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.5

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.4...v1.2.5)

### 🩹 Fixes

- Resolve all vue-tsc type errors across root and playground ([1a959d6](https://github.com/sfxcode/nuxt-ui-formkit/commit/1a959d6))
- Forward the ui prop to Nuxt UI theming across all Input and Output components ([18a55f2](https://github.com/sfxcode/nuxt-ui-formkit/commit/18a55f2))
- Correct stale type-registration whitelist exceptions ([835458f](https://github.com/sfxcode/nuxt-ui-formkit/commit/835458f))

### 🏡 Chore

- Pin typescript to ~6.0.3 ([b5c3fcd](https://github.com/sfxcode/nuxt-ui-formkit/commit/b5c3fcd))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.4

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.3...v1.2.4)

### 🚀 Enhancements

- Add useFormKitOverlay composable for promise-based overlay forms ([b2fe439](https://github.com/sfxcode/nuxt-ui-formkit/commit/b2fe439))

### 🩹 Fixes

- Wire a real DOM blur event to FormKit's validationVisibility across all inputs ([8a45ddd](https://github.com/sfxcode/nuxt-ui-formkit/commit/8a45ddd))

### 🏡 Chore

- Ignore .obsidian and add a formkit-actions playground utility class ([4d4772a](https://github.com/sfxcode/nuxt-ui-formkit/commit/4d4772a))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.3

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.2...v1.2.3)

### 🚀 Enhancements

- Add Standard Schema validation bridge for FormKit forms ([869d39e](https://github.com/sfxcode/nuxt-ui-formkit/commit/869d39e))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.1...v1.2.2)

### 🚀 Enhancements

- Extract useFormKitRepeater composable, fix value sync, add min/max validation and nested support ([effc3bf](https://github.com/sfxcode/nuxt-ui-formkit/commit/effc3bf))
- Add nuxtUIMultiStep/nuxtUIStep multi-step form inputs ([a0ca090](https://github.com/sfxcode/nuxt-ui-formkit/commit/a0ca090))
- Add useFormKitForm composable and createNuxtUiFormkitConfig helper ([e050c8d](https://github.com/sfxcode/nuxt-ui-formkit/commit/e050c8d))
- Add FUAutoForm component for schema-free forms ([8e5f9b2](https://github.com/sfxcode/nuxt-ui-formkit/commit/8e5f9b2))
- Infer CalendarDate values and Zod schemas in FUAutoForm ([c0c4ac4](https://github.com/sfxcode/nuxt-ui-formkit/commit/c0c4ac4))
- Enable clone/delete and right-align buttons on inferred repeaters ([2c7c48b](https://github.com/sfxcode/nuxt-ui-formkit/commit/2c7c48b))

### ✅ Tests

- Add FormKit registration, mount, and value-binding regression coverage ([1d1e4d5](https://github.com/sfxcode/nuxt-ui-formkit/commit/1d1e4d5))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.2.0...v1.2.1)

### 🚀 Enhancements

- Add valueType prop to nuxtUIInputDate and nuxtUICalendar for JS Date/ISO string support ([f1ffb93](https://github.com/sfxcode/nuxt-ui-formkit/commit/f1ffb93))

### 🩹 Fixes

- Resolve current/endDate conditional in job-application repeater ([d3cfd47](https://github.com/sfxcode/nuxt-ui-formkit/commit/d3cfd47))
- Adjust repeater settings and reorder "currently working here" field ([7bf7b5a](https://github.com/sfxcode/nuxt-ui-formkit/commit/7bf7b5a))

### 📖 Documentation

- Fix stale component counts and missing example links ([ab035a1](https://github.com/sfxcode/nuxt-ui-formkit/commit/ab035a1))

### 🏡 Chore

- Update release script to default to patch version bumps ([7adae51](https://github.com/sfxcode/nuxt-ui-formkit/commit/7adae51))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.2.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.1.1...v1.2.0)

### 🚀 Enhancements

- Add Calendar, FileUpload, and Editor as FormKit input components ([45a2c11](https://github.com/sfxcode/nuxt-ui-formkit/commit/45a2c11))
- Listbox transfer drag-and-drop, live sample forms, and repeater value binding fix ([4e5ffed](https://github.com/sfxcode/nuxt-ui-formkit/commit/4e5ffed))

### 🏡 Chore

- Update dependencies, align pnpm config settings, and clean up .npmrc file ([f4b8078](https://github.com/sfxcode/nuxt-ui-formkit/commit/f4b8078))
- Update release script to use minor version bumps ([1218b4f](https://github.com/sfxcode/nuxt-ui-formkit/commit/1218b4f))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.1.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.1.0...v1.1.1)

### 🏡 Chore

- Update release script to use patch version bumps ([beab8b4](https://github.com/sfxcode/nuxt-ui-formkit/commit/beab8b4))
- Clean up unused list tags in repeater component docs ([1090c29](https://github.com/sfxcode/nuxt-ui-formkit/commit/1090c29))
- Remove vue-i18n peer dependency and refactor translation handling in FUOutputText component ([e3af0f1](https://github.com/sfxcode/nuxt-ui-formkit/commit/e3af0f1))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.1.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.7...v1.1.0)

### 🚀 Enhancements

- Add support for configurable true/false values in FUCheckbox component ([e749559](https://github.com/sfxcode/nuxt-ui-formkit/commit/e749559))
- Add new props (content, mode, by, open) to FUInputMenu component ([6903e11](https://github.com/sfxcode/nuxt-ui-formkit/commit/6903e11))
- Add locale prop and readonly attribute to FUInputNumber component ([3eb9b78](https://github.com/sfxcode/nuxt-ui-formkit/commit/3eb9b78))
- Add color prop to FUListbox component for customizable styles ([175ab63](https://github.com/sfxcode/nuxt-ui-formkit/commit/175ab63))
- Add separator and type props to FUPinInput component for enhanced input customization ([502c5d6](https://github.com/sfxcode/nuxt-ui-formkit/commit/502c5d6))
- Add content prop to FUSelect component for greater customization ([5571d5c](https://github.com/sfxcode/nuxt-ui-formkit/commit/5571d5c))
- Add content and by props to FUSelectMenu component for improved customization ([7bf671c](https://github.com/sfxcode/nuxt-ui-formkit/commit/7bf671c))
- Add trueValue and falseValue props to FUSwitch component for enhanced configuration ([e5155ca](https://github.com/sfxcode/nuxt-ui-formkit/commit/e5155ca))
- Extend input definitions with additional props for greater customization ([933e3d8](https://github.com/sfxcode/nuxt-ui-formkit/commit/933e3d8))
- Add i18n support to FUOutputText component and update dependencies for vue-i18n integration ([c652402](https://github.com/sfxcode/nuxt-ui-formkit/commit/c652402))
- Document key props for input components to enhance developer guidance ([588c350](https://github.com/sfxcode/nuxt-ui-formkit/commit/588c350))
- Document outputType prop and supported values for enhanced rendering options in outputs ([fe43ec4](https://github.com/sfxcode/nuxt-ui-formkit/commit/fe43ec4))
- Add Nuxt UI references to input component documentation for easier cross-referencing ([c84d169](https://github.com/sfxcode/nuxt-ui-formkit/commit/c84d169))

### 🩹 Fixes

- Rename "delimiters" prop to "delimiter" in FUInputTags component to align with context references ([7478865](https://github.com/sfxcode/nuxt-ui-formkit/commit/7478865))

### 🏡 Chore

- Update pnpm-lock.yaml with dependency updates, including @formkit and @nuxt versions ([5ab2a39](https://github.com/sfxcode/nuxt-ui-formkit/commit/5ab2a39))
- Update release script to use minor version bumps ([da5ab80](https://github.com/sfxcode/nuxt-ui-formkit/commit/da5ab80))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.7

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.6...v1.0.7)

### 🚀 Enhancements

- Enhance FUDataDebug component with improved header and collapsible content ([e4bea3c](https://github.com/sfxcode/nuxt-ui-formkit/commit/e4bea3c))
- Implement drag-and-drop functionality for repeater component with visual feedback ([f611efc](https://github.com/sfxcode/nuxt-ui-formkit/commit/f611efc))

### 🩹 Fixes

- Update debug headers in FUDataEdit and FUDataView components for clarity ([e396df5](https://github.com/sfxcode/nuxt-ui-formkit/commit/e396df5))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.6

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.5...v1.0.6)

### 🚀 Enhancements

- Add min/max item constraints to repeater component for improved user experience ([4ebb812](https://github.com/sfxcode/nuxt-ui-formkit/commit/4ebb812))
- Add min/max item constraints to repeater documentation for enhanced user guidance ([88d1ed7](https://github.com/sfxcode/nuxt-ui-formkit/commit/88d1ed7))

### 🩹 Fixes

- Downgrade nuxt dependency version to ^4.2.2 in pnpm-lock.yaml ([328d590](https://github.com/sfxcode/nuxt-ui-formkit/commit/328d590))
- Improve button component logic with dynamic disabled states and enhance array handling in repeater ([1ed3a40](https://github.com/sfxcode/nuxt-ui-formkit/commit/1ed3a40))
- Downgrade nuxt dependencies to version 4.4.6 for compatibility ([44f54d5](https://github.com/sfxcode/nuxt-ui-formkit/commit/44f54d5))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.5

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.4...v1.0.5)

### 🚀 Enhancements

- Add playground component with JSON schema editor and update app navigation ([b7512a8](https://github.com/sfxcode/nuxt-ui-formkit/commit/b7512a8))

### 🩹 Fixes

- Update base URL and sitemap hostname for deployment ([51c56df](https://github.com/sfxcode/nuxt-ui-formkit/commit/51c56df))
- Update base URL for deployment ([5f44cc8](https://github.com/sfxcode/nuxt-ui-formkit/commit/5f44cc8))
- Update base URL for deployment ([88cae2c](https://github.com/sfxcode/nuxt-ui-formkit/commit/88cae2c))
- Update dependencies to latest versions ([593865d](https://github.com/sfxcode/nuxt-ui-formkit/commit/593865d))
- Update @nuxt/devtools to version 4.0.0-alpha.7 ([9cb0cab](https://github.com/sfxcode/nuxt-ui-formkit/commit/9cb0cab))
- Enhance form data handling with reactive watchers ([3a27829](https://github.com/sfxcode/nuxt-ui-formkit/commit/3a27829))

### 📖 Documentation

- Update navigation links and add version from package.json ([73ca8ab](https://github.com/sfxcode/nuxt-ui-formkit/commit/73ca8ab))
- Add logo SVG for application branding ([e0884f3](https://github.com/sfxcode/nuxt-ui-formkit/commit/e0884f3))

### 🏡 Chore

- Update dependencies in package.json ([b9b947b](https://github.com/sfxcode/nuxt-ui-formkit/commit/b9b947b))
- Update @vue/compiler-dom to version 3.5.35 and @vue/shared to version 3.5.35 ([3a32534](https://github.com/sfxcode/nuxt-ui-formkit/commit/3a32534))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.4

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.3...v1.0.4)

### 🚀 Enhancements

- Add Netlify configuration and SPA fallback for client-side routing ([44cb466](https://github.com/sfxcode/nuxt-ui-formkit/commit/44cb466))
- Add Netlify configuration and SPA fallback for client-side routing ([eaa6eab](https://github.com/sfxcode/nuxt-ui-formkit/commit/eaa6eab))
- Add GitHub Pages deployment guide and update nuxt.config.ts for static site generation ([fd8ae4a](https://github.com/sfxcode/nuxt-ui-formkit/commit/fd8ae4a))
- Add VitePress documentation structure with custom components and styles ([b6c7f0b](https://github.com/sfxcode/nuxt-ui-formkit/commit/b6c7f0b))
- Ignore VitePress build and cache directories in ESLint configuration ([4a6b820](https://github.com/sfxcode/nuxt-ui-formkit/commit/4a6b820))
- Add VitePress commands and update dependencies in package.json ([6cd2e76](https://github.com/sfxcode/nuxt-ui-formkit/commit/6cd2e76))
- Add playground package to pnpm workspace configuration ([a27d228](https://github.com/sfxcode/nuxt-ui-formkit/commit/a27d228))

### 🩹 Fixes

- Update Netlify publish path to point to 'playground/dist' ([3a08cfc](https://github.com/sfxcode/nuxt-ui-formkit/commit/3a08cfc))

### 💅 Refactors

- Clean up repeater-sample.vue and plugin.ts by removing unused imports ([3ea9e9a](https://github.com/sfxcode/nuxt-ui-formkit/commit/3ea9e9a))
- Clean up repeater-sample.vue and plugin.ts by removing unused imports ([7f7315b](https://github.com/sfxcode/nuxt-ui-formkit/commit/7f7315b))

### 🏡 Chore

- Remove packageManager field from package.json ([3f5c111](https://github.com/sfxcode/nuxt-ui-formkit/commit/3f5c111))
- Remove packageManager field from package.json ([65d5a76](https://github.com/sfxcode/nuxt-ui-formkit/commit/65d5a76))
- Update dependencies in package.json ([c8b9057](https://github.com/sfxcode/nuxt-ui-formkit/commit/c8b9057))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.3

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.2...v1.0.3)

### 🚀 Enhancements

- Update repeater component with improved default values and internal class handling ([4085e06](https://github.com/sfxcode/nuxt-ui-formkit/commit/4085e06))
- Update repeater sample component with modified default values and improved list structure ([082a8ef](https://github.com/sfxcode/nuxt-ui-formkit/commit/082a8ef))
- Enhance repeater component with new input handling and improved list structure ([ca4a56c](https://github.com/sfxcode/nuxt-ui-formkit/commit/ca4a56c))
- Add initial project setup for documentation with configuration files and example components ([7368a6e](https://github.com/sfxcode/nuxt-ui-formkit/commit/7368a6e))
- Update README with repeater component details and enhance composables section ([6330e57](https://github.com/sfxcode/nuxt-ui-formkit/commit/6330e57))

### 🏡 Chore

- Update dependencies to latest versions in package.json ([e5f41ca](https://github.com/sfxcode/nuxt-ui-formkit/commit/e5f41ca))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v1.0.1...v1.0.2)

### 🚀 Enhancements

- Add comprehensive forms for checkout, contact, event registration, job application, and user profile as real world examples ([d3d5e12](https://github.com/sfxcode/nuxt-ui-formkit/commit/d3d5e12))
- Enhance repeater component with improved button handling and dynamic sizing ([d79b194](https://github.com/sfxcode/nuxt-ui-formkit/commit/d79b194))
- Update repeater sample component with enhanced button configurations and dynamic class assignments ([43a8e04](https://github.com/sfxcode/nuxt-ui-formkit/commit/43a8e04))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v1.0.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.11.0...v1.0.1)

### 🚀 Enhancements

- Add nuxtUIRepeaterDefinition for dynamic list handling in forms - no more need for useFormKitRepeater.ts - all is handled in the repeater directly ([94626c4](https://github.com/sfxcode/nuxt-ui-formkit/commit/94626c4))
- Enhance repeater functionality in repeater-sample.vue - replace useFormKitRepeater with nuxtUIRepeater for improved dynamic list management ([c9695bd](https://github.com/sfxcode/nuxt-ui-formkit/commit/c9695bd))

### 🩹 Fixes

- Simplify class handling in addElementsInOuterDiv function ([b5361db](https://github.com/sfxcode/nuxt-ui-formkit/commit/b5361db))

### 💅 Refactors

- Improve type safety in repeater context methods by specifying FormKitNode type ([b1f1fca](https://github.com/sfxcode/nuxt-ui-formkit/commit/b1f1fca))
- Enhance type safety in addRepeaterHandler by replacing 'any' with 'unknown' in swapElements and related functions ([7d6cb95](https://github.com/sfxcode/nuxt-ui-formkit/commit/7d6cb95))
- Remove default class names from FormKit elements in useFormKitSchema tests ([d646f6b](https://github.com/sfxcode/nuxt-ui-formkit/commit/d646f6b))

### 🏡 Chore

- Update version to 1.0.0 and adjust release script for patch versioning ([bca1e72](https://github.com/sfxcode/nuxt-ui-formkit/commit/bca1e72))
- Update package manager to pnpm@11.0.9 and add pnpm workspace configuration ([17b3698](https://github.com/sfxcode/nuxt-ui-formkit/commit/17b3698))
- Remove unused dependencies from Vite configuration in nuxt.config.ts ([c6df915](https://github.com/sfxcode/nuxt-ui-formkit/commit/c6df915))
- Remove example from test ([f92a57e](https://github.com/sfxcode/nuxt-ui-formkit/commit/f92a57e))
- Remove example from test ([c468e5d](https://github.com/sfxcode/nuxt-ui-formkit/commit/c468e5d))
- Update dependencies in package.json and pnpm-lock.yaml ([b3b24c0](https://github.com/sfxcode/nuxt-ui-formkit/commit/b3b24c0))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.11.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.10.0...v0.11.0)

### 🚀 Enhancements

- Enable experimental viteEnvironmentApi in nuxt.config.ts - fixes problem with actual nuxt 4.4.4 version and ssr: false ([3713c89](https://github.com/sfxcode/nuxt-ui-formkit/commit/3713c89))

### 🩹 Fixes

- Update project title in README for clarity ([ffd5764](https://github.com/sfxcode/nuxt-ui-formkit/commit/ffd5764))
- Clarify usage of nuxtUIListbox in README ([27e7599](https://github.com/sfxcode/nuxt-ui-formkit/commit/27e7599))
- Update dependencies in package.json for compatibility and improvements ([d0d3fd8](https://github.com/sfxcode/nuxt-ui-formkit/commit/d0d3fd8))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.10.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.9.2...v0.10.0)

### 🩹 Fixes

- Update release script to use major version bump for changelog ([1a05662](https://github.com/sfxcode/nuxt-ui-formkit/commit/1a05662))

### 🏡 Chore

- Add jobs section to CI configuration ([0d2f041](https://github.com/sfxcode/nuxt-ui-formkit/commit/0d2f041))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.9.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.9.1...v0.9.2)

### 🚀 Enhancements

- Enhance Listbox component with transfer mode and additional props ror transfer list ([1209fcb](https://github.com/sfxcode/nuxt-ui-formkit/commit/1209fcb))
- Add transfer mode to Listbox component with new schema and example ([a05446d](https://github.com/sfxcode/nuxt-ui-formkit/commit/a05446d))
- Update Listbox component documentation and add success styling ([25b0d05](https://github.com/sfxcode/nuxt-ui-formkit/commit/25b0d05))

### 🩹 Fixes

- Update footer to reflect Nuxt UI version 4.7.0 ([7932e54](https://github.com/sfxcode/nuxt-ui-formkit/commit/7932e54))

### 💅 Refactors

- Clean up Listbox component by removing debug data and updating types for transfer lists ([99066fa](https://github.com/sfxcode/nuxt-ui-formkit/commit/99066fa))

### 🏡 Chore

- Update dependencies and package manager version NuxtUI 4.7.0 ([ead6c64](https://github.com/sfxcode/nuxt-ui-formkit/commit/ead6c64))
- Add Vite optimization for FormKit dependencies in nuxt.config.ts ([ced8854](https://github.com/sfxcode/nuxt-ui-formkit/commit/ced8854))
- Add Listbox component and update input definitions ([0e6566b](https://github.com/sfxcode/nuxt-ui-formkit/commit/0e6566b))
- Add Listbox component with filtering, grouping, and multiple selection ([fca865a](https://github.com/sfxcode/nuxt-ui-formkit/commit/fca865a))
- Update CI configuration to remove lint job and upgrade Node.js version to 24 ([d3e4e55](https://github.com/sfxcode/nuxt-ui-formkit/commit/d3e4e55))
- Update release script to use minor versioning for changelogen ([2919f03](https://github.com/sfxcode/nuxt-ui-formkit/commit/2919f03))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.9.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.9.0...v0.9.1)

### 🏡 Chore

- Update CI configuration to use pnpm and latest action versions ([e458664](https://github.com/sfxcode/nuxt-ui-formkit/commit/e458664))
- Update release script to use patch versioning for changelogen ([917e050](https://github.com/sfxcode/nuxt-ui-formkit/commit/917e050))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.9.0

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.7...v0.9.0)

### 🏡 Chore

- Remove work in progress notice from README ([f2563bb](https://github.com/sfxcode/nuxt-ui-formkit/commit/f2563bb))
- Update release script and bump devDependencies to latest versions ([b693a16](https://github.com/sfxcode/nuxt-ui-formkit/commit/b693a16))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.8.7

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.6...v0.8.7)

### 🏡 Chore

- Update dependencies to latest versions ([6a06e01](https://github.com/sfxcode/nuxt-ui-formkit/commit/6a06e01))
- Update package manager to pnpm@10.33.0 ([e89039e](https://github.com/sfxcode/nuxt-ui-formkit/commit/e89039e))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.8.6

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.5...v0.8.6)

### 🏡 Chore

- Update package dependencies to latest versions - @nuxt/ui 4.6.0 ([39b82a1](https://github.com/sfxcode/nuxt-ui-formkit/commit/39b82a1))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.8.5

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.4...v0.8.5)

## v0.8.4

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.3...v0.8.4)

### 🚀 Enhancements

- Disable server-side rendering in nuxt configuration ([a2b9bba](https://github.com/sfxcode/nuxt-ui-formkit/commit/a2b9bba))

### 🏡 Chore

- Update package dependencies to latest versions ([184f1df](https://github.com/sfxcode/nuxt-ui-formkit/commit/184f1df))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.8.3

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.2...v0.8.3)

### 🚀 Enhancements

- Add default values to readonly and disabled time inputs ([edd316a](https://github.com/sfxcode/nuxt-ui-formkit/commit/edd316a))

### 🩹 Fixes

- Update checkbox group components with indicator prop ([1b83d1f](https://github.com/sfxcode/nuxt-ui-formkit/commit/1b83d1f))

### 🏡 Chore

- Add Netlify configuration file for build and redirects ([6cbf11b](https://github.com/sfxcode/nuxt-ui-formkit/commit/6cbf11b))
- Update Netlify build command to include preparation step ([e8aadc1](https://github.com/sfxcode/nuxt-ui-formkit/commit/e8aadc1))
- Update dependencies in package.json ([5b79a4c](https://github.com/sfxcode/nuxt-ui-formkit/commit/5b79a4c))

### ✅ Tests

- Add unit tests for useFormKitSchema, useFormKitInput, and useFormKitOutput ([11866ac](https://github.com/sfxcode/nuxt-ui-formkit/commit/11866ac))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.8.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.8.1...v0.8.2)

### 🏡 Chore

- Rename package to @sfxcode/nuxt-ui-formkit ([fd8bbb9](https://github.com/sfxcode/nuxt-ui-formkit/commit/fd8bbb9))
- Rename package to @sfxcode/nuxt-ui-formkit and update references ([53ef29b](https://github.com/sfxcode/nuxt-ui-formkit/commit/53ef29b))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.8.1

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.11...v0.8.1)

### 🏡 Chore

- Bump version to 0.8.0 and update release script for patch versioning ([e0e56c6](https://github.com/sfxcode/nuxt-ui-formkit/commit/e0e56c6))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.11

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.10...v0.7.11)

## v0.7.10

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.8...v0.7.10)

### 🚀 Enhancements

- Add FormKit repeater component for dynamic list management ([c63c6ca](https://github.com/sfxcode/nuxt-ui-formkit/commit/c63c6ca))
- Add UButton component for use in FormKit repeater ([4134b20](https://github.com/sfxcode/nuxt-ui-formkit/commit/4134b20))

### 💅 Refactors

- Update import paths and re-export definitions for better accessibility ([d35932f](https://github.com/sfxcode/nuxt-ui-formkit/commit/d35932f))
- Wrap FormKit components in div for improved structure ([f56cd1b](https://github.com/sfxcode/nuxt-ui-formkit/commit/f56cd1b))
- Wrap content in client-only component for improved rendering ([2dbe95e](https://github.com/sfxcode/nuxt-ui-formkit/commit/2dbe95e))
- Rename repeater component to repeater-sample for clarity ([920f648](https://github.com/sfxcode/nuxt-ui-formkit/commit/920f648))

### 🏡 Chore

- **release:** Bump version to 0.7.9 ([c132ed0](https://github.com/sfxcode/nuxt-ui-formkit/commit/c132ed0))
- Update release script to use minor versioning for changelogen ([b1cd5a0](https://github.com/sfxcode/nuxt-ui-formkit/commit/b1cd5a0))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.8

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.7...v0.7.8)

### 💅 Refactors

- Update import paths and remove deprecated formkit configuration ([15bc4d0](https://github.com/sfxcode/nuxt-ui-formkit/commit/15bc4d0))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.7

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.6...v0.7.7)

### 💅 Refactors

- Update import paths and restructure definitions for better organization ([59a7614](https://github.com/sfxcode/nuxt-ui-formkit/commit/59a7614))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.6

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.5...v0.7.6)

### 🚀 Enhancements

- Add runtime definitions and plugins to package.json ([10e46d4](https://github.com/sfxcode/nuxt-ui-formkit/commit/10e46d4))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.5

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.4...v0.7.5)

### 🚀 Enhancements

- Enhance form components to support dynamic slot rendering with validSlotNames ([565f385](https://github.com/sfxcode/nuxt-ui-formkit/commit/565f385))
- Add runtime types and import paths to package.json ([f3b1d65](https://github.com/sfxcode/nuxt-ui-formkit/commit/f3b1d65))
- Add examples for FormKit usage without schema and slots in FormKit components ([06df146](https://github.com/sfxcode/nuxt-ui-formkit/commit/06df146))

### 📖 Documentation

- Add screenshot of FormKit Nuxt UI to README ([445894c](https://github.com/sfxcode/nuxt-ui-formkit/commit/445894c))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.4

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.3...v0.7.4)

### 🚀 Enhancements

- Normalize color input handling and improve hex validation in colorConverter ([8c4e870](https://github.com/sfxcode/nuxt-ui-formkit/commit/8c4e870))
- Implement output components schema and enhance data display in FUDataView ([2977a75](https://github.com/sfxcode/nuxt-ui-formkit/commit/2977a75))

### 🩹 Fixes

- Correct type check for Nuxt UI output components in addNuxtAsteriskPlugin ([ea93b24](https://github.com/sfxcode/nuxt-ui-formkit/commit/ea93b24))

### ✅ Tests

- Add comprehensive tests for color and duration conversion utilities ([f05e70d](https://github.com/sfxcode/nuxt-ui-formkit/commit/f05e70d))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.3

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.2...v0.7.3)

### 🚀 Enhancements

- Add support for multiple output types in FUOutputText component ([ef41a71](https://github.com/sfxcode/nuxt-ui-formkit/commit/ef41a71))
- Extend FormKitInputProps with additional Nuxt UI input and output components ([941f82b](https://github.com/sfxcode/nuxt-ui-formkit/commit/941f82b))
- Add Nuxt UI input and output components to FormKitInputProps to runtime index.ts ([9c6558a](https://github.com/sfxcode/nuxt-ui-formkit/commit/9c6558a))

### 🩹 Fixes

- Update icon class binding in FUIcon components ([9df6727](https://github.com/sfxcode/nuxt-ui-formkit/commit/9df6727))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.2

[compare changes](https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.7.1...v0.7.2)

### 🩹 Fixes

- Update release script to publish with public access ([f61946a](https://github.com/sfxcode/nuxt-ui-formkit/commit/f61946a))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## v0.7.1


### 🚀 Enhancements

- Initialize Nuxt module with basic setup and configuration ([69c7991](https://github.com/sfxcode/nuxt-ui-formkit/commit/69c7991))
- Update package.json for FormKit integration and bump @nuxt/test-utils version ([8a79a1f](https://github.com/sfxcode/nuxt-ui-formkit/commit/8a79a1f))
- Update nuxt.config.ts to include myModule and fix modules syntax ([c8e9bc6](https://github.com/sfxcode/nuxt-ui-formkit/commit/c8e9bc6))
- Add @formkit/nuxt dependency to package.json and update pnpm-lock.yaml ([1283fbc](https://github.com/sfxcode/nuxt-ui-formkit/commit/1283fbc))
- Rename module to nuxt-ui-formkit and update compatibility for Nuxt 4.0.0 ([594f706](https://github.com/sfxcode/nuxt-ui-formkit/commit/594f706))
- Add @nuxt/ui dependency to package.json ([1c194c9](https://github.com/sfxcode/nuxt-ui-formkit/commit/1c194c9))
- Add initial app structure with Nuxt UI components and configuration ([8c82a8e](https://github.com/sfxcode/nuxt-ui-formkit/commit/8c82a8e))
- Add @iconify-json/lucide and @iconify-json/simple-icons dependencies to package.json and update pnpm-lock.yaml ([0ffbd2d](https://github.com/sfxcode/nuxt-ui-formkit/commit/0ffbd2d))
- Update links and structure in app.vue and index.vue for FormKit Nuxt UI ([ae0c826](https://github.com/sfxcode/nuxt-ui-formkit/commit/ae0c826))
- Implement Nuxt UI components and configuration for FormKit integration ([0137028](https://github.com/sfxcode/nuxt-ui-formkit/commit/0137028))
- Enhance input and textarea components with new configurations and styles ([529c8ef](https://github.com/sfxcode/nuxt-ui-formkit/commit/529c8ef))
- Add new FormKit components (FUCheckbox, FUSelect) and enhance existing inputs with additional props and styles ([d212815](https://github.com/sfxcode/nuxt-ui-formkit/commit/d212815))
- Add output definitions for boolean, date, and text types ([c9e230a](https://github.com/sfxcode/nuxt-ui-formkit/commit/c9e230a))
- Add event handler for data saved in index.vue ([904cc7a](https://github.com/sfxcode/nuxt-ui-formkit/commit/904cc7a))
- Add checkbox component with various configurations and states ([b5e10cf](https://github.com/sfxcode/nuxt-ui-formkit/commit/b5e10cf))
- Update component configurations and improve input handling ([48424b7](https://github.com/sfxcode/nuxt-ui-formkit/commit/48424b7))
- Enhance FUCheckbox component with additional props and improved handling ([39025b8](https://github.com/sfxcode/nuxt-ui-formkit/commit/39025b8))
- Update input component definitions with additional props and improved handling ([1fa7d98](https://github.com/sfxcode/nuxt-ui-formkit/commit/1fa7d98))
- Enhance checkbox and input components with additional props and improved configurations ([a27e08e](https://github.com/sfxcode/nuxt-ui-formkit/commit/a27e08e))
- Add ui prop to FUInput component for enhanced customization ([90b60ba](https://github.com/sfxcode/nuxt-ui-formkit/commit/90b60ba))
- Add ui prop to nuxtUIInputDefinition for enhanced customization ([cd35b19](https://github.com/sfxcode/nuxt-ui-formkit/commit/cd35b19))
- Enhance FUInputDate component with additional props for improved customization ([454c90f](https://github.com/sfxcode/nuxt-ui-formkit/commit/454c90f))
- Enhance input date component with additional props for improved functionality and customization ([1505d64](https://github.com/sfxcode/nuxt-ui-formkit/commit/1505d64))
- Update input menu component with new props for enhanced functionality and customization ([20b947b](https://github.com/sfxcode/nuxt-ui-formkit/commit/20b947b))
- Enhance FUInput, FUInputMenu, and FUInputTags components with new props for improved customization and functionality ([c52d46e](https://github.com/sfxcode/nuxt-ui-formkit/commit/c52d46e))
- Enhance input tags and time components with new props for improved customization and functionality ([acb593d](https://github.com/sfxcode/nuxt-ui-formkit/commit/acb593d))
- Enhance pin input component with new props for autofocus, highlight, and fixed positioning ([ceb5599](https://github.com/sfxcode/nuxt-ui-formkit/commit/ceb5599))
- Update radio group and checkbox components with new props for improved customization and flexibility ([e0fa636](https://github.com/sfxcode/nuxt-ui-formkit/commit/e0fa636))
- Enhance select component with new props for autofocus, arrow icon, highlight, and fixed positioning ([294f58f](https://github.com/sfxcode/nuxt-ui-formkit/commit/294f58f))
- Enhance slider component with new props for inverted direction and minimum steps between thumbs ([552fbaf](https://github.com/sfxcode/nuxt-ui-formkit/commit/552fbaf))
- Enhance switch component with new props for checked and unchecked icons ([0344de3](https://github.com/sfxcode/nuxt-ui-formkit/commit/0344de3))
- Enhance textarea component with new props for fixed positioning and autoresize delay ([f14f361](https://github.com/sfxcode/nuxt-ui-formkit/commit/f14f361))
- Enhance textarea component with new props for fixed positioning and autoresize delay ([5ad83c2](https://github.com/sfxcode/nuxt-ui-formkit/commit/5ad83c2))
- Add output link component and enhance select menu with search input and fixed positioning ([95cda62](https://github.com/sfxcode/nuxt-ui-formkit/commit/95cda62))
- Add output link component and enhance select menu with search input and fixed positioning ([8ead6ab](https://github.com/sfxcode/nuxt-ui-formkit/commit/8ead6ab))
- Enhance output components with icon props and click handlers ([c85e056](https://github.com/sfxcode/nuxt-ui-formkit/commit/c85e056))
- Enhance output components with icon props and click handlers ([e72e1f5](https://github.com/sfxcode/nuxt-ui-formkit/commit/e72e1f5))
- Add badge list type to output list component and update schema references ([3f27f6b](https://github.com/sfxcode/nuxt-ui-formkit/commit/3f27f6b))
- Add InputNumber component with extensive configuration options and examples ([ceff63b](https://github.com/sfxcode/nuxt-ui-formkit/commit/ceff63b))
- Add InputNumber and OutputList components to app navigation ([af47fc0](https://github.com/sfxcode/nuxt-ui-formkit/commit/af47fc0))
- Add CHANGELOG.md to document project updates and version history ([d13780c](https://github.com/sfxcode/nuxt-ui-formkit/commit/d13780c))
- Add MIT License and update README with work in progress notice ([b9ff7da](https://github.com/sfxcode/nuxt-ui-formkit/commit/b9ff7da))
- Enhance useFormKitRepeater with type safety and improved data handling ([768fc90](https://github.com/sfxcode/nuxt-ui-formkit/commit/768fc90))
- Enhance type safety in FUInputTime, FUSelect, FUSelectMenu, and useFormKitSchema components ([94f9cb4](https://github.com/sfxcode/nuxt-ui-formkit/commit/94f9cb4))

### 🩹 Fixes

- Update formkit-label color for improved accessibility ([ad9fad1](https://github.com/sfxcode/nuxt-ui-formkit/commit/ad9fad1))
- Update release script to use patch versioning in changelogen ([a7fa010](https://github.com/sfxcode/nuxt-ui-formkit/commit/a7fa010))

### 💅 Refactors

- Rename 'items' to 'options' for consistency in select components ([594dee1](https://github.com/sfxcode/nuxt-ui-formkit/commit/594dee1))
- Remove unused import from FUDataEdit.vue and clean up module.ts ([48b89b8](https://github.com/sfxcode/nuxt-ui-formkit/commit/48b89b8))

### 🏡 Chore

- Update package dependencies to latest versions ([cd73273](https://github.com/sfxcode/nuxt-ui-formkit/commit/cd73273))
- Update package manager version and add @iconify-json/heroicons dependency ([328b8e7](https://github.com/sfxcode/nuxt-ui-formkit/commit/328b8e7))
- Update package manager version and add @iconify-json/heroicons dependency ([12783f3](https://github.com/sfxcode/nuxt-ui-formkit/commit/12783f3))
- Refactorings ([6a879d7](https://github.com/sfxcode/nuxt-ui-formkit/commit/6a879d7))
- Update devDependencies to latest versions ([b47a641](https://github.com/sfxcode/nuxt-ui-formkit/commit/b47a641))
- Update packageManager version to pnpm@10.30.1 ([20e238b](https://github.com/sfxcode/nuxt-ui-formkit/commit/20e238b))

### ❤️ Contributors

- Sfxcode ([@sfxcode](https://github.com/sfxcode))

## [0.7.0] - 2026-02-21

### Added

- **InputNumber Component**: New FormKit-wrapped UInputNumber component with:
  - Full Nuxt UI integration
  - Number formatting support (currency, percentage, decimals)
  - Increment/decrement buttons with customization
  - Min/max/step controls with step snapping
  - Horizontal and vertical orientations
  - Mouse wheel control options
  - Comprehensive sample page with 37 examples

- **OutputList Component**: Enhanced list display component with:
  - Badge list type using UBadge components
  - Space separator option
  - Multiple list formats (span, div, ul, ol, badge)
  - Various separators (comma, semicolon, pipe, dash, space)
  - Comprehensive sample page with examples

### Changed

- Renamed `tags` list type to `badge` in OutputList for better clarity
- Updated all component definitions to align with Nuxt UI 4.3.0 props
- Enhanced navigation menu with links to all sample pages

### Fixed

- ESLint formatting issues in component files
- Type compatibility between FormKit variants and UBadge variants

## [0.6.0] - 2024-12-XX

### Added

- Initial release with 15 input components
- 6 output components
- Form management components (FUDataEdit, FUDataView, FUDataDebug)
- Composables for form utilities
- TypeScript support
- SSR compatibility
- Auto-imports for components and composables

### Components

**Input Components:**
- Checkbox
- CheckboxGroup
- ColorPicker
- Input
- InputDate
- InputMenu
- InputTags
- InputTime
- PinInput
- RadioGroup
- Select
- SelectMenu
- Slider
- Switch
- Textarea

**Output Components:**
- OutputBoolean
- OutputDate
- OutputLink
- OutputList
- OutputNumber
- OutputText

**Form Components:**
- FUDataEdit
- FUDataView
- FUDataDebug

**Composables:**
- useFormKitInput
- useFormKitOutput
- useFormKitRepeater
- useFormKitSchema

[0.7.0]: https://github.com/sfxcode/nuxt-ui-formkit/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/sfxcode/nuxt-ui-formkit/releases/tag/v0.6.0

