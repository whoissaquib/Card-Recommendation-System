const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Engine = require('./cards-data.js');

function check(label, input, state, expectedId, expectedRate) {
  const res = Engine.recommendCards(input, state);
  assert.strictEqual(
    res.winner.id,
    expectedId,
    `${label}: expected winner ${expectedId}, got ${res.winner.id} (${res.winner.ratePct}%)`
  );
  if (expectedRate !== undefined) {
    assert.strictEqual(
      res.winner.ratePct,
      expectedRate,
      `${label}: expected rate ${expectedRate}%, got ${res.winner.ratePct}%`
    );
  }
  return res;
}

// 1. Mall POS (Max Value -> Scapia Visa 2%)
check('Mall POS Max Value', { mode: 'pos', category: 'general_mall', amount: 2000 }, {}, 'scapia-visa', 2.0);

// 2. Mall POS (Pure Cash -> Flipkart Axis 1%)
check('Mall POS Pure Cash', { mode: 'pos', category: 'general_mall', amount: 2000 }, { preferPureCash: true }, 'flipkart-axis', 1.0);

// 3. UPI < 500 -> Pixel Play RuPay (Scapia RuPay must be 0%)
const u250 = check('UPI ₹250', { mode: 'upi', category: 'grocery', amount: 250 }, {}, 'pixel-rupay', 1.0);
const scapia250 = u250.ranked.find((c) => c.id === 'scapia-rupay');
assert.strictEqual(scapia250.ratePct, 0, 'Scapia RuPay should earn 0% under ₹500');

// 4. UPI ₹1000 after Pixel Play UPI cap full -> Scapia RuPay 1%
check('UPI ₹1000 after Pixel cap', { mode: 'upi', category: 'general_mall', amount: 1000 }, { usage: { pixelUpiPtsUsed: 500 } }, 'scapia-rupay', 1.0);

// 5. Croma POS ₹8000 with Electronics pack -> Pixel Play Visa 5%
check('Croma Electronics Pack', { mode: 'pos', category: 'croma', amount: 8000 }, { pixelPacks: ['electronics', 'dining'] }, 'pixel-visa', 5.0);

// 6. PVR POS ₹1000 -> Flipkart Axis 4%
check('PVR Movie', { mode: 'pos', category: 'pvr', amount: 1000 }, {}, 'flipkart-axis', 4.0);

// 7. Myntra Online ₹3000 -> Flipkart Axis 7.5%
check('Myntra Online', { mode: 'online', category: 'myntra', amount: 3000 }, {}, 'flipkart-axis', 7.5);

// 8. Fuel ₹1500 -> 0% everywhere
const fuelRes = Engine.recommendCards({ mode: 'pos', category: 'fuel', amount: 1500 }, {});
assert.strictEqual(fuelRes.winner.ratePct, 0, 'Fuel should earn 0%');

// 9. Jewelry ₹20000 -> Flipkart Axis must be 0%
const jewRes = Engine.recommendCards({ mode: 'pos', category: 'jewelry', amount: 20000 }, {});
const fkJew = jewRes.ranked.find((c) => c.id === 'flipkart-axis');
assert.strictEqual(fkJew.ratePct, 0, 'Flipkart Axis must earn 0% on jewelry');

// 10. Utility ₹10000 -> Scapia Visa 2% (or Pixel Play Visa 1% if pure cash)
check('Utility Max Value', { mode: 'online', category: 'utility', amount: 10000 }, {}, 'scapia-visa', 2.0);
check('Utility Pure Cash', { mode: 'online', category: 'utility', amount: 10000 }, { preferPureCash: true }, 'pixel-visa', 1.0);

console.log('ALL 11 REWARD ENGINE TESTS PASSED!');

// Build single-file portable HTML for direct phone usage
const dir = __dirname;
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
const cardsJs = fs.readFileSync(path.join(dir, 'cards-data.js'), 'utf8');
const appJs = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');

html = html
  .replace('<link rel="manifest" href="./manifest.webmanifest" />', '')
  .replace('<link rel="icon" type="image/svg+xml" href="./icon.svg" />', '')
  .replace('<link rel="apple-touch-icon" href="./icon.svg" />', '')
  .replace('<link rel="stylesheet" href="./styles.css" />', `<style>\n${css}\n</style>`)
  .replace('<script src="./cards-data.js"></script>', `<script>\n${cardsJs}\n</script>`)
  .replace('<script src="./app.js"></script>', `<script>\n${appJs}\n</script>`);

fs.writeFileSync(path.join(dir, 'cardwise-portable.html'), html, 'utf8');
console.log('Generated cardwise-portable.html successfully.');
