import { useState, useRef } from 'react'
import { lookupWord } from '../services/dictionary'

export function AddWord({ onAdd, onToast }) {
  const [query, setQuery] = useState('')
  const [looking, setLooking] = useState(false)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notes, setNotes] = useState('')
  const inputRef = useRef(null)

  const handleLookup = async (e) => {
    e?.preventDefault()
    const word = query.trim()
    if (!word) return
    setLooking(true)
    setPreview(null)
    try {
      const data = await lookupWord(word)
      setPreview(data)
      setNotes('')
    } catch (err) {
      onToast(err.message || '查词失败，请检查网络', 'error')
    } finally {
      setLooking(false)
    }
  }

  const handleSave = async () => {
    if (!preview) return
    setSaving(true)
    try {
      await onAdd({ ...preview, notes })
      onToast(`"${preview.word}" 已添加`, 'success')
      setQuery('')
      setPreview(null)
      setNotes('')
      inputRef.current?.focus()
    } catch (err) {
      onToast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (field, value) => {
    setPreview(prev => prev ? { ...prev, [field]: value } : prev)
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">添加单词</h2>

      {/* Search bar */}
      <form onSubmit={handleLookup} className="flex gap-2 mb-6">
        <input
          ref={inputRef}
          className="input flex-1"
          placeholder="输入英文单词..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <button
          type="submit"
          disabled={!query.trim() || looking}
          className="btn-primary px-5"
        >
          {looking ? <Spinner /> : '查询'}
        </button>
      </form>

      {/* Preview card */}
      {preview && (
        <div className="card p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{preview.word}</h3>
              {preview.phonetic && (
                <p className="text-sm text-gray-400 mt-0.5">{preview.phonetic}</p>
              )}
            </div>
            <span className="badge bg-primary-100 text-primary-700">{preview.partOfSpeech}</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">中文释义</label>
            <input
              className="input"
              value={preview.definition}
              onChange={e => handleEdit('definition', e.target.value)}
            />
          </div>

          {preview.englishDef && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">英文释义</label>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{preview.englishDef}</p>
            </div>
          )}

          {preview.example && (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">例句</label>
              <p className="text-sm text-gray-600 italic">{preview.example}</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">个人备注（可选）</label>
            <textarea
              className="input resize-none"
              rows={2}
              placeholder="记下你的记忆方法、联想..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? <Spinner /> : '保存到单词本'}
            </button>
            <button onClick={() => { setPreview(null); setQuery('') }} className="btn-secondary">
              取消
            </button>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!preview && !looking && (
        <div className="text-center text-gray-400 py-12 text-sm">
          <div className="text-4xl mb-3">🔍</div>
          输入单词后自动查询中文释义、词性、音标
        </div>
      )}
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
