import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial, quickTask, sleepMins, validPatch, weekOf, shift} from '../app/model.ts'

test('Начальный план соответствует формату хранилища', () => {
  assert.ok(validPatch.safeParse(initial()).success)
})
test('Быстрый ввод распознаёт время, дату и категорию', () => {
  const task = quickTask('Дари завтра в 9:30', '2025-01-01', '2025-12-31')
  assert.equal(task.title, 'Дари')
  assert.equal(task.time, '09:30')
  assert.equal(task.date, '2026-01-01')
  assert.equal(task.cat, 0)
})
test('Неделя начинается в понедельник и пересекает границу года', () => {
  assert.deepEqual(weekOf('2027-01-03'), [
    '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
    '2027-01-01', '2027-01-02', '2027-01-03'
  ])
})
test('Високосный год', () => {
  assert.equal(shift('2028-02-28', 1), '2028-02-29')
  assert.equal(shift('2027-02-28', 1), '2027-03-01')
})
test('Сон через полночь', () => {
  assert.equal(sleepMins({start:'23:45',end:'08:00'}), 495)
})
test('Ошибочные даты и значения отклоняются', () => {
  assert.equal(validPatch.safeParse({'mood:2027-01-03':6}).success, false)
  assert.equal(validPatch.safeParse({'water:2027-02-30':6}).success, false)
})
