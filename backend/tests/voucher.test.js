const assert = require('assert');
const {
  calculateLineTotal,
  calculateInvoiceTotals,
  calculateBalance,
  isValidIndianPhone
} = require('../src/utils/calculations');

console.log('🧪 Starting SUN X ENERGY SOLUTIONS Invoice Unit Tests...\n');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Error: ${err.message}`);
    failed++;
  }
}

test('calculateLineTotal computes integer quantity * unit price', () => {
  assert.strictEqual(calculateLineTotal(4, 1500), 6000);
});

test('calculateLineTotal handles decimal quantity and paise accurately', () => {
  assert.strictEqual(calculateLineTotal(2.5, 199.99), 499.98);
});

test('calculateLineTotal rejects zero or negative quantity', () => {
  assert.throws(() => calculateLineTotal(0, 100), /Item quantity must be greater than zero/);
  assert.throws(() => calculateLineTotal(-2, 100), /Item quantity must be greater than zero/);
});

test('calculateLineTotal rejects negative unit price', () => {
  assert.throws(() => calculateLineTotal(1, -50), /Item unit price cannot be negative/);
});

test('calculateInvoiceTotals computes subtotal, tax, discount, total, and balance', () => {
  const result = calculateInvoiceTotals(
    [
      { description: 'Solar Panel', quantity: 2, unitPrice: 12000 },
      { description: 'Cable & Mounting', quantity: 1, unitPrice: 6000 }
    ],
    { taxPercent: 18, discount: 1000, advance: 10000 }
  );

  assert.strictEqual(result.subtotal, 30000);
  assert.strictEqual(result.taxAmount, 5400);
  assert.strictEqual(result.discount, 1000);
  assert.strictEqual(result.totalAmount, 34400);
  assert.strictEqual(result.balance, 24400);
  assert.strictEqual(result.items[0].total, 24000);
  assert.strictEqual(result.items[1].total, 6000);
});

test('calculateInvoiceTotals handles zero tax and discount', () => {
  const result = calculateInvoiceTotals(
    [{ description: 'Service Visit', quantity: 1, unitPrice: 1500 }],
    { taxPercent: 0, discount: 0, advance: 1500 }
  );

  assert.strictEqual(result.subtotal, 1500);
  assert.strictEqual(result.totalAmount, 1500);
  assert.strictEqual(result.balance, 0);
});

test('calculateInvoiceTotals rejects empty items array', () => {
  assert.throws(() => calculateInvoiceTotals([]), /At least one invoice item is required/);
});

test('calculateBalance computes remaining balance and rejects negative advance', () => {
  assert.strictEqual(calculateBalance(5000, 1200), 3800);
  assert.throws(() => calculateBalance(2000, -100), /Advance amount cannot be negative/);
});

test('isValidIndianPhone validates 10-digit and +91 numbers', () => {
  assert.strictEqual(isValidIndianPhone('9846458514'), true);
  assert.strictEqual(isValidIndianPhone('+91 98464 58514'), true);
  assert.strictEqual(isValidIndianPhone('12345'), false);
  assert.strictEqual(isValidIndianPhone('5123456789'), false);
});

console.log(`\n========================================`);
console.log(`Results: ${passed} Passed, ${failed} Failed`);
console.log(`========================================\n`);

process.exit(failed > 0 ? 1 : 0);
