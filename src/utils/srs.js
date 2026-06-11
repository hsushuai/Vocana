// SM-2 Spaced Repetition System
// quality: 1=blackout, 2=hard, 3=good, 4=easy

const MIN_EASE = 1.3
const DEFAULT_EASE = 2.5

export function initialSRSData() {
  return {
    interval: 0,
    repetitions: 0,
    easeFactor: DEFAULT_EASE,
    nextReview: Date.now(),
    lastReviewed: null,
    reviewCount: 0,
  }
}

// Returns updated SRS fields after a review
export function applyReview(card, quality) {
  // quality 1-4: 1=again, 2=hard, 3=good, 4=easy
  // Map to SM-2 scale 0-5
  const q = quality === 1 ? 1 : quality === 2 ? 3 : quality === 3 ? 4 : 5

  let { interval, repetitions, easeFactor } = card
  const now = Date.now()

  if (q < 3) {
    // Failed: reset
    interval = 1
    repetitions = 0
  } else {
    // Passed
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetitions += 1
    easeFactor = Math.max(MIN_EASE, easeFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  }

  const nextReview = now + interval * 24 * 60 * 60 * 1000

  return {
    interval,
    repetitions,
    easeFactor: Math.round(easeFactor * 100) / 100,
    nextReview,
    lastReviewed: now,
    reviewCount: (card.reviewCount || 0) + 1,
  }
}

export function isDue(card) {
  return Date.now() >= (card.nextReview || 0)
}

export function getDueCount(words) {
  return words.filter(isDue).length
}

export function formatNextReview(nextReview) {
  if (!nextReview) return '立即'
  const diff = nextReview - Date.now()
  if (diff <= 0) return '立即'
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  if (days > 0) return `${days}天后`
  if (hours > 0) return `${hours}小时后`
  return '1小时内'
}

export function getLevelLabel(repetitions) {
  if (repetitions === 0) return { label: '新词', color: 'bg-gray-100 text-gray-600' }
  if (repetitions === 1) return { label: '学习中', color: 'bg-blue-100 text-blue-700' }
  if (repetitions <= 3) return { label: '熟悉', color: 'bg-yellow-100 text-yellow-700' }
  if (repetitions <= 6) return { label: '掌握', color: 'bg-green-100 text-green-700' }
  return { label: '精通', color: 'bg-purple-100 text-purple-700' }
}
