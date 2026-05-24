import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '@shared/constants'

contextBridge.exposeInMainWorld('clipboardAPI', {
  getItems: () => ipcRenderer.invoke(IPC_CHANNELS.GET_ITEMS),
  copyItem: (id: number) => ipcRenderer.invoke(IPC_CHANNELS.COPY_ITEM, id),
  deleteItem: (id: number) => ipcRenderer.invoke(IPC_CHANNELS.DELETE_ITEM, id),
  pinItem: (id: number, pinned: boolean) => ipcRenderer.invoke(IPC_CHANNELS.PIN_ITEM, id, pinned),
  updateTags: (id: number, tags: string) => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_TAGS, id, tags),
  getSettings: () => ipcRenderer.invoke(IPC_CHANNELS.GET_SETTINGS),
  updateSettings: (settings: unknown) => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_SETTINGS, settings),
  cleanupNow: () => ipcRenderer.invoke(IPC_CHANNELS.CLEANUP_NOW),
  onNewItem: (callback: (item: unknown) => void) => {
    ipcRenderer.on(IPC_CHANNELS.NEW_ITEM, (_event, item) => callback(item))
  },
  removeNewItemListener: () => {
    ipcRenderer.removeAllListeners(IPC_CHANNELS.NEW_ITEM)
  },
  readImage: (filePath: string) => ipcRenderer.invoke(IPC_CHANNELS.READ_IMAGE, filePath),
  pickBgImage: () => ipcRenderer.invoke(IPC_CHANNELS.PICK_BG_IMAGE),
  saveBgImage: (path: string) => ipcRenderer.invoke('save-bg-image', path),
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close')
})
