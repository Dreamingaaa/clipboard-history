import { Tray, Menu, nativeImage, BrowserWindow } from 'electron'
import { join } from 'path'

let tray: Tray | null = null

function createTrayIcon(): nativeImage {
  // 用代码创建一个 16x16 蓝色剪贴板图标
  const size = 16
  const img = nativeImage.createEmpty()
  // 简单蓝色方块图标
  const canvas = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // 圆角矩形效果：边缘透明，中间蓝色
      const edge = 3
      const inRect = x >= edge && x < size - edge && y >= edge && y < size - edge
      const inInner = x >= edge + 1 && x < size - edge - 1 && y >= edge + 1 && y < size - edge - 1
      if (inInner) {
        canvas[i] = 74     // R
        canvas[i + 1] = 158  // G
        canvas[i + 2] = 255  // B
        canvas[i + 3] = 255  // A
      } else if (inRect) {
        canvas[i] = 74
        canvas[i + 1] = 158
        canvas[i + 2] = 255
        canvas[i + 3] = 200
      } else {
        canvas[i + 3] = 0
      }
    }
  }
  return nativeImage.createFromBuffer(canvas, { width: size, height: size })
}

export function createTray(mainWindow: BrowserWindow, getAutoStart: () => boolean, setAutoStart: (v: boolean) => void): Tray {
  const icon = createTrayIcon()
  tray = new Tray(icon)
  tray.setToolTip('历史粘贴板')

  const updateMenu = () => {
    const autoStart = getAutoStart()
    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示/隐藏',
        click: () => {
          if (mainWindow.isVisible()) {
            mainWindow.hide()
          } else {
            mainWindow.show()
            mainWindow.focus()
          }
        }
      },
      { type: 'separator' },
      {
        label: '开机自启',
        type: 'checkbox',
        checked: autoStart,
        click: (menuItem) => {
          setAutoStart(menuItem.checked)
        }
      },
      { type: 'separator' },
      {
        label: '退出',
        click: () => {
          mainWindow.destroy()
        }
      }
    ])
    tray!.setContextMenu(contextMenu)
  }

  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })

  tray.on('right-click', updateMenu)
  updateMenu()

  return tray
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy()
    tray = null
  }
}
