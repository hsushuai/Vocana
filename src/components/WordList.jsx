import { useState } from 'react'
import { getLevelLabel, formatNextReview, isDue } from '../utils/srs'

const SORT_OPTIONS = [
  { value: 'newest', label: '最新添加' },
  { value: 'oldest', label: '最早添加' },
  { value: 'due',    label: '待复习优先' },
  { value: 'az',     label: 'A → Z' },
]

const FILTER_OPTIONS = [
  { value: 'all',   label: '全部' },
  { value: 'due',   label: '待复习' },
  { value: 'new',   label: '新词' },
  { value: 'known', label: '已掌握' },
]

export function WordList({ words, onDelete, onUpdate, onToast }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState(null)

  const filtered = words
    .filter(w => {
      const q = search.toLowerCase()
      if (q && !w.word.toLowerCase().includes(q) && !w.definition?.toLowerCase().includes(q)) return false
      if (filter === 'due') return isDue(w)
      if (filter === 'new') return w.repetitions === 0
      if (filter === 'known') return w.repetitions >= 4
      return true
    })
    .sort((a, b) => {
      if (sort === 'newest') return (b.addedAt || 0) - (a.addedAt || 0)
      if (sort === 'oldest') return (a.addedAt || 0) - (b.addedAt || 0)
      if (sort === 'due') return (a.nextReview || 0) - (b.nextReview || 0)
      if (sort === 'az') return a.word.localeCompare(b.word)
      return 0
    })

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">单词本</h2>
        <span className="text-sm text-gray-400">{filtered.length} / {words.length}</span>
      </div>

      {/* Search */}
      <input
        className="input mb-3"
        placeholder="搜索单词或释义..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Filter + Sort */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5 flex-1 min-w-0">
          {FILTER_OPTIONS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`flex-1 text-xs py-1.5 px-2 rounded-md font-medium transition-colors ${
                filter === f.value ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          className="input w-auto text-sm py-1.5"
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Word cards */}
      {filtered.length === 0 ? (
        <div className="text-center text-gray-400 py-16 text-sm">
          <div className="text-4xl mb-3">{words.length === 0 ? '📚' : '🔍'}</div>
          {words.length === 0 ? '还没有单词，去添加吧！' : '没有符合条件的单词'}
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map(word => (
            <WordItem
              key={word.id}
              word={word}
              expanded={expanded === word.id}
              onToggle={() => setExpanded(expanded === word.id ? null : word.id)}
              onDelete={() => onDelete(word.id)}
              onUpdate={(updates) => onUpdate(word.id, updates)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function WordItem({ word, expanded, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [editDef, setEditDef] = useState(word.definition)
  const [editNotes, setEditNotes] = useState(word.notes || '')
  const level = getLevelLabel(word.repetitions)
  const due = isDue(word)

  const saveEdit = () => {
    onUpdate({ definition: editDef, notes: editNotes })
    setEditing(false)
  }

  return (
    <li className={`card overflow-hidden transition-all ${due ? 'ring-1 ring-blue-200' : ''}`}>
      <button
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900">{word.word}</span>
            {word.phonetic && <span className="text-xs text-gray-400">{word.phonetic}</span>}
            {due && <span className="badge bg-blue-50 text-blue-600">待复习</span>}
          </div>
          <p className="text-sm text-gray-500 truncate mt-0.5">{word.definition}</p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className={`badge ${level.color}`}>{level.label}</span>
          <span className="text-xs text-gray-400">{formatNextReview(word.nextReview)}</span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-300 transition-transform flex-shrink-0 ${expanded ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-gray-50 px-4 pb-4 space-y-3">
          {editing ? (
            <>
              <div>
                <label className="text-xs font-medium text-gray-500">中文释义</label>
                <input className="input mt-1" value={editDef} onChange={e => setEditDef(e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">备注</label>
                <textarea className="input mt-1 resize-none" rows={2} value={editNotes} onChange={e => setEditNotes(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <button onClick={saveEdit} className="btn-primary text-xs py-1.5">保存</button>
                <button onClick={() => setEditing(false)} className="btn-secondary text-xs py-1.5">取消</button>
              </div>
            </>
          ) : (
            <>
              {word.partOfSpeech && <p className="text-xs text-gray-400">词性：{word.partOfSpeech}</p>}
              {word.englishDef && (
                <p className="text-sm text-gray-600 whitespace-pre-line">{word.englishDef}</p>
              )}
              {word.example && (
                <p className="text-sm text-gray-500 italic">例：{word.example}</p>
              )}
              {word.notes && (
                <p className="text-sm text-gray-500 bg-yellow-50 rounded px-2 py-1">备注：{word.notes}</p>
              )}
              <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                <span>复习 {word.reviewCount || 0} 次</span>
                <div className="flex gap-2">
                  <button onClick={() => { setEditDef(word.definition); setEditNotes(word.notes || ''); setEditing(true) }} className="btn-ghost text-xs py-1 px-2">编辑</button>
                  <button onClick={onDelete} className="btn text-xs py-1 px-2 text-red-500 hover:bg-red-50">删除</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  )
}
