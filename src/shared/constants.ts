export const IPC_CHANNELS = {
  GET_ITEMS: 'clipboard:get-items',
  NEW_ITEM: 'clipboard:new-item',
  COPY_ITEM: 'clipboard:copy-item',
  DELETE_ITEM: 'clipboard:delete-item',
  PIN_ITEM: 'clipboard:pin-item',
  UPDATE_TAGS: 'clipboard:update-tags',
  GET_SETTINGS: 'clipboard:get-settings',
  UPDATE_SETTINGS: 'clipboard:update-settings',
  CLEANUP_NOW: 'clipboard:cleanup-now',
  READ_IMAGE: 'read-image',
  PICK_BG_IMAGE: 'pick-bg-image'
} as const
