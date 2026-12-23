(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CardWiseEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PIXEL_PACKS = [
    {
      id: 'dining',
      label: 'Dining & Entertainment',
      merchantsLabel: 'Zomato, BookMyShow',
      categories: ['zomato', 'bms']
    },
    {
      id: 'travel',
      label: 'Travel',
      merchantsLabel: 'MakeMyTrip, Uber',
      categories: ['makemytrip', 'uber']
    },
    {
      id: 'grocery',
      label: 'Grocery',
      merchantsLabel: 'Blinkit, Reliance Smart Bazaar',
      categories: ['blinkit', 'smart_bazaar']
    },
    {
      id: 'electronics',
      label: 'Electronics',
      merchantsLabel: 'Croma, Reliance Digital',
      categories: ['croma', 'reliance_digital']
    },
    {
      id: 'fashion',
      label: 'Fashion',
      merchantsLabel: 'Nykaa, Myntra',
      categories: ['nykaa', 'myntra']
    }
  ];

  const PIXEL_ECOM_CHOICES = [
    { id: 'amazon', label: 'Amazon' },
    { id: 'flipkart', label: 'Flipkart' },
    { id: 'payzapp', label: 'PayZapp' }
  ];

  const CATEGORIES = [
    // Everyday Shops & Malls
    { id: 'general_mall', label: 'Shop / Mall / Apparel', group: 'Shops & Malls', icon: '🛍️', hint: 'Retail stores, clothing, footwear, local shops' },
    { id: 'dining', label: 'Restaurant / Cafe / Food Court', group: 'Shops & Malls', icon: '🍽️', hint: 'Dine-in, cafes, mall food courts' },
    { id: 'grocery', label: 'Supermarket / Kirana / Grocery', group: 'Shops & Malls', icon: '🛒', hint: 'DMart, local kirana, supermarkets' },
    { id: 'electronics', label: 'Electronics Store (General)', group: 'Shops & Malls', icon: '📱', hint: 'Mobile/laptop shops (other than Croma/Reliance)' },
    { id: 'pharmacy', label: 'Pharmacy / Clinic / Health', group: 'Shops & Malls', icon: '💊', hint: 'Medical stores, hospitals, diagnostics' },
    { id: 'jewelry', label: 'Gold / Jewelry', group: 'Shops & Malls', icon: '💍', hint: 'Tanishq, Kalyan, local jewelers' },

    // Popular Mall & App Brands
    { id: 'croma', label: 'Croma', group: 'Specific Brands', icon: '🔌', hint: 'Croma store or croma.com' },
    { id: 'reliance_digital', label: 'Reliance Digital', group: 'Specific Brands', icon: '💻', hint: 'Reliance Digital store/online' },
    { id: 'smart_bazaar', label: 'Reliance Smart Bazaar', group: 'Specific Brands', icon: '🧺', hint: 'Smart Bazaar supermarket' },
    { id: 'pvr', label: 'PVR / INOX Movies', group: 'Specific Brands', icon: '🎬', hint: 'PVR cinemas & app' },
    { id: 'zomato', label: 'Zomato', group: 'Specific Brands', icon: '🍔', hint: 'Zomato food / dining' },
    { id: 'swiggy', label: 'Swiggy', group: 'Specific Brands', icon: '🛵', hint: 'Swiggy food / Instamart' },
    { id: 'uber', label: 'Uber', group: 'Specific Brands', icon: '🚕', hint: 'Uber rides' },
    { id: 'bms', label: 'BookMyShow', group: 'Specific Brands', icon: '🎟️', hint: 'Movies & events' },
    { id: 'blinkit', label: 'Blinkit', group: 'Specific Brands', icon: '⚡', hint: 'Quick grocery' },
    { id: 'nykaa', label: 'Nykaa', group: 'Specific Brands', icon: '💄', hint: 'Beauty & fashion' },
    { id: 'myntra', label: 'Myntra', group: 'Specific Brands', icon: '👗', hint: 'Fashion online' },
    { id: 'flipkart', label: 'Flipkart', group: 'Specific Brands', icon: '📦', hint: 'Flipkart shopping' },
    { id: 'amazon', label: 'Amazon', group: 'Specific Brands', icon: '🛒', hint: 'Amazon India' },
    { id: 'cleartrip', label: 'Cleartrip', group: 'Specific Brands', icon: '✈️', hint: 'Flights & hotels' },
    { id: 'makemytrip', label: 'MakeMyTrip', group: 'Specific Brands', icon: '🧳', hint: 'Travel bookings' },
    { id: 'scapia_travel', label: 'Scapia App Travel', group: 'Specific Brands', icon: '🛫', hint: 'Flights, hotels, trains on Scapia app' },

    // Bills & Special
    { id: 'fuel', label: 'Fuel / Petrol Pump', group: 'Bills & Special', icon: '⛽', hint: 'Petrol, diesel, CNG' },
    { id: 'utility', label: 'Utility / Electricity / WiFi / Mobile', group: 'Bills & Special', icon: '💡', hint: 'Bills & recharges' },
    { id: 'insurance', label: 'Insurance Premium', group: 'Bills & Special', icon: '🛡️', hint: 'Life, health, vehicle insurance' },
    { id: 'education', label: 'School / College / Education', group: 'Bills & Special', icon: '🎓', hint: 'Fees & coaching' },
    { id: 'rent', label: 'Rent / Govt / Tax / Wallet', group: 'Bills & Special', icon: '🏛️', hint: 'Rent, municipal/govt, wallet load' }
  ];

  const DEFAULT_STATE = {
    pixelPacks: ['electronics', 'dining'],
    pixelEcom: 'amazon',
    preferPureCash: false,
    kotakAbove2L: false,
    usage: {
      pixelPackPtsUsed: 0,       // max 500/mo
      pixelEcomPtsUsed: 0,       // max 500/mo
      pixelUpiPtsUsed: 0,        // max 500/mo
      pixelInsurancePtsUsed: 0,  // max 2000/mo
      flipkartAxisMyntraCbUsed: 0,   // max 4000/qtr
      flipkartAxisFlipkartCbUsed: 0, // max 4000/qtr
      flipkartAxisCleartripCbUsed: 0,// max 4000/qtr
      scapiaUtilitySpendUsed: 0,     // max 20000/mo
      scapiaCycleSpend: 0            // 20000/cycle for lounge
    }
  };

  function mergeState(partial) {
    const p = partial || {};
    return {
      pixelPacks: Array.isArray(p.pixelPacks) && p.pixelPacks.length > 0 ? p.pixelPacks.slice(0, 2) : DEFAULT_STATE.pixelPacks.slice(),
      pixelEcom: p.pixelEcom || DEFAULT_STATE.pixelEcom,
      preferPureCash: Boolean(p.preferPureCash),
      kotakAbove2L: Boolean(p.kotakAbove2L),
      usage: Object.assign({}, DEFAULT_STATE.usage, p.usage || {})
    };
  }

  function isPixelPackCategory(category, pixelPacks) {
    for (const packId of pixelPacks) {
      const pack = PIXEL_PACKS.find((x) => x.id === packId);
      if (pack && pack.categories.includes(category)) {
        return pack;
      }
    }
    return null;
  }

  function roundMoney(val) {
    return Math.round(val * 100) / 100;
  }

  /**
   * Evaluate all cards for a given payment context.
   * @param {Object} input
   * @param {'pos'|'upi'|'online'} input.mode
   * @param {string} input.category
   * @param {number} input.amount
   * @param {Object} state
   */
  function recommendCards(input, rawState) {
    const state = mergeState(rawState);
    const mode = input.mode || 'pos';
    const category = input.category || 'general_mall';
    const amount = Math.max(0, Number(input.amount) || 0);
    const results = [];

    // 1. SCAPIA BOB (VISA)
    {
      const supported = mode !== 'upi';
      const excluded = ['fuel', 'rent', 'insurance', 'education'].includes(category);
      let ratePct = 0;
      let rewardValue = 0;
      let rewardLabel = 'Travel Coins';
      let reason = '';
      let warning = '';

      if (!supported) {
        reason = 'Visa variant cannot be scanned on UPI QR codes.';
      } else if (excluded) {
        reason = 'Excluded category on Scapia BOB (0 Scapia Coins).';
      } else if (amount > 0 && amount < 20) {
        reason = 'Minimum ₹20 transaction required to earn Scapia Coins.';
      } else if (category === 'scapia_travel') {
        ratePct = 4.0;
        rewardValue = roundMoney(amount * 0.04);
        reason = '20 Scapia Coins/₹100 (4% travel value) on Scapia App bookings — no cap.';
      } else if (category === 'utility') {
        const rem = Math.max(0, 20000 - state.usage.scapiaUtilitySpendUsed);
        const eligibleAmt = Math.min(amount, rem);
        rewardValue = roundMoney(eligibleAmt * 0.02);
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (rem > 0 ? 2.0 : 0);
        reason = '10 Scapia Coins/₹100 (2% travel value) on utilities up to ₹20,000/month.';
        if (amount > rem) {
          warning = `Utility ₹20,000/mo cap hit (₹${Math.round(rem)} eligible left).`;
        }
      } else {
        ratePct = 2.0;
        rewardValue = roundMoney(amount * 0.02);
        reason = '10 Scapia Coins/₹100 (2% travel value) on all POS/online retail — uncapped.';
        if (category === 'jewelry') {
          warning = 'Verify jeweler MCC — some gold/jewelry MCCs may be excluded.';
        }
      }

      if (supported && !excluded && ratePct > 0 && state.usage.scapiaCycleSpend < 20000) {
        const needed = Math.max(0, 20000 - state.usage.scapiaCycleSpend);
        warning = (warning ? warning + ' ' : '') + `Also counts toward ₹20k lounge unlock (₹${needed.toLocaleString('en-IN')} to go).`;
      }

      results.push({
        id: 'scapia-visa',
        name: 'Scapia BOB',
        network: 'Visa',
        rewardType: 'travel',
        rewardBadge: 'Travel Coins',
        supported,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(supported, ratePct, rewardValue, 'travel', state.preferPureCash)
      });
    }

    // 2. SCAPIA BOB (RUPAY)
    {
      const supported = true; // RuPay works on UPI, POS, and online
      const excluded = ['fuel', 'rent', 'insurance', 'education'].includes(category);
      let ratePct = 0;
      let rewardValue = 0;
      let reason = '';
      let warning = '';

      if (excluded) {
        reason = 'Excluded category on Scapia BOB (0 Scapia Coins).';
      } else if (amount > 0 && amount < 500) {
        reason = 'TRAP: Scapia RuPay earns 0 Coins below ₹500 per transaction!';
        warning = 'Requires ₹500+ on RuPay/UPI.';
      } else if (category === 'scapia_travel') {
        ratePct = 4.0;
        rewardValue = roundMoney(amount * 0.04);
        reason = '20 Scapia Coins/₹100 (4% travel value) in Scapia App.';
      } else if (category === 'utility') {
        const rem = Math.max(0, 20000 - state.usage.scapiaUtilitySpendUsed);
        const eligibleAmt = Math.min(amount, rem);
        rewardValue = roundMoney(eligibleAmt * 0.01);
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (rem > 0 ? 1.0 : 0);
        reason = '5 Scapia Coins/₹100 (1% travel value) on ₹500+ utilities up to ₹20,000/mo.';
        if (amount > rem) {
          warning = `Utility ₹20,000/mo cap hit (₹${Math.round(rem)} eligible left).`;
        }
      } else {
        ratePct = 1.0;
        rewardValue = roundMoney(amount * 0.01);
        reason = '5 Scapia Coins/₹100 (1% travel value) on ₹500+ UPI & RuPay spends — uncapped.';
        if (mode !== 'upi') {
          warning = 'Use your Scapia Visa instead for 2% (double) on card swipe/online!';
        }
      }

      results.push({
        id: 'scapia-rupay',
        name: 'Scapia BOB',
        network: 'RuPay (UPI)',
        rewardType: 'travel',
        rewardBadge: 'Travel Coins',
        supported,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(supported, ratePct, rewardValue, 'travel', state.preferPureCash)
      });
    }

    // 3. FLIPKART AXIS BANK
    {
      const supported = mode !== 'upi';
      const excluded = ['fuel', 'rent', 'utility', 'insurance', 'education', 'jewelry'].includes(category);
      let ratePct = 0;
      let rewardValue = 0;
      let reason = '';
      let warning = '';

      if (!supported) {
        reason = 'Visa/Mastercard — cannot be used for UPI QR scan.';
      } else if (excluded) {
        reason = category === 'jewelry'
          ? 'Excluded: Gold & jewelry earn 0% cashback on Flipkart Axis.'
          : 'Excluded category on Flipkart Axis (0% cashback).';
      } else if (category === 'myntra') {
        const remCb = Math.max(0, 4000 - state.usage.flipkartAxisMyntraCbUsed);
        const rawCb = amount * 0.075;
        rewardValue = roundMoney(Math.min(rawCb, remCb));
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remCb > 0 ? 7.5 : 0);
        reason = '7.5% real statement cashback on Myntra (capped at ₹4,000/quarter).';
        if (rawCb > remCb) {
          warning = `Quarterly ₹4,000 Myntra cap reached (₹${Math.round(remCb)} left).`;
        }
      } else if (category === 'flipkart') {
        const remCb = Math.max(0, 4000 - state.usage.flipkartAxisFlipkartCbUsed);
        const rawCb = amount * 0.05;
        rewardValue = roundMoney(Math.min(rawCb, remCb));
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remCb > 0 ? 5.0 : 0);
        reason = '5% real statement cashback on Flipkart (capped at ₹4,000/quarter).';
        if (rawCb > remCb) {
          warning = `Quarterly ₹4,000 Flipkart cap reached (₹${Math.round(remCb)} left).`;
        }
      } else if (category === 'cleartrip') {
        const remCb = Math.max(0, 4000 - state.usage.flipkartAxisCleartripCbUsed);
        const rawCb = amount * 0.05;
        rewardValue = roundMoney(Math.min(rawCb, remCb));
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remCb > 0 ? 5.0 : 0);
        reason = '5% real statement cashback on Cleartrip (capped at ₹4,000/quarter).';
        if (rawCb > remCb) {
          warning = `Quarterly ₹4,000 Cleartrip cap reached (₹${Math.round(remCb)} left).`;
        }
      } else if (['swiggy', 'uber', 'pvr'].includes(category)) {
        ratePct = 4.0;
        rewardValue = roundMoney(amount * 0.04);
        reason = '4% UNLIMITED statement cashback on preferred partner (Swiggy/Uber/PVR).';
      } else {
        ratePct = 1.0;
        rewardValue = roundMoney(amount * 0.01);
        reason = '1% UNLIMITED direct statement cashback on offline shops & general retail.';
      }

      results.push({
        id: 'flipkart-axis',
        name: 'Flipkart Axis Bank',
        network: 'Visa / MC',
        rewardType: 'cash',
        rewardBadge: 'Statement Cash',
        supported,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(supported, ratePct, rewardValue, 'cash', state.preferPureCash)
      });
    }

    // 4. HDFC PIXEL PLAY (VISA for POS/Online, RUPAY for UPI)
    {
      const isUpi = mode === 'upi';
      const excluded = ['fuel', 'rent'].includes(category);
      const packMatch = isPixelPackCategory(category, state.pixelPacks);
      const ecomMatch = category === state.pixelEcom;
      let ratePct = 0;
      let rewardValue = 0;
      let reason = '';
      let warning = '';

      if (excluded) {
        reason = category === 'fuel'
          ? '0% CashPoints on fuel (only 1% fuel surcharge waiver applies).'
          : 'Excluded category on HDFC Pixel Play (0% CashPoints).';
      } else if (isUpi) {
        const remPts = Math.max(0, 500 - state.usage.pixelUpiPtsUsed);
        const rawPts = amount * 0.01;
        rewardValue = roundMoney(Math.min(rawPts, remPts));
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remPts > 0 ? 1.0 : 0);
        reason = '1% CashPoints (₹1/pt via PayZapp) on RuPay UPI spends, capped at ₹500/month.';
        if (packMatch) {
          warning = `Tip: Paying via card/online at ${packMatch.merchantsLabel} earns 5% instead of 1% UPI!`;
        } else if (rawPts > remPts) {
          warning = `Monthly ₹500 UPI CashPoints cap reached (₹${Math.round(remPts)} left).`;
        }
      } else if (packMatch) {
        const remPts = Math.max(0, 500 - state.usage.pixelPackPtsUsed);
        const raw5 = amount * 0.05;
        if (raw5 <= remPts) {
          rewardValue = roundMoney(raw5);
          ratePct = 5.0;
        } else {
          const overflowAmt = Math.max(0, amount - (remPts / 0.05));
          rewardValue = roundMoney(remPts + overflowAmt * 0.01);
          ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remPts > 0 ? 5.0 : 1.0);
          warning = `5% Pack cap (500 pts/mo) partially/fully used — ₹${Math.round(remPts)} at 5%, rest at 1% base.`;
        }
        reason = `5% CashPoints via your selected "${packMatch.label}" pack (500 pts/mo combined cap).`;
      } else if (ecomMatch) {
        const remPts = Math.max(0, 500 - state.usage.pixelEcomPtsUsed);
        const raw3 = amount * 0.03;
        if (raw3 <= remPts) {
          rewardValue = roundMoney(raw3);
          ratePct = 3.0;
        } else {
          const overflowAmt = Math.max(0, amount - (remPts / 0.03));
          rewardValue = roundMoney(remPts + overflowAmt * 0.01);
          ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remPts > 0 ? 3.0 : 1.0);
          warning = `3% E-com cap (500 pts/mo) partially/fully used — excess earns 1%.`;
        }
        reason = `3% CashPoints on your chosen platform (${state.pixelEcom.toUpperCase()}), 500 pts/mo cap.`;
      } else if (category === 'insurance') {
        const remPts = Math.max(0, 2000 - state.usage.pixelInsurancePtsUsed);
        const rawPts = amount * 0.01;
        rewardValue = roundMoney(Math.min(rawPts, remPts));
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : (remPts > 0 ? 1.0 : 0);
        reason = '1% CashPoints on insurance (capped at 2,000 CashPoints/month).';
        if (rawPts > remPts) {
          warning = `Monthly 2,000 pts insurance cap hit.`;
        }
      } else {
        ratePct = 1.0;
        rewardValue = roundMoney(amount * 0.01);
        reason = '1% CashPoints (₹1/pt via PayZapp) on general retail & utilities.';
        if (category === 'jewelry') {
          warning = 'Note: Gold/jewelry transactions cannot be converted to Pay in Parts EMI.';
        }
      }

      results.push({
        id: isUpi ? 'pixel-rupay' : 'pixel-visa',
        name: 'HDFC Pixel Play',
        network: isUpi ? 'RuPay (UPI)' : 'Visa',
        rewardType: 'cash',
        rewardBadge: 'CashPoints (₹1)',
        supported: true,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(true, ratePct, rewardValue, 'cash', state.preferPureCash)
      });
    }

    // 5. INDUSIND PLATINUM RUPAY
    {
      const supported = true;
      const excluded = category === 'fuel';
      const isSpecial = ['utility', 'insurance', 'education', 'rent'].includes(category);
      let ratePct = 0;
      let rewardValue = 0;
      let reason = '';
      let warning = '';

      if (excluded) {
        reason = '0% points on fuel (1% surcharge waiver on ₹400–₹4,000 only).';
      } else {
        const ptsPer100 = isSpecial ? 0.7 : (mode === 'upi' ? 2 : 1);
        const ptsEarned = Math.floor(amount / 100) * ptsPer100;
        rewardValue = roundMoney(ptsEarned * 0.35);
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : roundMoney(ptsPer100 * 0.35);
        if (amount > 0 && amount < 100) {
          reason = 'Earns 0 points under ₹100 (points awarded per full ₹100 spent).';
        } else if (isSpecial) {
          reason = '0.7 RP/₹100 (≈0.25% value at ₹0.35/pt) on utilities/insurance/govt/edu.';
        } else if (mode === 'upi') {
          reason = '2 RP/₹100 (≈0.70% value at ₹0.35/pt) on UPI QR spends.';
        } else {
          reason = '1 RP/₹100 (≈0.35% value at ₹0.35/pt) on non-UPI POS/online spends.';
        }
        warning = 'Note: ~₹100 redemption fee applies when redeeming IndusInd points.';
      }

      results.push({
        id: 'indusind-rupay',
        name: 'IndusInd Platinum',
        network: 'RuPay (UPI)',
        rewardType: 'points',
        rewardBadge: 'Points (₹0.35)',
        supported,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(supported, ratePct, rewardValue, 'points', state.preferPureCash)
      });
    }

    // 6. ICICI CORAL RUPAY
    {
      const supported = true;
      const excluded = ['fuel', 'rent'].includes(category);
      const isReduced = ['utility', 'insurance'].includes(category);
      let ratePct = 0;
      let rewardValue = 0;
      let reason = '';
      let warning = '';

      if (excluded) {
        reason = 'Excluded category on ICICI Coral RuPay (0 points).';
      } else {
        const ptsPer100 = isReduced ? 1 : 2;
        const ptsEarned = Math.floor(amount / 100) * ptsPer100;
        rewardValue = roundMoney(ptsEarned * 0.25);
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : roundMoney(ptsPer100 * 0.25);
        if (amount > 0 && amount < 100) {
          reason = 'Earns 0 points under ₹100 (points awarded per full ₹100 spent).';
        } else if (isReduced) {
          reason = '1 RP/₹100 (≈0.25% value at ₹0.25/pt) on utility & insurance.';
        } else {
          reason = '2 RP/₹100 (≈0.50% value at ₹0.25/pt) on UPI & retail spends.';
        }
        warning = 'Note: ₹99 + GST redemption fee per redemption — accumulate points first.';
      }

      results.push({
        id: 'icici-coral-rupay',
        name: 'ICICI Coral',
        network: 'RuPay (UPI)',
        rewardType: 'points',
        rewardBadge: 'Points (₹0.25)',
        supported,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(supported, ratePct, rewardValue, 'points', state.preferPureCash)
      });
    }

    // 7. KOTAK LEAGUE VISA
    {
      const supported = mode !== 'upi';
      const excluded = ['fuel', 'rent'].includes(category);
      const isAccel = state.kotakAbove2L || [
        'electronics', 'croma', 'reliance_digital', 'smart_bazaar',
        'makemytrip', 'cleartrip', 'scapia_travel'
      ].includes(category);
      let ratePct = 0;
      let rewardValue = 0;
      let reason = '';
      let warning = '';

      if (!supported) {
        reason = 'Visa card — cannot be used for UPI QR scan.';
      } else if (excluded) {
        reason = 'Excluded category on Kotak League Visa (0 points).';
      } else {
        const ptsPer150 = isAccel ? 8 : 4;
        const ptsEarned = Math.floor(amount / 150) * ptsPer150;
        const ptValue = state.preferPureCash ? 0.07 : 0.10;
        rewardValue = roundMoney(ptsEarned * ptValue);
        ratePct = amount > 0 ? roundMoney((rewardValue / amount) * 100) : roundMoney((ptsPer150 / 150) * ptValue * 100);
        if (amount > 0 && amount < 150) {
          reason = 'Earns 0 points under ₹150 (points awarded per full ₹150 spent).';
        } else if (isAccel) {
          reason = `8 RP/₹150 (${state.preferPureCash ? '0.37% cash' : '0.53% vouchers'}) on accelerated category.`;
        } else {
          reason = `4 RP/₹150 (${state.preferPureCash ? '0.19% cash' : '0.27% vouchers'}) on base spends.`;
        }
        warning = 'Redeem via Kotak Rewards vouchers (₹0.10/pt) rather than cash (₹0.07/pt).';
      }

      results.push({
        id: 'kotak-league',
        name: 'Kotak League',
        network: 'Visa',
        rewardType: 'points',
        rewardBadge: state.preferPureCash ? 'Points (₹0.07)' : 'Vouchers (₹0.10)',
        supported,
        excluded,
        ratePct,
        rewardValue,
        reason,
        warning,
        score: computeScore(supported, ratePct, rewardValue, 'points', state.preferPureCash)
      });
    }

    // Sort highest score first; break ties by cash > travel > points, then unlimited > capped
    results.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const tier = { cash: 3, travel: 2, points: 1 };
      return (tier[b.rewardType] || 0) - (tier[a.rewardType] || 0);
    });

    return {
      mode,
      category,
      amount,
      preferPureCash: state.preferPureCash,
      winner: results[0],
      ranked: results
    };
  }

  function computeScore(supported, ratePct, rewardValue, rewardType, preferPureCash) {
    if (!supported) return -1000;
    let base = rewardValue > 0 ? rewardValue : ratePct;
    if (ratePct === 0) return 0;
    if (preferPureCash) {
      if (rewardType === 'cash') base += 10000; // Prioritize real cash/CashPoints over travel coins/points
      else if (rewardType === 'travel') base += 5000;
      else base += 1000;
    } else {
      // Tie-breaker bonus for real cash over points when effective value is identical
      if (rewardType === 'cash') base += 0.02;
      else if (rewardType === 'travel') base += 0.01;
    }
    return base;
  }

  return {
    PIXEL_PACKS,
    PIXEL_ECOM_CHOICES,
    CATEGORIES,
    DEFAULT_STATE,
    mergeState,
    recommendCards
  };
}));
