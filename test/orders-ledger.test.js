'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderFixture() {
  return { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };
}

function customerFixture() {
  return {
    nextSettlementId: 505,
    customers: [{ id: 1, name: 'Meera', openingBalance: 450,
      totalBilled: 1982.01, totalSettled: 1200, balance: 1232.01 }]
  };
}

function ids(list) {
  return list.map((order) => order.id);
}

test('CURRENT BEHAVIOUR: order list sorts by date', () => {
  assert.deepEqual(ids(orders.list(orderFixture())), [1, 2, 3]);
});

test('CURRENT BEHAVIOUR: date picker filters compare dates chronologically', () => {
  assert.deepEqual(ids(orders.list(orderFixture(), { from: '2022-01-01' })), [1, 2]);
  assert.deepEqual(ids(orders.list(orderFixture(), { to: '2022-02-28' })), [2, 3]);
  assert.deepEqual(ids(orders.list(orderFixture(), { from: '2022-01-01', to: '2022-02-28' })), [2]);
});

test('CURRENT BEHAVIOUR: date normalization returns sortable text', () => {
  assert.equal(dates.normalizeDateKey(' 2022-03-15 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(''), '');
  assert.equal(dates.normalizeDateKey('invalid'), 'invalid');
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('2022-04-01'), 'FY22-23');
});

test('CURRENT BEHAVIOUR: numeric settlement updates the balance', () => {
  const db = customerFixture();
  const result = ledger.recordSettlement(db, 1, 500, 'upi');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
  assert.equal(db.nextSettlementId, 506);
});

test('CURRENT BEHAVIOUR: string settlement updates the numeric total', () => {
  const db = customerFixture();
  const result = ledger.recordSettlement(db, 1, '500', 'upi');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlements are rejected', () => {
  for (const amount of [0, -1]) {
    const db = customerFixture();
    const result = ledger.recordSettlement(db, 1, amount);
    assert.deepEqual(result, { ok: false, error: 'Settlement amount must be greater than zero' });
    assert.deepEqual(db, customerFixture());
  }
});

test('CURRENT BEHAVIOUR: nonnumeric settlement is rejected', () => {
  const db = customerFixture();
  const result = ledger.recordSettlement(db, 1, 'abc');
  assert.deepEqual(result, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.deepEqual(db, customerFixture());
});

test('REGRESSION: order dates sort and filter chronologically', () => {
  assert.deepEqual(ids(orders.list(orderFixture())), [1, 2, 3]);
  assert.deepEqual(ids(orders.list(orderFixture(), { from: '2022-01-01', to: '2022-02-28' })), [2]);
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
});

test('REGRESSION: settlement amounts are numeric and invalid amounts are rejected', () => {
  for (const amount of [500, '500']) {
    const db = customerFixture();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, true);
    assert.equal(db.customers[0].totalSettled, 1700);
    assert.equal(db.customers[0].balance, 732.01);
  }
  for (const amount of [0, -1, 'abc', '', null, Infinity]) {
    const db = customerFixture();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, customerFixture());
  }
});
