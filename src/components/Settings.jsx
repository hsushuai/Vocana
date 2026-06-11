import { useState } from 'react'
import { getSyncSettings, saveSyncSettings, getLastSyncTime } from '../services/sync'
import { useSync } from '../hooks/useSync'

export function Settings({ words, replaceAll, onToast }) {
  const settings = getSyncSettings()
  const [token, setToken] = useState(settings.token || '')
  const [gistId, setGistId] = useState(settings.gistId || '')
  const [tokenVisible, setTokenVisible] = useState(false)
  const lastSync = getLastSyncTime()

  const { syncing, syncError, syncSuccess, push, pull, clearMessages } = useSync(words, replaceAll)

  const saveSettings = () => {
    saveSyncSettings({ token: token.trim(), gistId: gistId.trim() })
    onToast('设置已保存', 'success')
  }

  const handlePush = async () => {
    saveSyncSettings({ token: token.trim(), gistId: gistId.trim() })
    await push()
    // Refresh gist ID in case it was just created
    const updated = getSyncSettings()
    setGistId(updated.gistId || '')
  }

  const handlePull = async () => {
    saveSyncSettings({ token: token.trim(), gistId: gistId.trim() })
    await pull()
    const updated = getSyncSettings()
    setGistId(updated.gistId || '')
  }

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ words, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vocana-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJSON = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        const imported = data.words || data
        if (!Array.isArray(imported)) throw new Error('格式错误')
        replaceAll(imported)
        onToast(`已导入 ${imported.length} 个单词`, 'success')
      } catch {
        onToast('文件格式错误', 'error')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <h2 className="text-lg font-semibold text-gray-900">设置</h2>

      {/* Sync status messages */}
      {(syncError || syncSuccess) && (
        <div className={`rounded-lg px-4 py-3 text-sm ${syncError ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          <span>{syncError || syncSuccess}</span>
          <button onClick={clearMessages} className="ml-2 opacity-60 hover:opacity-100">✕</button>
        </div>
      )}

      {/* GitHub Gist sync */}
      <div className="card p-4 space-y-4">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">GitHub Gist 同步</h3>
          <p className="text-xs text-gray-400 mt-0.5">通过 GitHub Gist 在多设备间同步单词本</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Personal Access Token
              <a
                href="https://github.com/settings/tokens/new?scopes=gist&description=Vocana+sync"
                target="_blank"
                rel="noreferrer"
                className="ml-1 text-primary-600 hover:underline"
              >（创建）</a>
            </label>
            <div className="relative">
              <input
                className="input pr-10"
                type={tokenVisible ? 'text' : 'password'}
                placeholder="ghp_xxxxxxxxxxxx"
                value={token}
                onChange={e => setToken(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setTokenVisible(v => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
              >
                {tokenVisible ? '隐藏' : '显示'}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">需要 gist 权限；Token 仅存储在本地浏览器中</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Gist ID（可选，留空自动创建）</label>
            <input
              className="input font-mono text-sm"
              placeholder="留空将自动创建新 Gist"
              value={gistId}
              onChange={e => setGistId(e.target.value)}
            />
          </div>

          {lastSync && (
            <p className="text-xs text-gray-400">上次同步：{lastSync}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={saveSettings} className="btn-secondary text-xs col-span-1">保存配置</button>
          <button onClick={handlePull} disabled={syncing || !token} className="btn-secondary text-xs">
            {syncing ? '同步中…' : '⬇ 拉取'}
          </button>
          <button onClick={handlePush} disabled={syncing || !token} className="btn-primary text-xs">
            {syncing ? '同步中…' : '⬆ 上传'}
          </button>
        </div>

        <details className="text-xs text-gray-400">
          <summary className="cursor-pointer hover:text-gray-600">使用说明</summary>
          <ol className="mt-2 space-y-1 list-decimal list-inside">
            <li>点击"创建"链接在 GitHub 生成 Token（勾选 gist 权限）</li>
            <li>粘贴 Token 后点击"保存配置"</li>
            <li>点击"⬆ 上传"将本地数据同步到云端</li>
            <li>在其他设备输入相同 Token，点击"⬇ 拉取"获取数据</li>
          </ol>
        </details>
      </div>

      {/* Import / Export */}
      <div className="card p-4 space-y-3">
        <h3 className="font-semibold text-gray-900 text-sm">本地备份</h3>
        <div className="flex gap-2">
          <button onClick={exportJSON} className="btn-secondary flex-1 text-sm">
            导出 JSON
          </button>
          <label className="btn-secondary flex-1 text-sm cursor-pointer text-center">
            导入 JSON
            <input type="file" accept=".json" onChange={importJSON} className="hidden" />
          </label>
        </div>
        <p className="text-xs text-gray-400">导出的 JSON 文件包含全部单词和学习进度</p>
      </div>

      {/* About */}
      <div className="card p-4 text-xs text-gray-400 space-y-1">
        <p className="font-medium text-gray-600">关于 Vocana</p>
        <p>开源英语单词本，使用 SM-2 间隔重复算法优化记忆效率。</p>
        <p>数据完全存储在本地，可选通过 GitHub Gist 同步。</p>
      </div>
    </div>
  )
}
