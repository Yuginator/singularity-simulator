// Slot-local rolling backup. A failed read never grants permission to overwrite.
function createSaveSlot(key, restore, storage = () => localStorage) {
  const backupKey = key + '.backup'
  let expected, backup, writable = false

  function decode(raw) {
    if (raw == null) return null
    try {
      const game = restore(JSON.parse(raw))
      if (!game || !Number.isInteger(game.week) || game.week < 1 ||
          !Number.isFinite(game.cash) || !Array.isArray(game.queue)) return null
      return game
    } catch {
      return null
    }
  }

  function load() {
    writable = false
    expected = backup = undefined
    try {
      expected = storage().getItem(key)
      const game = decode(expected)
      if (!game) {
        backup = storage().getItem(backupKey)
        const fallback = decode(backup)
        if (expected !== null || backup !== null) return {problem: 'invalid', fallback}
      }
      writable = true
      return {game}
    } catch {
      return {problem: 'unavailable'}
    }
  }

  function save(game) {
    if (!writable) return false
    try {
      const store = storage()
      // Don't overwrite a newer session from a stale tab.
      if (store.getItem(key) !== expected) {
        writable = false
        return false
      }
      const next = JSON.stringify(game)
      if (next === expected) return true
      if (expected !== null) store.setItem(backupKey, expected)
      store.setItem(key, next)
      expected = next
      return true
    } catch {
      return false
    }
  }

  // Only an explicit recovery choice can replace an unreadable slot.
  function recover(game) {
    if (writable || expected === undefined || backup === undefined) return false
    try {
      const store = storage()
      if (store.getItem(key) !== expected || store.getItem(backupKey) !== backup) return false
      const next = JSON.stringify(game)
      if (expected !== null) store.setItem(key + '.unreadable', expected)
      store.setItem(key, next)
      expected = next
      writable = true
      return true
    } catch {
      return false
    }
  }
  return {load, save, recover}
}
if (typeof module !== 'undefined') module.exports = createSaveSlot
