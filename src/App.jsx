import { useState } from 'react'
import { Layout } from './components/Layout'
import { WordList } from './components/WordList'
import { AddWord } from './components/AddWord'
import { Review } from './components/Review'
import { Stats } from './components/Stats'
import { Settings } from './components/Settings'
import { Toast } from './components/Toast'
import { useWords } from './hooks/useWords'

export default function App() {
  const [page, setPage] = useState('list')
  const [toast, setToast] = useState(null)
  const { words, addWord, updateWord, deleteWord, reviewWord, replaceAll } = useWords()

  const showToast = (message, type = 'success') => {
    setToast({ message, type, key: Date.now() })
  }

  const pages = {
    list: <WordList words={words} onDelete={deleteWord} onUpdate={updateWord} onToast={showToast} />,
    add:  <AddWord onAdd={addWord} onToast={showToast} />,
    review: <Review words={words} onReview={reviewWord} />,
    stats: <Stats words={words} />,
    settings: <Settings words={words} replaceAll={replaceAll} onToast={showToast} />,
  }

  return (
    <>
      <Layout page={page} onNav={setPage} words={words}>
        {pages[page]}
      </Layout>
      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  )
}
