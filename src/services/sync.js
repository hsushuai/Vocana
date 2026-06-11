// GitHub Gist sync service
// Users provide a GitHub Personal Access Token with `gist` scope.
// On first sync, a new Gist is created; subsequent syncs update the same Gist.

const GIST_FILENAME = 'vocana-words.json'
const GIST_DESCRIPTION = 'Vocana 英语单词本数据'
const SETTINGS_KEY = 'vocana_sync_settings'
const LAST_SYNC_KEY = 'vocana_last_sync'

export function getSyncSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveSyncSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function getLastSyncTime() {
  return localStorage.getItem(LAST_SYNC_KEY)
}

async function gistRequest(token, method, path, body) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `token ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `GitHub API error ${res.status}`)
  }
  return res.json()
}

async function findOrCreateGist(token, existingGistId) {
  // Try to use saved gist ID first
  if (existingGistId) {
    try {
      const gist = await gistRequest(token, 'GET', `/gists/${existingGistId}`)
      return gist.id
    } catch {
      // Gist not found, continue to search
    }
  }

  // List gists and find one with our filename
  const gists = await gistRequest(token, 'GET', '/gists?per_page=100')
  const found = gists.find(g => g.files?.[GIST_FILENAME])
  if (found) return found.id

  // Create new gist
  const created = await gistRequest(token, 'POST', '/gists', {
    description: GIST_DESCRIPTION,
    public: false,
    files: {
      [GIST_FILENAME]: { content: JSON.stringify({ words: [], exportedAt: Date.now() }) },
    },
  })
  return created.id
}

export async function pushToGist(token, words, gistId) {
  const id = await findOrCreateGist(token, gistId)
  await gistRequest(token, 'PATCH', `/gists/${id}`, {
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify({ words, exportedAt: Date.now() }, null, 2),
      },
    },
  })
  const now = new Date().toLocaleString('zh-CN')
  localStorage.setItem(LAST_SYNC_KEY, now)
  return id
}

export async function pullFromGist(token, gistId) {
  const id = await findOrCreateGist(token, gistId)
  const gist = await gistRequest(token, 'GET', `/gists/${id}`)
  const raw = gist.files?.[GIST_FILENAME]?.content
  if (!raw) return { words: [], gistId: id }
  const data = JSON.parse(raw)
  const now = new Date().toLocaleString('zh-CN')
  localStorage.setItem(LAST_SYNC_KEY, now)
  return { words: data.words || [], gistId: id }
}

// Merge remote and local words: newer lastReviewed wins; remote-only and local-only are included
export function mergeWords(local, remote) {
  const map = new Map()
  for (const w of remote) map.set(w.id, w)
  for (const w of local) {
    const existing = map.get(w.id)
    if (!existing) {
      map.set(w.id, w)
    } else {
      // Keep the one that was more recently modified
      const localTs = w.lastReviewed || w.addedAt || 0
      const remoteTs = existing.lastReviewed || existing.addedAt || 0
      if (localTs > remoteTs) map.set(w.id, w)
    }
  }
  return Array.from(map.values())
}
