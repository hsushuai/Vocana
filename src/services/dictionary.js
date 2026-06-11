// Fetch word data: phonetic + part-of-speech from Free Dictionary API,
// Chinese definition from MyMemory translation API.

const POS_MAP = {
  noun: '名词',
  verb: '动词',
  adjective: '形容词',
  adverb: '副词',
  pronoun: '代词',
  preposition: '介词',
  conjunction: '连词',
  interjection: '感叹词',
  article: '冠词',
  determiner: '限定词',
  number: '数词',
  abbreviation: '缩写',
}

async function fetchDictionaryData(word) {
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`)
  if (!res.ok) return null
  const data = await res.json()
  if (!Array.isArray(data) || data.length === 0) return null
  return data[0]
}

async function fetchChineseTranslation(text) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`
  const res = await fetch(url)
  if (!res.ok) return null
  const data = await res.json()
  if (data.responseStatus !== 200) return null
  const translated = data.responseData?.translatedText
  // MyMemory sometimes returns English back for unknown words
  if (!translated || translated === text) return null
  return translated
}

export async function lookupWord(word) {
  const trimmed = word.trim().toLowerCase()
  if (!trimmed) throw new Error('请输入单词')

  const [dictData, chineseRaw] = await Promise.allSettled([
    fetchDictionaryData(trimmed),
    fetchChineseTranslation(trimmed),
  ])

  const dict = dictData.status === 'fulfilled' ? dictData.value : null
  const chinese = chineseRaw.status === 'fulfilled' ? chineseRaw.value : null

  // Extract phonetic
  let phonetic = ''
  if (dict) {
    phonetic = dict.phonetic || dict.phonetics?.find(p => p.text)?.text || ''
  }

  // Extract parts of speech and English definitions
  const meanings = []
  if (dict?.meanings) {
    for (const m of dict.meanings) {
      const pos = POS_MAP[m.partOfSpeech] || m.partOfSpeech
      const def = m.definitions?.[0]?.definition || ''
      const example = m.definitions?.[0]?.example || ''
      meanings.push({ pos, def, example })
    }
  }

  // Build Chinese definition
  let definition = chinese || ''
  if (!definition && meanings.length > 0) {
    // Fallback: translate the first English definition
    const fallback = await fetchChineseTranslation(meanings[0].def).catch(() => null)
    definition = fallback || meanings[0].def
  }

  const partOfSpeech = meanings.map(m => m.pos).filter(Boolean).join('、') || '未知'
  const englishDef = meanings.map(m => `[${m.pos}] ${m.def}`).filter(Boolean).join('\n')
  const example = meanings.find(m => m.example)?.example || ''

  return {
    word: trimmed,
    phonetic,
    partOfSpeech,
    definition,
    englishDef,
    example,
  }
}
