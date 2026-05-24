import { globalShortcut, BrowserWindow } from 'electron'

let registered = false

export function registerHotkey(mainWindow: BrowserWindow): boolean {
  if (registered) return true

  const success = globalShortcut.register('CommandOrControl+Shift+V', () => {
    if (mainWindow.isDestroyed()) return
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })

  if (success) {
    registered = true
  }

  return success
}

export function unregisterHotkey(): void {
  if (registered) {
    globalShortcut.unregister('CommandOrControl+Shift+V')
    registered = false
  }
}
