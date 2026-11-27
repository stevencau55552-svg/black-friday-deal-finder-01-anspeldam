// DealRadar formatting and scoring helpers. All numbers on the site come from
// here so a discount percentage can never disagree with the prices beside it.

window.Format = (() => {
  const money = (n) =>
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Whole-percent discount of sale vs usual, computed — never stored.
  const discountPct = (deal) =>
    Math.round((1 - deal.sale / deal.usual) * 100);

  const savings = (deal) => deal.usual - deal.sale;

  // Signal bonus added to the raw discount when grading how real a deal is.
  // A verified new low counts for more than the same % with no history, and a
  // routine sale price counts for less.
  const SIGNAL_BONUS = {
    "new-low": 15,
    first: 12,
    rare: 12,
    strong: 8,
    doorbuster: 6,
    "no-history": 0,
    routine: -5,
  };

  // 0–100 grade: discount % plus the signal bonus, clamped.
  const dealScore = (deal) => {
    const raw = discountPct(deal) + (SIGNAL_BONUS[deal.signalKind] ?? 0);
    return Math.max(0, Math.min(100, Math.round(raw)));
  };

  const scoreWord = (score) =>
    score >= 70
      ? "Excellent"
      : score >= 50
        ? "Strong"
        : score >= 30
          ? "Decent"
          : "Weak";

  return { money, discountPct, savings, dealScore, scoreWord };
})();
