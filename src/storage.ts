import { clients, plans, type Client, type Membership } from './data'

const storageKey = 'pulsea.clients.v1'

function isDate(value: unknown) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value))
}

function validMembership(membership: Membership | null) {
  if (membership === null) return true
  const plan = plans.find(({ id }) => id === membership?.planId)
  if (!plan || !isDate(membership.endDate)) return false
  const left = membership.visitsLeft
  if (plan.visits === null) return left === null
  return left !== null && Number.isInteger(left) && left >= 0 && left <= plan.visits
}

export function loadClients(): Client[] {
  try {
    const saved = localStorage.getItem(storageKey)
    if (!saved) return clients
    const records = JSON.parse(saved)
    if (!Array.isArray(records)) return clients

    return clients.map(client => {
      const record = records.find(item => item?.id === client.id)
      if (!record || !validMembership(record.membership)
        || !Array.isArray(record.visits) || !record.visits.every(isDate)) return client
      return { ...client, membership: record.membership, visits: record.visits }
    })
  } catch {
    return clients
  }
}

export function saveClients(records: Client[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}
