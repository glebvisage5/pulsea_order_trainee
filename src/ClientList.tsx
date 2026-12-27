import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Search, SearchX, X } from 'lucide-react'
import type { Client } from './data'
import { getStatus, matchesSearch } from './membership'
import { Avatar } from './Avatar'

type Props = {
  clients: Client[]
  selectedId: number
  today: string
  onSelect: (id: number) => void
}

export function ClientList({ clients, selectedId, today, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const filtered = clients.filter(client => matchesSearch(client, query))

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && event.target !== search.current) {
        event.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  return (
    <section className="panel directory" aria-labelledby="clients-title">
      <h2 id="clients-title">Клиенты <span className="count">{filtered.length}</span></h2>
      <div className="search">
        <Search />
        <input
          ref={search}
          type="search"
          placeholder="Имя или телефон"
          aria-label="Поиск по имени или телефону"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        {query ? (
          <button type="button" aria-label="Очистить поиск" onClick={() => {
            setQuery('')
            search.current?.focus()
          }}>
            <X />
          </button>
        ) : <kbd aria-hidden="true">/</kbd>}
      </div>
      <ul className="clients">
        {filtered.map(client => (
          <li key={client.id}>
            <button
              type="button"
              id={`client-${client.id}`}
              aria-current={client.id === selectedId}
              onClick={() => onSelect(client.id)}
            >
              <Avatar client={client} status={getStatus(client.membership, today)} />
              <span className="identity">{client.name}<span>{client.phone}</span></span>
              <ChevronRight />
            </button>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && (
        <div className="no-results" role="status">
          <SearchX />
          <strong>Клиенты не найдены</strong>
          <span>Проверьте имя или номер телефона</span>
        </div>
      )}
    </section>
  )
}
