import type { Client, Membership, Plan } from './data.ts'

export const statusLabels = {
  active: 'Активен',
  expired: 'Истёк',
  exhausted: 'Занятия закончились',
  missing: 'Нет абонемента',
}

export function localDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function getStatus(membership: Membership | null, today: string) {
  if (!membership) return 'missing'
  if (membership.visitsLeft === 0) return 'exhausted'
  if (membership.endDate < today) return 'expired'
  return 'active'
}

export function sellPlan(client: Client, plan: Plan, today: string): Client {
  if (getStatus(client.membership, today) === 'active') return client

  // День покупки входит в срок, а в последний день ещё можно заниматься.
  const end = new Date(today + 'T12:00:00')
  end.setDate(end.getDate() + plan.days - 1)

  return {
    ...client,
    membership: { planId: plan.id, visitsLeft: plan.visits, endDate: localDate(end) },
  }
}

export function recordVisit(client: Client, today: string): Client {
  const { membership } = client
  if (!membership || getStatus(membership, today) !== 'active') return client

  const { visitsLeft } = membership
  return {
    ...client,
    membership: visitsLeft === null ? membership : { ...membership, visitsLeft: visitsLeft - 1 },
    visits: [today, ...client.visits],
  }
}

export function matchesSearch(client: Client, query: string) {
  const text = query.trim().toLowerCase().replace(/\s+/g, ' ')
  if (client.name.toLowerCase().includes(text)) return true
  if (!/^[\d+()\s-]+$/.test(text)) return false
  const digits = text.replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7')
  return digits.length > 0 && client.phone.replace(/\D/g, '').includes(digits)
}
