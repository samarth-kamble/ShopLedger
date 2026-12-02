'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function makeOrder(id, items, coupon) {
  return { id, items, coupon: coupon || '' };
}

function compare(order, expectedInvoice, expectedCheckout) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
    },
    expectedInvoice
  );
  assert.deepEqual(
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total },
    expectedCheckout
  );
}

test('CURRENT BEHAVIOUR: order #1001 invoice uses supplied 5% and 12% rates without a coupon', () => {
  compare(makeOrder(1001, [
    { name: 'Dal', sku: 'DAL-1', hsn: '0713', gstRate: 5, price: 200, qty: 1 },
    { name: 'Ghee', sku: 'GHEE-1', hsn: '0405', gstRate: 12, price: 400, qty: 1 }
  ]), {
    subtotal: 600, discount: 0, tax: 58, cgst: 29, sgst: 29, total: 658,
    rows: [{ gstPercent: 5, line: 200, lineTax: 10 }, { gstPercent: 12, line: 400, lineTax: 48 }]
  }, { subtotal: 600, discount: 0, tax: 58, total: 658 });
});

test('CURRENT BEHAVIOUR: order #1002 SAVE10 invoice now matches checkout tax and discount', () => {
  compare(makeOrder(1002, [
    { name: 'Rice', sku: 'RICE-1', hsn: '1006', gstRate: 5, price: 500, qty: 1 },
    { name: 'Ghee', sku: 'GHEE-1', hsn: '0405', gstRate: 12, price: 500, qty: 1 }
  ], 'SAVE10'), {
    subtotal: 1000, discount: 100, tax: 76.5, cgst: 38.25, sgst: 38.25, total: 976.5,
    rows: [{ gstPercent: 5, line: 500, lineTax: 22.5 }, { gstPercent: 12, line: 500, lineTax: 54 }]
  }, { subtotal: 1000, discount: 100, tax: 76.5, total: 976.5 });
});

test('CURRENT BEHAVIOUR: order #1004 SAVE10 invoice applies the ₹150 cap before GST', () => {
  compare(makeOrder(1004, [
    { name: 'Dal', sku: 'DAL-1', hsn: '0713', gstRate: 5, price: 1120, qty: 1 },
    { name: 'Ghee', sku: 'GHEE-1', hsn: '0405', gstRate: 12, price: 1120, qty: 1 }
  ], 'SAVE10'), {
    subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65,
    rows: [{ gstPercent: 5, line: 1120, lineTax: 52.25 }, { gstPercent: 12, line: 1120, lineTax: 125.4 }]
  }, { subtotal: 2240, discount: 150, tax: 177.65, total: 2267.65 });
});

test('CURRENT BEHAVIOUR: order #1008 all-18% lines without a coupon agree with checkout', () => {
  compare(makeOrder(1008, [
    { name: 'Tea', sku: 'TEA-1', hsn: '0902', gstRate: 18, price: 500, qty: 2 }
  ]), {
    subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180,
    rows: [{ gstPercent: 18, line: 1000, lineTax: 180 }]
  }, { subtotal: 1000, discount: 0, tax: 180, total: 1180 });
});

test('invoice matches checkout HSN GST and capped coupon figures for order #1004', () => {
  const order = makeOrder(1004, [
    { name: 'Groundnut Oil', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2 }
  ], 'SAVE10');
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax, total: invoiceFigures.total },
    { subtotal: checkoutFigures.subtotal, discount: checkoutFigures.discount, tax: checkoutFigures.tax, total: checkoutFigures.total }
  );
  assert.deepEqual(
    invoiceFigures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax })),
    checkoutFigures.lines.map(({ gstPercent, gross, tax }) => ({ gstPercent, line: gross, lineTax: tax }))
  );
});
