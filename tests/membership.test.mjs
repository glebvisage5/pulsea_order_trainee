import assert from 'node:assert/strict'
import test from 'node:test'
import { clients, plans } from '../src/data.ts'
import { getStatus, matchesSearch, recordVisit, sellPlan } from '../src/membership.ts'

const [anna, oleg, maria, igor] = clients
const [single, pack, unlimited] = plans
const today = '2026-12-27'

test('последний день включён в срок действия абонемента', () => {
  assert.equal(getStatus(anna.membership, '2026-12-31'), 'active')
  assert.equal(getStatus(anna.membership, '2027-01-01'), 'expired')
})

test('нулевой остаток имеет приоритет над истёкшим сроком', () => {
  assert.equal(getStatus(maria.membership, '2026-12-19'), 'exhausted')
  assert.equal(getStatus(maria.membership, today), 'exhausted')
})

test('посещение нельзя отметить без абонемента, после окончания срока или занятий', () => {
  assert.equal(getStatus(igor.membership, today), 'missing')
  assert.equal(getStatus(oleg.membership, today), 'expired')
  for (const client of [igor, oleg, maria]) {
    assert.equal(recordVisit(client, today), client)
  }
})

test('посещение уменьшает остаток на одно, сохраняет историю и не меняет исходные данные', () => {
  const updated = recordVisit(anna, today)
  assert.equal(updated.membership.visitsLeft, 2)
  assert.equal(anna.membership.visitsLeft, 3)
  assert.deepEqual(updated.visits, [today, '2026-11-10', '2026-11-14'])
})

test('второй активный абонемент продать нельзя', () => {
  assert.equal(sellPlan(anna, unlimited, today), anna)
})

test('разовое занятие действует семь дней и списывается только один раз', () => {
  const sold = sellPlan(igor, single, today)
  assert.deepEqual(sold.membership, { planId: 1, endDate: '2027-01-02', visitsLeft: 1 })
  const used = recordVisit(sold, today)
  assert.equal(getStatus(used.membership, today), 'exhausted')
  assert.equal(recordVisit(used, today), used)
  const renewed = sellPlan(used, pack, today)
  assert.deepEqual(renewed.membership, { planId: 2, endDate: '2027-01-25', visitsLeft: 8 })
  assert.deepEqual(renewed.visits, [today])
})

test('безлимит сохраняет каждое посещение без списания занятий', () => {
  const sold = sellPlan(oleg, unlimited, today)
  const updated = recordVisit(recordVisit(sold, today), today)
  assert.equal(updated.membership.visitsLeft, null)
  assert.deepEqual(updated.visits, [today, today, ...oleg.visits])
  assert.equal(getStatus(updated.membership, '2027-01-26'), 'expired')
})

test('поиск учитывает регистр, пробелы и формат номера', () => {
  for (const query of ['', ' СМИР ', 'анна   смирнова', '1112233', '+7 (900) 111', '8 900 111-22-33']) {
    assert.equal(matchesSearch(anna, query), true)
  }
  for (const query of ['Олег', '123', 'тест111', '+']) {
    assert.equal(matchesSearch(anna, query), false)
  }
})
