import { app } from 'electron'
import { writeFileSync, unlinkSync, existsSync } from 'fs'
import { join } from 'path'

const STARTUP_DIR = join(app.getPath('home'), 'AppData', 'Roaming', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup')
const LINK_NAME = '历史粘贴板.vbs'

export function getAutoStart(): boolean {
  return existsSync(join(STARTUP_DIR, LINK_NAME))
}

export function setAutoStart(enable: boolean): void {
  const linkPath = join(STARTUP_DIR, LINK_NAME)

  if (enable) {
    const projectDir = app.getAppPath()
    const batPath = projectDir.replace(/\\/g, '\\\\') + '\\\\start.bat'
    const vbsContent = `Set shell = CreateObject("WScript.Shell")
shell.Run "cmd /c ""${batPath}""", 0, False
`
    try {
      if (!existsSync(STARTUP_DIR)) {
        const { mkdirSync } = require('fs')
        mkdirSync(STARTUP_DIR, { recursive: true })
      }
      writeFileSync(linkPath, vbsContent, 'utf-8')
    } catch { /* ignore */ }
  } else {
    try { unlinkSync(linkPath) } catch { /* ignore */ }
  }
}
