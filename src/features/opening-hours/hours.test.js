// Feature: opening-hours · owner 2415599
import test from 'node:test'
import assert from 'node:assert/strict'
import { isOpen, orderBlock, parseHours } from './hours.js'
const shop = { isOpen: true, openHours: '7:00 am - 10:00 pm' }
const at = time => new Date('2026-12-24T' + time + ':00+08:00')
test('legacy data and noon', () => {
  assert.deepEqual(parseHours('12:00 am - 12:00 pm'), ['00:00', '12:00'])
  assert.equal(parseHours('24:65 - 07:00'), null)
})
test('Malaysia opening inclusive and closing exclusive', () => {
  assert.equal(isOpen(shop, at('07:00')), true)
  assert.equal(isOpen(shop, at('22:00')), false)
})
test('overnight and 24-hour shops', () => {
  const night = { ...shop, openHours: '21:00 - 02:00' }
  assert.ok(isOpen(night, at('01:30')))
  assert.ok(!isOpen(night, at('13:00')))
  assert.ok(isOpen({ ...shop, openHours: '07:00 - 07:00' }, at('05:00')))
})
test('manual pause and stock checks', () => {
  assert.equal(orderBlock({ ...shop, isOpen: false }, {}, at('10:00')), 'Shop closed')
  assert.equal(orderBlock(shop, { available: false }, at('10:00')), 'Sold out')
  assert.equal(orderBlock(shop, {}, at('10:00')), '')
})
