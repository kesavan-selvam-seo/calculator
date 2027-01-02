'use strict';

// Calculations retain fractions until display. No matrix-cell rounding is assumed.
function payBreakdown(basic, factor, other, deductions, daRate = 0, hraRate = 0) {
  if (![basic, factor, other, deductions, daRate, hraRate].every(Number.isFinite) ||
      basic <= 0 || factor <= 0 || Math.min(other, deductions, daRate, hraRate) < 0) {
    throw new RangeError('Check pay, rates and deductions.');
  }
  const revised = basic * factor;
  const da = revised * daRate / 100;
  const hra = revised * hraRate / 100;
  const gross = revised + da + hra + other;
  return {basic:revised, da, hra, other, gross, deductions, net:gross-deductions};
}

if (typeof module !== 'undefined' && module.exports) module.exports = payBreakdown;
