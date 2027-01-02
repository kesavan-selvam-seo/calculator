'use strict';

// A single US plan, with the 2027 dollar limits held fixed (IRS Notice 2026-66).
function project401k({balance, salary, age, retire, rate, match, cap, growth,
                      raise = 0, periods = 12, catchUp = true}) {
  const limits = {deferral: 25500, compensation: 375000, additions: 75000};
  const factor = (1 + growth / 100) ** (1 / periods);
  let paid = balance, totalEmployee = 0, totalMatch = 0;
  const rows = [{age, balance, paid}];
  for (let endAge = age + 1; endAge <= retire; endAge++) {
    const extra = !catchUp || endAge < 50 ? 0 :
      (endAge >= 60 && endAge <= 63 ? 11750 : 8500);
    const pay = Math.min(salary, limits.compensation);
    const requested = salary * rate / 100;
    const employee = Math.min(requested, limits.deferral + extra, salary);
    // Catch-up deferrals are outside the annual additions ceiling.
    const regular = Math.min(employee, limits.deferral);
    const room = Math.max(0, Math.min(salary, limits.additions) - regular);
    const target = Math.min(employee, pay * cap / 100) * match / 100;
    const employer = Math.min(target, room);
    const limited = requested > employee || target > employer ||
      (salary > pay && employee > pay * cap / 100 && match * cap > 0);
    const before = balance;
    const deposit = employee + employer;
    for (let i = 0; i < periods; i++) balance = balance * factor + deposit / periods;
    totalEmployee += employee;
    totalMatch += employer;
    paid += deposit;
    rows.push({age:endAge, salary, employee, employer, balance, paid, limited,
               gain:balance - before - deposit, totalEmployee, totalMatch});
    salary *= 1 + raise / 100;
  }
  return rows;
}

if (typeof module !== 'undefined' && module.exports) module.exports = project401k;
