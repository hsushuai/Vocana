import { useState, useMemo } from 'react'
import { isDue, getDueCount } from '../utils/srs'

const QUALITY_BUTTONS = [
  { q: 1, label: '不认识', sub: '重新学', color: 'border-red-200 text-red-600 hover:bg-red-50 active:bg-red-100' },
  { q: 2, label: '模糊',   sub: '记得一点', color: 'border-orange-200 text-orange-600 hover:bg-orange-50 active:bg-orange-100' },
  { q: 3, label: '认识',   sub: '有点费力', color: 'border-blue-200 text-blue-600 hover:bg-blue-50 active:bg-blue-100' },
  { q: 4, label: '轻松',   sub: '一眼就知', color: 'border-green-200 text-green-600 hover:bg-green-50 active:bg-green-100' },
]

export function Review({ words, onReview }) {
  const dueWords = useMemo(() => words.filter(isDue), [words])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [sessionCount, setSessionCount] = useState(0)
  const [done, setDone] = useState(false)

  // Reshuffle if session list changes
  const sessionWords = useMemo(() => {
    return [...dueWords].sort(() => Math.random() - 0.5)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dueWords.length])

  const current = sessionWords[index]
  const total = sessionWords.length
  const progress = total > 0 ? Math.round((sessionCount / total) * 100) : 0

  const handleQuality = (q) => {
    onReview(current.id, q)
    setSessionCount(c => c + 1)
    const next = index + 1
    if (next >= total) {
      setDone(true)
    } else {
      setIndex(next)
      setFlipped(false)
    }
  }

  const restart = () => {
    setIndex(0)
    setFlipped(false)
    setSessionCount(0)
    setDone(false)
  }

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">今日复习完成！</h2>
        <p className="text-gray-500 text-sm">所有单词都已复习，明天再来吧。</p>
        <p className="text-xs text-gray-400 mt-2">共 {words.length} 个单词</p>
      </div>
    )
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="text-6xl mb-4">✨</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">本轮复习完成</h2>
        <p className="text-gray-500 text-sm mb-6">复习了 {sessionCount} 个单词</p>
        {getDueCount(words) > 0 ? (
          <button onClick={restart} className="btn-primary">继续复习剩余 {getDueCount(words)} 个</button>
        ) : (
          <div>
            <p className="text-green-600 font-medium mb-3">今日任务全部完成！</p>
            <button onClick={restart} className="btn-secondary">再练一遍</button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">复习</h2>
        <span className="text-sm text-gray-400">{index + 1} / {total}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary-500 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Flip card */}
      <div className="flip-card" style={{ height: 260 }} onClick={() => setFlipped(true)}>
        <div className={`flip-card-inner ${flipped ? 'flipped' : ''}`}>
          {/* Front */}
          <div className="flip-card-front card flex flex-col items-center justify-center p-8 cursor-pointer select-none">
            <p className="text-4xl font-bold text-gray-900 mb-3">{current?.word}</p>
            {current?.phonetic && (
              <p className="text-gray-400 text-base">{current.phonetic}</p>
            )}
            {!flipped && (
              <p className="text-gray-300 text-sm mt-6">点击翻转查看释义</p>
            )}
          </div>

          {/* Back */}
          <div className="flip-card-back card flex flex-col p-6 overflow-auto">
            <div className="flex-1 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-2xl font-bold text-gray-900">{current?.word}</p>
                {current?.partOfSpeech && (
                  <span className="badge bg-primary-100 text-primary-700 flex-shrink-0">{current.partOfSpeech}</span>
                )}
              </div>
              {current?.phonetic && <p className="text-gray-400 text-sm">{current.phonetic}</p>}
              <p className="text-lg text-gray-800 font-medium">{current?.definition}</p>
              {current?.example && (
                <p className="text-sm text-gray-500 italic border-l-2 border-gray-200 pl-3">{current.example}</p>
              )}
              {current?.notes && (
                <p className="text-sm text-amber-700 bg-amber-50 rounded px-2 py-1">{current.notes}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quality buttons — only show after flip */}
      {flipped ? (
        <div className="grid grid-cols-2 gap-2">
          {QUALITY_BUTTONS.map(btn => (
            <button
              key={btn.q}
              onClick={() => handleQuality(btn.q)}
              className={`border-2 rounded-xl py-3 px-4 text-left transition-all ${btn.color}`}
            >
              <div className="font-semibold text-base">{btn.label}</div>
              <div className="text-xs opacity-70">{btn.sub}</div>
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className="btn-primary py-3 text-base"
        >
          翻转查看答案
        </button>
      )}
    </div>
  )
}
