import { useState } from 'react'
import { ENGINES } from '@/constants/mapping'
import { f, t } from '@/i18n'
import useStore from '@/store'

interface SearchProps {
  readonly engine: string
}

const Search: React.FC<SearchProps> = ({ engine }) => {
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const searchHistory = useStore((state) => state.cache.searchHistory ?? [])
  const addSearchHistory = useStore((state) => state.addSearchHistory)
  const removeSearchHistory = useStore((state) => state.removeSearchHistory)
  const result = ENGINES.find((el) => el.key === engine)
  const trimmedQuery = query.trim().toLowerCase()
  const filteredHistory = trimmedQuery
    ? searchHistory.filter((item) => item.toLowerCase().includes(trimmedQuery))
    : searchHistory

  const submitSearch = (value: string): void => {
    const trimmed = value.trim()
    if (!trimmed) return
    setIsFocused(false)
    setActiveIndex(-1)
    addSearchHistory(trimmed)
    window.location.href = (result?.search_url ?? engine).replaceAll('{value}', encodeURIComponent(trimmed))
  }

  const displayValue =
    activeIndex >= 0 && activeIndex < filteredHistory.length ? filteredHistory[activeIndex] : query

  return (
    <div className="search-box">
      <input
        type="text"
        value={displayValue}
        placeholder={result?.name ? f('search.placeholder.0', result.name) : t`search.placeholder.1`}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(-1)
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false)
          setActiveIndex(-1)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && filteredHistory.length > 0) {
            event.preventDefault()
            setActiveIndex((prev) => (prev + 1) % filteredHistory.length)
          } else if (event.key === 'ArrowUp' && filteredHistory.length > 0) {
            event.preventDefault()
            setActiveIndex((prev) => (prev <= 0 ? filteredHistory.length - 1 : prev - 1))
          } else if (event.key === 'Enter') {
            submitSearch(
              activeIndex >= 0 && activeIndex < filteredHistory.length ? filteredHistory[activeIndex] : query
            )
          } else if (event.key === 'Escape') {
            ;(event.target as HTMLInputElement).blur()
          }
        }}
      />
      {isFocused && filteredHistory.length > 0 && (
        <ul className="search-history">
          {filteredHistory.map((item, index) => (
            <li
              key={item}
              className={index === activeIndex ? 'active' : ''}
              ref={(el) => {
                if (index === activeIndex && el) el.scrollIntoView({ block: 'nearest' })
              }}
            >
              <button
                type="button"
                className="search-history-item"
                onMouseDown={(event) => {
                  event.preventDefault()
                  submitSearch(item)
                }}
              >
                {item}
              </button>
              <button
                type="button"
                className="search-history-delete"
                onMouseDown={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  removeSearchHistory(item)
                }}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Search
