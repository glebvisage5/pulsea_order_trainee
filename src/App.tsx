import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3 } from 'lucide-react'
import { ClientList } from './ClientList'
import { ClientDetails } from './ClientDetails'
import { localDate, recordVisit, sellPlan } from './membership'
import { loadClients, saveClients } from './storage'
import type { Plan } from './data'

const headerDate = new Intl.DateTimeFormat('ru', {
  day: 'numeric', month: 'long', year: 'numeric',
})
const headerTime = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' })

export function App() {
  const [clients, setClients] = useState(loadClients)
  const [selectedId, setSelectedId] = useState(clients[0].id)
  const [showDetails, setShowDetails] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [notice, setNotice] = useState('')
  const [storageFailed, setStorageFailed] = useState(false)
  const backButton = useRef<HTMLButtonElement>(null)
  const selected = clients.find(client => client.id === selectedId)!
  const today = localDate(now)

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = window.setTimeout(refresh, 60_000 - (now.getTime() % 60_000))
    window.addEventListener('focus', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [now])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2400)
    return () => window.clearTimeout(timer)
  }, [notice, clients])

  function selectClient(id: number) {
    setSelectedId(id)
    setShowDetails(true)
    setNotice('')
    requestAnimationFrame(() => backButton.current?.focus())
  }

  function goBack() {
    setShowDetails(false)
    setNotice('')
    requestAnimationFrame(() => document.getElementById(`client-${selectedId}`)?.focus())
  }

  function updateMembership(plan?: Plan) {
    const time = new Date()
    setNow(time)
    const date = localDate(time)
    const updated = plan ? sellPlan(selected, plan, date) : recordVisit(selected, date)
    if (updated === selected) return

    const next = clients.map(client => client.id === selectedId ? updated : client)
    setClients(next)
    setStorageFailed(!saveClients(next))
    setNotice(plan ? 'Абонемент продан' : 'Посещение отмечено')
  }

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <h1>
            <img src="./mark.svg" alt="" width="38" height="38" />
            Pulsea
            <span>Ресепшен</span>
          </h1>
          <div className="datetime">
            <span><CalendarDays />{headerDate.format(now).replace(' г.', '')}</span>
            <span><Clock3 />{headerTime.format(now)}</span>
          </div>
        </div>
      </header>
      <main className={`container workspace ${showDetails ? 'show-details' : ''}`}>
        <ClientList clients={clients} selectedId={selectedId} today={today} onSelect={selectClient} />
        <div className="details">
          <button type="button" ref={backButton} className="back" onClick={goBack}>
            <ArrowLeft /> К списку клиентов
          </button>
          {storageFailed && (
            <p className="warning" role="alert">
              Не удалось сохранить изменения. После перезагрузки они могут пропасть.
            </p>
          )}
          <ClientDetails
            key={selectedId}
            client={selected}
            today={today}
            onVisit={() => updateMembership()}
            onSale={updateMembership}
          />
        </div>
      </main>
      <div role="status" className="notices">
        {notice && <span className="toast"><CheckCircle2 />{notice}</span>}
      </div>
    </>
  )
}
