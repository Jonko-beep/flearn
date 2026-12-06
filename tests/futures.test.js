// Unit tests for the futures math (src/lib/futures.js) and for the worked
// examples the Futures & Forwards lessons quote. If a lesson says a margin
// call costs $250, this is where that number is checked.

import test from "node:test";
import assert from "node:assert/strict";
import {
  CONTRACTS,
  SCENARIOS,
  forwardPL,
  futuresFairPrice,
  leverage,
  longHedge,
  notionalValue,
  positionPL,
  pricePath,
  randomMoves,
  roundToTick,
  rollGrowth,
  shortHedge,
  simulateFutures,
  wipeoutMovePct,
} from "../src/lib/futures.js";
import { getCategory } from "../src/data/curriculum.js";
import { glossary } from "../src/data/glossary.js";
import { achievements } from "../src/data/achievements.js";

const near = (actual, expected, tol = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${actual} ≠ ${expected}`);

const lessonText = (id) => getCategory("futures").lessons.find((l) => l.id === id).content;
const $ = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const quotes = (lessonId, ...figures) => {
  const text = lessonText(lessonId);
  for (const figure of figures) assert.ok(text.includes(figure), `${lessonId} quotes ${figure}`);
};

// The Micro E-mini S&P 500 example used across the margin and risk lessons.
const MICRO = { multiplier: 5, initialMargin: 1500, maintenanceMargin: 1350 };

// ── Forwards ─────────────────────────────────────────────────────────────

test("the corn forward: one side's gain is the other side's loss", () => {
  const deal = { agreedPrice: 4.5, quantity: 5000 };
  const farmerLow = forwardPL({ ...deal, side: "short", marketPrice: 3.8 });
  const buyerLow = forwardPL({ ...deal, side: "long", marketPrice: 3.8 });
  near(farmerLow, 3500);
  near(buyerLow, -3500);
  near(forwardPL({ ...deal, side: "short", marketPrice: 5.2 }), -3500);
  near(forwardPL({ ...deal, side: "long", marketPrice: 5.2 }), 3500);
  // If corn crashes to $3.00, the buyer is paying $7,500 over market.
  near(forwardPL({ ...deal, side: "long", marketPrice: 3 }), -7500);
  quotes("forwards-basics", "$4.50", "$3.80", "$5.20", $(3500), $(7500));
});

test("the currency forward locks a €100,000 bill at $110,000", () => {
  const deal = { side: "long", agreedPrice: 1.1, quantity: 100000 };
  near(1.1 * 100000, 110000, 1e-6);
  near(forwardPL({ ...deal, marketPrice: 1.2 }), 10000); // saved
  near(forwardPL({ ...deal, marketPrice: 1.0 }), -10000); // overpaid
  quotes("forwards-basics", "$110,000", "$10,000", "$1.20", "$1.00");
});

test("forwards are zero-sum at any final price", () => {
  for (const marketPrice of [0, 2.5, 4.5, 6, 11]) {
    const deal = { agreedPrice: 4.5, quantity: 5000, marketPrice };
    near(forwardPL({ ...deal, side: "long" }) + forwardPL({ ...deal, side: "short" }), 0);
  }
});

// ── Contract sizes ───────────────────────────────────────────────────────

test("notional values quoted in the futures basics lesson", () => {
  assert.equal(notionalValue(4.5, 5000), 22500); // corn
  assert.equal(notionalValue(70, 1000), 70000); // crude oil
  assert.equal(notionalValue(6000, 50), 300000); // E-mini S&P 500
  assert.equal(notionalValue(6000, 5), 30000); // Micro E-mini
  quotes("futures-basics", "$22,500", "$70,000", "$300,000", "$30,000");
});

test("simulator contracts use the real exchange sizes", () => {
  const byId = Object.fromEntries(CONTRACTS.map((c) => [c.id, c]));
  assert.equal(byId["micro-sp"].multiplier, 5);
  assert.equal(byId.corn.multiplier, 5000);
  assert.equal(byId.crude.multiplier, 1000);
  for (const c of CONTRACTS) {
    assert.ok(c.maintenanceMargin < c.initialMargin, `${c.id} maintenance sits below initial`);
    assert.ok(c.initialMargin < notionalValue(c.start, c.multiplier), `${c.id} is leveraged`);
    assert.equal(roundToTick(c.start, c.tick), c.start, `${c.id} starts on a tick`);
  }
});

// ── Margin and mark-to-market ────────────────────────────────────────────

test("the margin lesson's four-day walk-through", () => {
  const sim = simulateFutures({ prices: [6000, 6030, 5980, 5950, 5990], ...MICRO });
  const [, d1, d2, d3, d4] = sim.days;
  assert.equal(d1.pl, 150);
  assert.equal(d1.balance, 1650);
  assert.equal(d2.pl, -250);
  assert.equal(d2.balance, 1400);
  assert.equal(d3.pl, -150);
  assert.equal(d3.afterPL, 1250); // below the $1,350 maintenance margin
  assert.equal(d3.call, 250);
  assert.equal(d3.balance, 1500); // topped back up to the initial margin
  assert.equal(d4.pl, 200);
  assert.equal(d4.balance, 1700);
  assert.equal(sim.marginCalls, 1);
  assert.equal(sim.deposited, 1750);
  assert.equal(sim.finalBalance, 1700);
  assert.equal(sim.totalPL, -50);
  // Mark-to-market changes when you pay, not how much: 10 points × $5.
  assert.equal(positionPL({ side: "long", entry: 6000, exit: 5990, multiplier: 5 }), -50);
  quotes(
    "margin-mark-to-market",
    "$1,500",
    "$1,350",
    "+$150",
    "$1,650",
    "−$250",
    "$1,400",
    "−$150",
    "$1,250",
    "$250",
    "+$200",
    "$1,700",
    "$1,750",
    "$50"
  );
});

test("20-to-1 leverage on the Micro E-mini", () => {
  const notional = notionalValue(6000, 5);
  near(leverage(notional, 1500), 20);
  near(wipeoutMovePct(notional, 1500), 5);
  near(notional * 0.01, 300); // a 1% move…
  near((notional * 0.01) / 1500, 0.2); // …is 20% of the deposit
  near(notional * 0.05, 1500); // a 5% move erases it
  near(notional * 0.1, 3000); // a 10% drop is twice the deposit
  quotes("margin-mark-to-market", "20 times", "$300", "20%", "$3,000");
});

test("a 10% overnight gap leaves the account $1,500 below zero", () => {
  const sim = simulateFutures({ prices: [6000, 5400], ...MICRO, onMarginCall: "liquidate" });
  assert.equal(sim.days[1].pl, -3000);
  assert.equal(sim.finalBalance, -1500);
  assert.equal(sim.owed, 1500);
  assert.equal(sim.closedOnDay, 1);
  quotes("futures-risk", "600 points", "$3,000", "$1,500 below zero");
});

test("mark-to-market never changes the total, only the timing", () => {
  for (const contract of CONTRACTS) {
    for (const scenario of SCENARIOS) {
      const moves = scenario.moves ?? randomMoves(3);
      const prices = pricePath(contract.start, moves, contract.tick);
      for (const side of ["long", "short"]) {
        for (const contracts of [1, 3]) {
          const base = {
            prices,
            multiplier: contract.multiplier,
            contracts,
            side,
            initialMargin: contract.initialMargin,
            maintenanceMargin: contract.maintenanceMargin,
          };
          const stay = simulateFutures(base);
          near(
            stay.totalPL,
            positionPL({ side, entry: prices[0], exit: prices.at(-1), multiplier: contract.multiplier, contracts }),
            0.011
          );
          assert.equal(stay.closedOnDay, null);
          // With margin calls met, no day ends below maintenance.
          for (const day of stay.days) assert.ok(day.balance >= stay.maintenance, `${contract.id} ${scenario.id} day ${day.day}`);

          const forced = simulateFutures({ ...base, onMarginCall: "liquidate" });
          near(
            forced.totalPL,
            positionPL({ side, entry: prices[0], exit: forced.exitPrice, multiplier: contract.multiplier, contracts }),
            0.011
          );
          assert.equal(forced.deposited, forced.opening, "nothing added when calls aren't met");
        }
      }
    }
  }
});

test("long and short on the same path are mirror images", () => {
  const contract = CONTRACTS[0];
  const prices = pricePath(contract.start, SCENARIOS.find((s) => s.id === "crash").moves, contract.tick);
  const base = { prices, multiplier: contract.multiplier, initialMargin: 100000, maintenanceMargin: 1 };
  const long = simulateFutures({ ...base, side: "long" });
  const short = simulateFutures({ ...base, side: "short" });
  near(long.totalPL + short.totalPL, 0, 1e-6);
});

test("a bigger cash cushion means fewer margin calls", () => {
  const contract = CONTRACTS.find((c) => c.id === "micro-sp");
  const prices = pricePath(contract.start, SCENARIOS.find((s) => s.id === "slide").moves, contract.tick);
  let last = Infinity;
  for (const cash of [1500, 2500, 4000, 8000, 30000]) {
    const sim = simulateFutures({
      prices,
      multiplier: contract.multiplier,
      initialMargin: contract.initialMargin,
      maintenanceMargin: contract.maintenanceMargin,
      cash,
    });
    assert.ok(sim.marginCalls <= last, `cash ${cash}: ${sim.marginCalls} calls`);
    last = sim.marginCalls;
  }
  assert.equal(last, 0, "a fully funded position never gets a call");
});

test("cash below the initial margin is raised to it", () => {
  const sim = simulateFutures({ prices: [6000, 6010], ...MICRO, cash: 500 });
  assert.equal(sim.opening, 1500);
});

test("price paths stay on the tick grid and random paths replay", () => {
  for (const contract of CONTRACTS) {
    const prices = pricePath(contract.start, randomMoves(11), contract.tick);
    assert.equal(prices.length, 11);
    for (const p of prices) near(roundToTick(p, contract.tick), p, 1e-9);
  }
  assert.deepEqual(randomMoves(5), randomMoves(5));
  assert.notDeepEqual(randomMoves(5), randomMoves(6));
  for (const scenario of SCENARIOS.filter((s) => s.moves)) assert.equal(scenario.moves.length, 10);
});

// ── Hedging ──────────────────────────────────────────────────────────────

test("the farmer's short hedge locks in $23,000 either way", () => {
  const down = shortHedge({ futuresSold: 4.6, futuresAtEnd: 3.8, cashPrice: 3.8, quantity: 5000 });
  near(down.cashSale, 19000);
  near(down.futuresPL, 4000);
  near(down.total, 23000);
  const up = shortHedge({ futuresSold: 4.6, futuresAtEnd: 5.4, cashPrice: 5.4, quantity: 5000 });
  near(up.cashSale, 27000);
  near(up.futuresPL, -4000);
  near(up.total, 23000);
  near(up.effectivePrice, 4.6);
  quotes("hedging-futures", "$4.60", "$19,000", "$4,000", "$23,000", "$27,000", "$5.40");
});

test("basis: 20 cents under futures leaves the farmer $4.40", () => {
  for (const futuresAtEnd of [3.8, 5.4]) {
    const h = shortHedge({ futuresSold: 4.6, futuresAtEnd, cashPrice: futuresAtEnd - 0.2, quantity: 5000 });
    near(h.total, 22000, 1e-6);
    near(h.effectivePrice, 4.4, 1e-9);
    near(h.basis, -0.2, 1e-9);
  }
  quotes("hedging-futures", "$22,000", "$4.40");
});

test("a long hedge locks the buyer's cost the same way", () => {
  for (const price of [3.8, 5.4]) {
    const h = longHedge({ futuresBought: 4.6, futuresAtEnd: price, cashPrice: price, quantity: 5000 });
    near(h.netCost, 23000, 1e-6);
  }
});

test("Southwest's figures match the lesson", () => {
  quotes("hedging-futures", "$1.3 billion", "$467 million");
});

// ── Pricing and rolling ──────────────────────────────────────────────────

test("cost of carry: $100 + $4 interest + $2 storage = $106", () => {
  assert.equal(futuresFairPrice({ spot: 100, rate: 0.04, years: 1, storageCost: 2 }), 106);
  quotes("futures-pricing-rolling", "$100 + $4 + $2 = $106");
});

test("index futures: interest minus dividends for three months", () => {
  const fair = futuresFairPrice({ spot: 6000, rate: 0.04, years: 0.25, incomeYield: 0.012 });
  near(fair, 6042);
  near(fair - 6000, 42);
  quotes("futures-pricing-rolling", "2.8%", "0.7%", "42 points", "6,042");
});

test("rolling $50 into $51 every month loses about 21% in a year", () => {
  near(1 - rollGrowth({ near: 50, next: 51, rolls: 1 }), 1 / 51); // ≈ 2% a month
  assert.equal(Math.round((1 - 50 / 51) * 100), 2);
  const year = rollGrowth({ near: 50, next: 51, rolls: 12 });
  assert.equal(Math.round((1 - year) * 100), 21);
  // Backwardation runs the other way.
  assert.ok(rollGrowth({ near: 51, next: 50, rolls: 12 }) > 1);
  quotes("futures-pricing-rolling", "about 2% a month", "about 21%");
});

test("the April 2020 oil figures", () => {
  quotes("futures-pricing-rolling", "−$37.63", "April 20, 2020", "1983", "1,000 barrels");
});

// ── Curriculum wiring ────────────────────────────────────────────────────

test("the Futures & Forwards course is well-formed", () => {
  const category = getCategory("futures");
  assert.ok(category, "futures category exists");
  assert.equal(category.mascot.name, "Paul the Panda");
  assert.equal(category.mascot.emoji, "🐼");
  assert.ok(category.lessons.length >= 5, "enough lessons to fill a 15-question final");

  const levels = category.lessons.map((l) => l.difficulty);
  assert.deepEqual(levels.filter((d) => d === "Intermediate").length, 3);
  assert.deepEqual(levels.filter((d) => d === "Advanced").length, 3);

  const ids = new Set();
  for (const lesson of category.lessons) {
    assert.ok(!ids.has(lesson.id), `duplicate lesson id ${lesson.id}`);
    ids.add(lesson.id);
    assert.equal(lesson.locked, false);
    assert.ok(lesson.content.length > 500, `${lesson.id} has real content`);
    assert.ok(lesson.content.includes("What this means for you as a young adult"), `${lesson.id} ends with the takeaway`);
    assert.equal(lesson.quiz.length, 7, `${lesson.id} has a 7-question quiz`);
    lesson.quiz.forEach((q, i) => {
      assert.equal(q.id, i + 1);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4, `${lesson.id} q${q.id} has distinct options`);
      assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4);
      assert.ok(q.explanation.length > 20);
    });
    const slots = new Set(lesson.quiz.map((q) => q.correct));
    assert.ok(slots.size >= 3, `${lesson.id} spreads correct answers across options`);
  }
});

test("quiz answers agree with the math", () => {
  const answer = (lessonId, qid) => {
    const q = getCategory("futures").lessons.find((l) => l.id === lessonId).quiz.find((x) => x.id === qid);
    return q.options[q.correct];
  };
  assert.ok(answer("forwards-basics", 3).includes($(forwardPL({ side: "short", agreedPrice: 4.5, marketPrice: 3.8, quantity: 5000 }))));
  assert.equal(answer("forwards-basics", 4), $(forwardPL({ side: "long", agreedPrice: 1.1, marketPrice: 1.2, quantity: 100000 })));
  assert.equal(answer("futures-basics", 4), $(notionalValue(6000, 5)));
  assert.ok(answer("margin-mark-to-market", 3).includes("$250"));
  assert.equal(answer("margin-mark-to-market", 4), `It gains ${$(30 * 5)}`);
  assert.equal(answer("margin-mark-to-market", 5), `${wipeoutMovePct(30000, 1500)}%`);
  assert.equal(answer("hedging-futures", 4), $(shortHedge({ futuresSold: 4.6, futuresAtEnd: 3.8, cashPrice: 3.8, quantity: 5000 }).total));
  assert.equal(answer("futures-pricing-rolling", 2), `$${futuresFairPrice({ spot: 100, rate: 0.04, years: 1, storageCost: 2 })}`);
});

test("every futures glossary term points at a real futures lesson", () => {
  const lessonIds = new Set(getCategory("futures").lessons.map((l) => l.id));
  const terms = glossary.filter((entry) => entry.categoryId === "futures");
  assert.ok(terms.length >= 12);
  for (const entry of terms) assert.ok(lessonIds.has(entry.lessonId), `${entry.term} → ${entry.lessonId}`);
  const all = glossary.map((entry) => entry.term.toLowerCase());
  assert.equal(new Set(all).size, all.length, "glossary terms are unique");
});

test("there's a Futures Graduate achievement", () => {
  const badge = achievements.find((a) => a.id === "futures-graduate");
  assert.ok(badge);
  assert.equal(badge.condition, "categoryMastered:futures");
});
