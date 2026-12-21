/**
 * The strings this module renders itself, per language. They live under the `formkit` namespace of Nuxt UI's locale
 * messages (`messages.formkit.save`, like Nuxt UI's own `messages.modal.close`), so an app can add a language or
 * change a string with the same `defineLocale`/`extendLocale` it already uses for Nuxt UI:
 *
 *     extendLocale(es, { messages: { formkit: { save: 'Guardar' } } })
 */
export const formkitMessages = {
  en: {
    save: 'Save',
    cancel: 'Cancel',
    reset: 'Reset',
    discardPrompt: 'Discard unsaved changes?',
    keepEditing: 'Keep editing',
    discard: 'Discard',
    yes: 'Yes',
    no: 'No',
    noData: 'No data available',
    uploadFailed: 'Upload failed',
    addItem: 'Add Item',
    moveUp: 'Move up',
    moveDown: 'Move down',
    removeItem: 'Remove item',
    duplicateItem: 'Duplicate item',
    addItemBelow: 'Add item below',
    dragToReorder: 'Drag to reorder',
    dragHandleHint: 'Use the up and down arrow keys to reorder',
    movedTo: 'Moved to position {position} of {total}',
  },
  de: {
    save: 'Speichern',
    cancel: 'Abbrechen',
    reset: 'Zurücksetzen',
    discardPrompt: 'Ungespeicherte Änderungen verwerfen?',
    keepEditing: 'Weiter bearbeiten',
    discard: 'Verwerfen',
    yes: 'Ja',
    no: 'Nein',
    noData: 'Keine Daten vorhanden',
    uploadFailed: 'Upload fehlgeschlagen',
    addItem: 'Eintrag hinzufügen',
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    removeItem: 'Eintrag entfernen',
    duplicateItem: 'Eintrag duplizieren',
    addItemBelow: 'Eintrag darunter hinzufügen',
    dragToReorder: 'Zum Umsortieren ziehen',
    dragHandleHint: 'Mit den Pfeiltasten nach oben und unten umsortieren',
    movedTo: 'Auf Position {position} von {total} verschoben',
  },
  fr: {
    save: 'Enregistrer',
    cancel: 'Annuler',
    reset: 'Réinitialiser',
    discardPrompt: 'Abandonner les modifications non enregistrées ?',
    keepEditing: 'Continuer la modification',
    discard: 'Abandonner',
    yes: 'Oui',
    no: 'Non',
    noData: 'Aucune donnée disponible',
    uploadFailed: 'Échec du téléversement',
    addItem: 'Ajouter un élément',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    removeItem: 'Supprimer l\'élément',
    duplicateItem: 'Dupliquer l\'élément',
    addItemBelow: 'Ajouter un élément en dessous',
    dragToReorder: 'Glisser pour réordonner',
    dragHandleHint: 'Utilisez les flèches haut et bas pour réordonner',
    movedTo: 'Déplacé à la position {position} sur {total}',
  },
} as const

export type FormkitMessageKey = keyof typeof formkitMessages.en
