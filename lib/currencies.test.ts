import assert from 'node:assert/strict'
import test from 'node:test'

import { formatLocalPrice, formatNumber, type Lang } from './currencies'

test('prices preserve fractional amounts with a decimal comma', () => {
  assert.equal(formatLocalPrice(19.99, 'ar', 'USD'), '19,99 $')
  assert.equal(formatLocalPrice(0.99, 'ar', 'USD'), '0,99 $')
})

test('prices always show two decimal places', () => {
  assert.equal(formatLocalPrice(19, 'en', 'USD'), '19,00 $')
  assert.equal(formatLocalPrice(19.9, 'en', 'USD'), '19,90 $')
  assert.equal(formatLocalPrice(0, 'en', 'USD'), '0,00 $')
})

test('converted prices round rather than truncate fractional amounts', () => {
  assert.equal(formatLocalPrice(19.99, 'ar', 'SAR'), '74,96 ر.س')
  assert.equal(formatLocalPrice(19.99, 'ar', 'EGP'), '959,52 ج.م')
})

test('prices distinguish thousands separators from decimal commas', () => {
  assert.equal(formatLocalPrice(1234.56, 'ar', 'USD'), '1.234,56 $')
})

test('prices use the same decimal comma and Latin digits in every language', () => {
  const languages: Lang[] = ['ar', 'en', 'fr', 'es', 'pt']

  for (const language of languages) {
    assert.equal(formatLocalPrice(19.99, language, 'USD'), '19,99 $')
  }
})

test('unknown currencies retain the USD fallback', () => {
  assert.equal(formatLocalPrice(19.99, 'ar', 'UNKNOWN'), '19,99 $')
})

test('non-price number formatting stays unchanged', () => {
  assert.equal(formatNumber(1234), '1,234')
})
