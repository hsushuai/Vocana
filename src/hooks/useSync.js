import { useState, useCallback } from 'react'
import { getSyncSettings, saveSyncSettings, pushToGist, pullFromGist, mergeWords } from '../services/sync'

export function useSync(words, replaceAll) {
  const [syncing, setSyncing] = useState(false)
  const [syncError, setSyncError] = useState(null)
  const [syncSuccess, setSyncSuccess] = useState(null)

  const clearMessages = () => {
    setSyncError(null)
    setSyncSuccess(null)
  }

  const push = useCallback(async () => {
    const { token, gistId } = getSyncSettings()
    if (!token) {
      setSyncError('请先在设置中配置 GitHub Token')
      return
    }
    setSyncing(true)
    clearMessages()
    try {
      const newGistId = await pushToGist(token, words, gistId)
      if (newGistId !== gistId) {
        saveSyncSettings({ token, gistId: newGistId })
      }
      setSyncSuccess(`已上传 ${words.length} 个单词`)
    } catch (e) {
      setSyncError(e.message)
    } finally {
      setSyncing(false)
    }
  }, [words])

  const pull = useCallback(async () => {
    const { token, gistId } = getSyncSettings()
    if (!token) {
      setSyncError('请先在设置中配置 GitHub Token')
      return
    }
    setSyncing(true)
    clearMessages()
    try {
      const { words: remote, gistId: newGistId } = await pullFromGist(token, gistId)
      if (newGistId !== gistId) {
        saveSyncSettings({ token, gistId: newGistId })
      }
      const merged = mergeWords(words, remote)
      replaceAll(merged)
      setSyncSuccess(`已同步，共 ${merged.length} 个单词`)
    } catch (e) {
      setSyncError(e.message)
    } finally {
      setSyncing(false)
    }
  }, [words, replaceAll])

  return { syncing, syncError, syncSuccess, push, pull, clearMessages }
}
