import { useMemo } from 'react'
import { getDueCount, getLevelLabel } from '../utils/srs'

export function Stats({ words }) {
  const stats = useMemo(() => {
    const total = words.length
    const due = getDueCount(words)
    const levels = { new: 0, learning: 0, familiar: 0, mastered: 0, expert: 0 }
    let totalReviews = 0
    let streak = 0

    for (const w of words) {
      totalReviews += w.reviewCount || 0
      const r = w.repetitions || 0
      if (r === 0) levels.new++
      else if (r === 1) levels.learning++
      else if (r <= 3) levels.familiar++
      else if (r <= 6) levels.mastered++
      else levels.expert++
    }

    // Recent activity: count words reviewed in past 7 days
    const recentDays = []
    for (let i = 6; i >= 0; i--) {
      const start = Date.now() - (i + 1) * 86400000
      const end = Date.now() - i * 86400000
      const count = words.filter(w => w.lastReviewed && w.lastReviewed >= start && w.lastReviewed < end).length
      const date = new Date(Date.now() - i * 86400000)
      recentDays.push({
        label: i === 0 ? '今天' : `${date.getMonth() + 1}/${date.getDate()}`,
        count,
      })
    }

    // Streak: consecutive days with at least 1 review
    let day = 0
    while (day < 365) {
      const start = Date.now() - (day + 1) * 86400000
      const end = Date.now() - day * 86400000
      if (words.some(w => w.lastReviewed && w.lastReviewed >= start && w.lastReviewed < end)) {
        streak++
        day++
      } else {
        break
      }
    }

    return { total, due, levels, totalReviews, recentDays, streak }
  }, [words])

  const levelData = [
    { key: 'new',      label: '新词',  color: 'bg-gray-400', count: stats.levels.new },
    { key: 'learning', label: '学习中', color: 'bg-blue-400', count: stats.levels.learning },
    { key: 'familiar', label: '熟悉',  color: 'bg-yellow-400', count: stats.levels.familiar },
    { key: 'mastered', label: '掌握',  color: 'bg-green-400', count: stats.levels.mastered },
    { key: 'expert',   label: '精通',  color: 'bg-purple-400', count: stats.levels.expert },
  ]

  const maxBarCount = Math.max(...stats.recentDays.map(d => d.count), 1)

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <h2 className="text-lg font-semibold text-gray-900">学习统计</h2>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="单词总数" value={stats.total} icon="📚" />
        <StatTile label="待复习" value={stats.due} icon="📋" highlight={stats.due > 0} />
        <StatTile label="累计复习" value={stats.totalReviews} icon="✅" />
        <StatTile label="连续天数" value={`${stats.streak}天`} icon="🔥" />
      </div>

      {/* Level distribution */}
      <div className="card p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">掌握程度</h3>
        {stats.total === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">还没有单词</p>
        ) : (
          <div className="space-y-2">
            {levelData.map(l => (
              <div key={l.key} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 w-12 flex-shrink-0">{l.label}</span>
                <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${l.color} rounded-full transition-all duration-500`}
                    style={{ width: stats.total > 0 ? `${(l.count / stats.total) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-xs text-gray-400 w-6 text-right">{l.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-day activity */}
      <div className="card p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">近7天复习</h3>
        <div className="flex items-end gap-1.5 h-20">
          {stats.recentDays.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full bg-primary-100 rounded-sm overflow-hidden" style={{ height: 60 }}>
                <div
                  className="w-full bg-primary-500 rounded-sm transition-all duration-500"
                  style={{ height: `${(d.count / maxBarCount) * 100}%`, marginTop: 'auto' }}
                />
              </div>
              <span className="text-[10px] text-gray-400">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatTile({ label, value, icon, highlight }) {
  return (
    <div className={`card p-4 flex flex-col gap-1 ${highlight ? 'ring-1 ring-blue-200 bg-blue-50' : ''}`}>
      <span className="text-xl">{icon}</span>
      <span className={`text-2xl font-bold ${highlight ? 'text-blue-700' : 'text-gray-900'}`}>{value}</span>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  )
}
