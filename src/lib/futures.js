// Futures and forward math for the Futures & Forwards lessons and the Futures
// Margin Simulator. Pure functions so the worked examples in
// src/data/futuresCategory.js can be checked by tests/futures.test.js.
//
// Simplified on purpose: no fees, taxes, price limits, or intraday swings.
// Margin calls are checked once a day, at the settlement price.

const cents = (n) => Math.round(n * 100) / 100;

// The contracts the simulator offers. Contract sizes are the real exchange
// specs; the margins are round EXAMPLE figures in the right ballpark, because
// real ones change often (exchanges reset them as markets get calmer or wilder).
export const CONTRACTS = [
  {
    id: "micro-sp",
    label: "Micro S&P 500",
    name: "Micro E-mini S&P 500",
    multiplier: 5,
    unit: "index point",
    tick: 0.25,
    start: 6000,
    initialMargin: 1500,
    maintenanceMargin: 1350,
    sizeNote: "$5 for every point the S&P 500 moves · cash-settled",
  },
  {
    id: "corn",
    label: "Corn",
    name: "Corn",
    multiplier: 5000,
    unit: "bushel",
    tick: 0.01,
    start: 4.5,
    initialMargin: 1200,
    maintenanceMargin: 1100,
    sizeNote: "5,000 bushels · $50 for every 1¢ move",
  },
  {
    id: "crude",
    label: "Crude oil",
    name: "Crude oil (WTI)",
    multiplier: 1000,
    unit: "barrel",
    tick: 0.01,
    start: 70,
    initialMargin: 6000,
    maintenanceMargin: 5500,
    sizeNote: "1,000 barrels · $1,000 for every $1 move",
  },
];

export function getContract(id) {
  return CONTRACTS.find((c) => c.id === id) ?? null;
}

// Two weeks of market moves, in percent per trading day. The same moves are
// applied to whichever contract is chosen, so the only difference between
// contracts is how much money each percent is worth.
export const SCENARIOS = [
  {
    id: "choppy",
    label: "Choppy",
    summary: "Up a little, down a little, and back about where it started.",
    moves: [0.6, -0.9, 0.4, -0.7, 0.8, -0.5, 0.3, -0.6, 0.5, 0.2],
  },
  {
    id: "rally",
    label: "Steady climb",
    summary: "A good two weeks for buyers: small dips, a clear rise.",
    moves: [0.8, 0.5, -0.4, 1.2, 0.7, -0.3, 0.9, 0.6, -0.2, 0.8],
  },
  {
    id: "slide",
    label: "Slow slide",
    summary: "No single scary day, just one small drop after another.",
    moves: [-0.7, -0.9, 0.4, -1.1, -0.6, -1.0, 0.3, -0.8, -0.5, -0.9],
  },
  {
    id: "crash",
    label: "Crash",
    summary: "A nervous start, then one brutal day, like the crashes of 1987 or 2020.",
    moves: [-0.8, -1.4, 0.5, -2.6, -9.0, 2.2, -1.5, 1.0, -0.6, 0.8],
  },
  {
    id: "random",
    label: "Random",
    summary: "Ten made-up days with ordinary-sized moves. Shuffle for a new path.",
    moves: null,
  },
];

export function getScenario(id) {
  return SCENARIOS.find((s) => s.id === id) ?? null;
}

/** Small seeded random generator, so a "random" path can be replayed and tested. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ten daily moves (percent) drawn from a bell curve with a 1.2% typical size. */
export function randomMoves(seed, days = 10, typical = 1.2) {
  const rand = mulberry32(seed);
  const moves = [];
  for (let i = 0; i < days; i++) {
    // Box–Muller: two uniform numbers → one normally distributed number
    const u = Math.max(rand(), 1e-12);
    const v = rand();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    moves.push(Math.round(z * typical * 10) / 10);
  }
  return moves;
}

/** Round a price to the contract's smallest allowed step. */
export function roundToTick(price, tick) {
  return Math.round(Math.round(price / tick) * tick * 10000) / 10000;
}

/**
 * Daily settlement prices: the starting price, then one price per move.
 * Each move is a percent change from the previous day's price.
 */
export function pricePath(start, moves, tick) {
  const prices = [start];
  for (const move of moves) {
    const next = prices[prices.length - 1] * (1 + move / 100);
    prices.push(Math.max(tick, roundToTick(next, tick)));
  }
  return prices;
}

/** Dollar value of everything a position controls. */
export function notionalValue(price, multiplier, contracts = 1) {
  return cents(price * multiplier * contracts);
}

/** How many dollars of exposure each dollar of margin controls. */
export function leverage(notional, margin) {
  return notional / margin;
}

/** The price move, in percent, that would wipe out the whole margin deposit. */
export function wipeoutMovePct(notional, margin) {
  return (margin / notional) * 100;
}

/**
 * Profit or loss on a forward (or a futures contract held to the end).
 * The buyer (long) gains when the market price ends above the agreed price;
 * the seller (short) gains when it ends below. One side's gain is the other's loss.
 */
export function forwardPL({ side, agreedPrice, marketPrice, quantity }) {
  const perUnit = side === "short" ? agreedPrice - marketPrice : marketPrice - agreedPrice;
  return cents(perUnit * quantity);
}

/** Total profit or loss on a futures position opened at `entry` and closed at `exit`. */
export function positionPL({ side, entry, exit, multiplier, contracts = 1 }) {
  const sign = side === "short" ? -1 : 1;
  return cents(sign * (exit - entry) * multiplier * contracts);
}

/**
 * Walk a futures position through its daily settlements.
 *
 * You open the account with `cash` (at least the initial margin; anything
 * above it is a cushion). Each day the price change is paid into or taken out
 * of the account (mark-to-market). If the balance ends a day below the
 * maintenance margin, there's a margin call:
 *   onMarginCall "deposit"   — you add cash back up to the initial margin
 *   onMarginCall "liquidate" — you don't, and the broker closes the position
 *                              at that day's price (the balance can be negative:
 *                              then you owe the broker the difference)
 *
 * Returns the day-by-day ledger and the totals. Every dollar figure is for the
 * whole position (all contracts); margins are per contract.
 */
export function simulateFutures({
  prices,
  multiplier,
  contracts = 1,
  side = "long",
  initialMargin,
  maintenanceMargin,
  cash,
  onMarginCall = "deposit",
}) {
  const sign = side === "short" ? -1 : 1;
  const initial = initialMargin * contracts;
  const maintenance = maintenanceMargin * contracts;
  const opening = Math.max(initial, cash ?? initial);

  let balance = opening;
  let deposited = opening;
  let marginCalls = 0;
  let closedOnDay = null;

  // afterPL is the balance once the day's gain or loss lands, before any
  // margin-call deposit; balance is where the account ends the day.
  const days = [
    {
      day: 0,
      price: prices[0],
      change: 0,
      pl: 0,
      afterPL: opening,
      call: 0,
      balance: opening,
      deposited: opening,
      closed: false,
    },
  ];

  for (let d = 1; d < prices.length; d++) {
    const change = prices[d] - prices[d - 1];
    const pl = cents(sign * change * multiplier * contracts);
    balance = cents(balance + pl);
    const afterPL = balance;

    let call = 0;
    let closed = false;
    if (balance < maintenance) {
      marginCalls += 1;
      call = cents(initial - balance);
      if (onMarginCall === "deposit") {
        deposited = cents(deposited + call);
        balance = initial;
      } else {
        closed = true;
        closedOnDay = d;
      }
    }

    days.push({
      day: d,
      price: prices[d],
      change: Math.round(change * 10000) / 10000,
      pl,
      afterPL,
      call,
      balance,
      deposited,
      closed,
    });
    if (closed) break;
  }

  const exitPrice = days[days.length - 1].price;
  return {
    days,
    entryPrice: prices[0],
    exitPrice,
    initial,
    maintenance,
    opening,
    deposited,
    finalBalance: balance,
    totalPL: cents(balance - deposited),
    marginCalls,
    closedOnDay,
    owed: balance < 0 ? cents(-balance) : 0,
    notional: notionalValue(prices[0], multiplier, contracts),
  };
}

/**
 * A short hedge: a producer (like a farmer) sells futures now and sells the
 * actual crop in the local cash market later. The futures gain or loss offsets
 * the change in the cash price.
 */
export function shortHedge({ futuresSold, futuresAtEnd, cashPrice, quantity }) {
  const futuresPL = cents((futuresSold - futuresAtEnd) * quantity);
  const cashSale = cents(cashPrice * quantity);
  const total = cents(cashSale + futuresPL);
  return { futuresPL, cashSale, total, effectivePrice: total / quantity, basis: cashPrice - futuresAtEnd };
}

/**
 * A long hedge: a buyer (like a cereal maker) buys futures now and buys the
 * actual grain in the cash market later. Returns the net cost after the
 * futures gain or loss.
 */
export function longHedge({ futuresBought, futuresAtEnd, cashPrice, quantity }) {
  const futuresPL = cents((futuresAtEnd - futuresBought) * quantity);
  const cashCost = cents(cashPrice * quantity);
  const netCost = cents(cashCost - futuresPL);
  return { futuresPL, cashCost, netCost, effectivePrice: netCost / quantity };
}

/**
 * Cost of carry: roughly where a futures price should sit. Buying now and
 * holding means paying interest (or giving it up) and paying for storage,
 * minus any income the asset pays while you hold it (like stock dividends).
 * Simple interest, which is close enough for periods of a year or less.
 *   spot         today's price
 *   rate         yearly interest rate (0.04 = 4%)
 *   years        time until delivery
 *   storageCost  total storage cost per unit over the period
 *   incomeYield  yearly income as a fraction of the price (dividends)
 */
export function futuresFairPrice({ spot, rate, years, storageCost = 0, incomeYield = 0 }) {
  return cents(spot * (1 + (rate - incomeYield) * years) + storageCost);
}

/**
 * What's left of $1 in a fund that keeps rolling futures while the actual
 * price never moves. Each roll sells the expiring contract at `near` and buys
 * the next one at `next`; that contract then drifts back to `near` by expiration.
 * Contango (next > near) shrinks the fund; backwardation (next < near) grows it.
 */
export function rollGrowth({ near, next, rolls }) {
  return (near / next) ** rolls;
}
