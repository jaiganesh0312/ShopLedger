'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// These are in-memory order-shaped fixtures. gstRate is intentionally absent,
// as routes/orders.js persists HSN but does not persist a resolved GST rate.
const cases = [
  {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Toor Dal', sku: 'GRN-002', price: 165, qty: 2, hsn: '0713', gstRate: undefined },
      { name: 'Ghee', sku: 'DRY-001', price: 450, qty: 1, hsn: '0405', gstRate: undefined }
    ],
    invoiceExpected: { subtotal: 780, discount: 0, tax: 70.5, total: 850.5, rates: [5, 12] },
    checkoutExpected: { subtotal: 780, discount: 0, tax: 70.5, total: 850.5, rates: [5, 12] }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006', gstRate: undefined },
      { name: 'Tea', sku: 'BEV-001', price: 140, qty: 1, hsn: '0902', gstRate: undefined }
    ],
    invoiceExpected: { subtotal: 780, discount: 78, tax: 51.48, total: 753.48, rates: [5, 18] },
    checkoutExpected: { subtotal: 780, discount: 78, tax: 51.48, total: 753.48, rates: [5, 18] }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut Oil', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508', gstRate: undefined }
    ],
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, rates: [5] },
    checkoutExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, rates: [5] }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', sku: 'BEV-001', price: 140, qty: 2, hsn: '0902', gstRate: undefined },
      { name: 'Coffee', sku: 'BEV-002', price: 310, qty: 1, hsn: '0901', gstRate: undefined }
    ],
    invoiceExpected: { subtotal: 590, discount: 0, tax: 106.2, total: 696.2, rates: [18, 18] },
    checkoutExpected: { subtotal: 590, discount: 0, tax: 106.2, total: 696.2, rates: [18, 18] }
  }
];

for (const c of cases) {
  test(`CURRENT BEHAVIOUR: order #${c.id} invoice calculation`, () => {
    const actual = invoice.computeInvoiceFigures({ items: c.items, coupon: c.coupon });
    const checkout = pricing.computeTotals(c.items, c.coupon);

    assert.deepEqual(
      { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total,
        rates: actual.rows.map((row) => row.gstPercent) },
      c.invoiceExpected
    );
    assert.deepEqual(
      { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax, total: checkout.total,
        rates: checkout.lines.map((line) => line.gstPercent) },
      c.checkoutExpected
    );
    assert.deepEqual(
      { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax, total: actual.total,
        rates: actual.rows.map((row) => row.gstPercent) },
      c.checkoutExpected
    );
    assert.equal(actual.cgst, checkout.cgst);
    assert.equal(actual.sgst, checkout.sgst);
    assert.deepEqual(
      actual.rows.map((row) => ({ gstPercent: row.gstPercent, lineTax: row.lineTax })),
      checkout.lines.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.tax }))
    );
  });
}
