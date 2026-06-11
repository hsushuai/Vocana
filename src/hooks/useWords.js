import { useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { initialSRSData, applyReview } from '../utils/srs'

const STORAGE_KEY = 'vocana_words'

function loadWords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function saveWords(words) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(words))
}

export function useWords() {
  const [words, setWords] = useState(loadWords)

  // Persist whenever words change
  useEffect(() => {
    saveWords(words)
  }, [words])

  const addWord = useCallback((wordData) => {
    const newWord = {
      id: uuidv4(),
      addedAt: Date.now(),
      notes: '',
      ...initialSRSData(),
      ...wordData,
    }
    setWords(prev => {
      // Avoid duplicate entries (same word)
      if (prev.some(w => w.word.toLowerCase() === newWord.word.toLowerCase())) {
        throw new Error(`"${newWord.word}" 已在单词本中`)
      }
      return [newWord, ...prev]
    })
    return newWord
  }, [])

  const updateWord = useCallback((id, updates) => {
    setWords(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w))
  }, [])

  const deleteWord = useCallback((id) => {
    setWords(prev => prev.filter(w => w.id !== id))
  }, [])

  const reviewWord = useCallback((id, quality) => {
    setWords(prev => prev.map(w => {
      if (w.id !== id) return w
      return { ...w, ...applyReview(w, quality) }
    }))
  }, [])

  const replaceAll = useCallback((newWords) => {
    setWords(newWords)
  }, [])

  return { words, addWord, updateWord, deleteWord, reviewWord, replaceAll }
}
