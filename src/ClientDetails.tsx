import { useState } from 'react'
import {
  BadgeCheck, CalendarCheck, Check, CircleCheck, CreditCard, History, Info, Phone,
} from 'lucide-react'
import { plans, type Client, type Membership, type Plan } from './data'
import { getStatus, statusLabels } from './membership'
import { Avatar } from './Avatar'

const dateFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric' })
const weekdayFormat = new Intl.DateTimeFormat('ru', { weekday: 'long' })
const priceFormat = new Intl.NumberFormat('ru', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
})

function formatDate(value: string) {
  return dateFormat.format(new Date(value + 'T12:00:00')).replace(' г.', '')
}

const wave = (
  <svg className="wave" viewBox="0 0 460 210" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 60 }, (_, i) => (
      <path
        key={i}
        d={`M-20 ${260 - i * 2}
          C180 ${295 - i * 6}, 135 ${-145 + i * 6}, 300 ${68 + i * 2}
          S470 ${118 - i * 5}, 530 ${-65 + i * 2}`}
      />
    ))}
  </svg>
)

function MembershipCard({ membership }: { membership: Membership }) {
  const plan = plans.find(plan => plan.id === membership.planId)!
  return (
    <section className="pass" aria-label="Абонемент">
      {wave}
      <div className="pass-label"><CreditCard /> Абонемент</div>
      <h3>{plan.title}</h3>
      <dl>
        <div>
          <dt>Действует до</dt>
          <dd><time dateTime={membership.endDate}>{formatDate(membership.endDate)}</time></dd>
        </div>
        <div>
          <dt>Осталось занятий</dt>
          <dd>
            {membership.visitsLeft === null ? 'Безлимит' : `${membership.visitsLeft} из ${plan.visits}`}
          </dd>
        </div>
      </dl>
    </section>
  )
}

function SaleForm({ onSale }: { onSale: (plan: Plan) => void }) {
  const [chosen, setChosen] = useState(plans[0])
  return (
    <form className="sale" onSubmit={event => {
      event.preventDefault()
      onSale(chosen)
    }}>
      <fieldset>
        <legend>Продажа абонемента</legend>
        <div className="options">
          {plans.map(plan => (
            <label key={plan.id}>
              <input
                type="radio"
                name="plan"
                checked={plan.id === chosen.id}
                onChange={() => setChosen(plan)}
              />
              <span>{plan.title}</span>
              <small>{plan.days} дней</small>
              <strong>{priceFormat.format(plan.price)}</strong>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className="action">
        <BadgeCheck /> Продать за {priceFormat.format(chosen.price)}
      </button>
    </form>
  )
}

function VisitHistory({ visits }: { visits: string[] }) {
  const sorted = [...visits].sort().reverse()
  return (
    <section className="panel history" aria-labelledby="history-title">
      <h2 id="history-title"><History /> История посещений <span className="count">{visits.length}</span></h2>
      {visits.length === 0 ? (
        <p>Посещений пока нет</p>
      ) : (
        <ol>
          {sorted.map((date, index) => (
            <li key={index}>
              <span className="visit-icon"><CalendarCheck /></span>
              <time dateTime={date}>{formatDate(date)}</time>
              <span className="weekday">{weekdayFormat.format(new Date(date + 'T12:00:00'))}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

type Props = {
  client: Client
  today: string
  onVisit: () => void
  onSale: (plan: Plan) => void
}

export function ClientDetails({ client, today, onVisit, onSale }: Props) {
  const { membership } = client
  const status = getStatus(membership, today)
  const active = status === 'active'

  return (
    <>
      <article className="panel profile" aria-label="Карточка клиента">
        <header className="profile-header">
          <Avatar client={client} />
          <div>
            <h2>{client.name}</h2>
            <span className="phone"><Phone />{client.phone}</span>
          </div>
          <span className={`status ${status}`}>
            {active ? <Check /> : <span className="dot" />}
            {statusLabels[status]}
          </span>
        </header>
        {membership && <MembershipCard membership={membership} />}
        <button
          type="button"
          className="action"
          disabled={!active}
          aria-describedby={active ? undefined : 'inactive-hint'}
          onClick={onVisit}
        >
          <CircleCheck /> Отметить посещение
        </button>
        {!active && (
          <>
            <p id="inactive-hint"><Info /> Нет активного абонемента</p>
            <SaleForm onSale={onSale} />
          </>
        )}
      </article>
      <VisitHistory visits={client.visits} />
    </>
  )
}
