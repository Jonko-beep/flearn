import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronsRight, RotateCcw, Shuffle, StepForward, TriangleAlert, OctagonX } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { markToolUsed } from "../lib/achievements.js";
import {
  fmt$,
  SliderField,
  StatCard,
  ToolHeader,
  ToolLayout,
  ChartCard,
  ChartTooltip,
  ChoiceGrid,
  Insight,
  GroupLabel,
  MascotCallout,
  chart,
} from "../components/CalcKit.jsx";
import {
  CONTRACTS,
  SCENARIOS,
  getContract,
  getScenario,
  leverage,
  notionalValue,
  positionPL,
  pricePath,
  randomMoves,
  simulateFutures,
} from "../lib/futures.js";
import { Badge, Button, Callout, Card, Segmented, cx } from "../ui/kit.jsx";
import { color, hue } from "../ui/theme.js";

const DAYS = 10;

// Dollars, with cents only when there are any (S&P ticks are $1.25), and a
// proper minus sign: $1,500, $267.50, −$861.
function fmtMoney(n) {
  const abs = Math.abs(n);
  const whole = Math.abs(abs - Math.round(abs)) < 0.005;
  const body = abs.toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  });
  return `${n < -0.004 ? "−" : ""}$${body}`;
}

// Signed dollars for gains and losses: +$150, −$267.50, $0.
function fmtPL(n) {
  if (Math.abs(n) < 0.005) return "$0";
  return `${n > 0 ? "+" : "−"}${fmtMoney(Math.abs(n))}`;
}

// Round chart ticks: a step of 1, 2, 2.5 or 5 × a power of ten, about five ticks.
function niceTicks(lo, hi) {
  const raw = (hi - lo) / 5 || 100;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks = [];
  for (let t = start; t <= end + step / 2; t += step) ticks.push(Math.round(t));
  return ticks;
}

function fmtAxis$(n) {
  const abs = Math.abs(n);
  const body = abs >= 1000 ? `$${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1)}k` : `$${Math.round(abs)}`;
  return n < 0 ? `−${body}` : body;
}

const plTone = (n) => (Math.round(n) > 0 ? "text-gain" : Math.round(n) < 0 ? "text-loss" : "text-ink-secondary");

// The S&P contract is quoted in index points; corn and oil in dollars.
function fmtPrice(contract, price) {
  const body = price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return contract.id === "micro-sp" ? body : `$${body}`;
}

function fmtChange(contract, change) {
  if (change === 0) return "0";
  const sign = change > 0 ? "+" : "−";
  const body = Math.abs(change).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return contract.id === "micro-sp" ? `${sign}${body}` : `${sign}$${body}`;
}

function pctChange(from, to) {
  return ((to - from) / from) * 100;
}

function fmtPct(n, digits = 1) {
  const sign = n > 0.05 ? "+" : n < -0.05 ? "−" : "";
  return `${sign}${Math.abs(n).toFixed(digits)}%`;
}

function BalanceTooltip({ active, payload, contract }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  const rows = [
    { label: "Settlement price", value: fmtPrice(contract, row.price) },
    { label: "Day's gain or loss", value: <span className={plTone(row.pl)}>{fmtPL(row.pl)}</span> },
    { label: "Account balance", value: fmtMoney(row.afterPL), strong: true, color: chart.accent },
    { label: "Cash put in so far", value: fmtMoney(row.deposited), color: chart.muted },
  ];
  let footer = null;
  if (row.call > 0 && !row.closed) footer = `Margin call: you added ${fmtMoney(row.call)}`;
  if (row.closed) footer = "Margin call not met: position closed";
  return <ChartTooltip title={row.day === 0 ? "Day 0 · you open the position" : `Day ${row.day}`} rows={rows} footer={footer} />;
}

function Figure({ label, value, tone, sub }) {
  return (
    <div className="rounded-xl border border-edge bg-raised px-4 py-3.5">
      <div className="eyebrow">{label}</div>
      <div className={cx("num mt-1.5 font-display text-[1.45rem] font-semibold leading-none tracking-tight", tone)}>
        {value}
      </div>
      {sub && <div className="num mt-1.5 text-[0.8125rem] text-ink-muted">{sub}</div>}
    </div>
  );
}

function buildInsight({ contract, side, sim, path, shown, finished, onMarginCall, contracts }) {
  if (!finished) {
    return shown === 0
      ? `You've opened the position and nothing has settled yet. Press Next day to see the first settlement, and keep an eye on the dashed margin-call line.`
      : `Day ${shown} of ${DAYS}. Each day's gain or loss has already been paid into or out of your account in cash. That's mark-to-market.`;
  }

  const move = pctChange(path[0], sim.exitPrice);
  const moveWords =
    Math.abs(move) < 0.05 ? "ended where it started" : `${move > 0 ? "rose" : "fell"} ${Math.abs(move).toFixed(1)}%`;
  const plWords = (pl) => (Math.abs(pl) < 0.005 ? "broke even" : `${pl > 0 ? "made" : "lost"} ${fmtMoney(Math.abs(pl))}`);
  const share = Math.abs(sim.totalPL / sim.opening) * 100;
  const scale =
    sim.totalPL < 0 && share > 100
      ? `more than the ${fmt$(sim.opening)} you started with`
      : `${share.toFixed(0)}% of the ${fmt$(sim.opening)} you started with`;

  if (sim.closedOnDay !== null) {
    const lastPrice = path[path.length - 1];
    const heldPL = positionPL({ side, entry: path[0], exit: lastPrice, multiplier: contract.multiplier, contracts });
    const owed =
      sim.owed > 0 ? ` Worse, the account ended ${fmtMoney(sim.owed)} below zero, so you owe your broker that money.` : "";
    let hindsight;
    if (heldPL >= 0) {
      hindsight = ` By day ${DAYS} the price was ${fmtPrice(contract, lastPrice)}. With the cash to stay in, you'd have ${plWords(heldPL)}. Being right doesn't help if you can't survive the trip.`;
    } else if (heldPL > sim.totalPL) {
      hindsight = ` By day ${DAYS} the price was ${fmtPrice(contract, lastPrice)}, so staying in would have lost less, ${fmtMoney(Math.abs(heldPL))}. Being forced out locked in the loss near the bottom.`;
    } else {
      hindsight = ` By day ${DAYS} the price was ${fmtPrice(contract, lastPrice)}. This time getting out early helped: staying in would have lost ${fmtMoney(Math.abs(heldPL))}.`;
    }
    return `You couldn't meet the margin call on day ${sim.closedOnDay}, so your broker closed the position at ${fmtPrice(contract, sim.exitPrice)}. You ${plWords(sim.totalPL)}, ${scale}.${owed}${hindsight}`;
  }

  const calls =
    sim.marginCalls > 0
      ? ` Along the way you got ${sim.marginCalls} margin call${sim.marginCalls === 1 ? "" : "s"} and added ${fmtMoney(sim.deposited - sim.opening)}, so you put in ${fmtMoney(sim.deposited)} in all.`
      : " You never got a margin call.";
  const unlevered = Math.abs(move);
  const compare =
    unlevered < 0.05
      ? ""
      : ` If you'd paid the full ${fmt$(sim.notional)} with no leverage, the same move would have ${sim.totalPL >= 0 ? "made" : "cost"} you just ${unlevered.toFixed(1)}% of your money.`;
  const mode =
    onMarginCall === "deposit" && sim.marginCalls > 0
      ? " Now switch the margin-call setting to \"Can't pay\" and see what happens."
      : "";
  return `The price ${moveWords} over two weeks, and you ${plWords(sim.totalPL)}, ${scale}.${calls}${compare}${mode}`;
}

export default function FuturesPage() {
  const [contractId, setContractId] = useState("micro-sp");
  const [side, setSide] = useState("long");
  const [contracts, setContracts] = useState(1);
  const [cash, setCash] = useState(getContract("micro-sp").initialMargin);
  const [scenarioId, setScenarioId] = useState("slide");
  const [seed, setSeed] = useState(7);
  const [onMarginCall, setOnMarginCall] = useState("deposit");
  const [day, setDay] = useState(0);

  useEffect(() => {
    markToolUsed("futures");
  }, []);

  const contract = getContract(contractId);
  const scenario = getScenario(scenarioId);
  const minCash = contract.initialMargin * contracts;
  const notional = notionalValue(contract.start, contract.multiplier, contracts);
  const maxCash = Math.max(minCash, Math.ceil(notional / 100) * 100);
  const cashIn = Math.min(maxCash, Math.max(minCash, cash));

  // A new contract or size starts you with exactly the required margin.
  const chooseContract = (id) => {
    setContractId(id);
    setCash(getContract(id).initialMargin * contracts);
    setDay(0);
  };
  const chooseContracts = (n) => {
    setContracts(n);
    setCash(contract.initialMargin * n);
  };
  const chooseScenario = (id) => {
    setScenarioId(id);
    setDay(0);
  };

  const path = useMemo(() => {
    const moves = scenario.moves ?? randomMoves(seed, DAYS);
    return pricePath(contract.start, moves, contract.tick);
  }, [scenario, seed, contract]);

  const sim = useMemo(
    () =>
      simulateFutures({
        prices: path,
        multiplier: contract.multiplier,
        contracts,
        side,
        initialMargin: contract.initialMargin,
        maintenanceMargin: contract.maintenanceMargin,
        cash: cashIn,
        onMarginCall,
      }),
    [path, contract, contracts, side, cashIn, onMarginCall]
  );

  const lastDay = sim.days.length - 1;
  const shown = Math.min(day, lastDay);
  const finished = shown === lastDay;
  const today = sim.days[shown];
  const visible = sim.days.slice(0, shown + 1);

  const lev = leverage(sim.notional, sim.opening);
  const onePct = sim.notional / 100;

  // Fix the chart's scale to the whole run, so it doesn't jump as days are revealed.
  const values = sim.days.flatMap((d) => [d.afterPL, d.deposited]).concat([sim.maintenance, 0]);
  const yTicks = niceTicks(Math.min(...values), Math.max(...values) * 1.05);
  const yDomain = [yTicks[0], yTicks[yTicks.length - 1]];

  const insight = buildInsight({ contract, side, sim, path, shown, finished, onMarginCall, contracts });

  return (
    <div className="animate-enter" style={hue("futures")}>
      <ToolHeader
        tool="futures"
        hueKey="futures"
        title="Futures margin simulator"
        tagline="Two weeks of daily settlements, one day at a time: watch leverage, mark-to-market, and margin calls with no money at risk."
      />

      <ToolLayout
        controls={
          <>
            <Card className="p-4">
              <GroupLabel className="!pt-0">Contract</GroupLabel>
              <div className="mt-3">
                <ChoiceGrid
                  label="Contract"
                  columns={1}
                  value={contractId}
                  onChange={chooseContract}
                  options={CONTRACTS.map((c) => ({ value: c.id, label: c.label }))}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {contract.name}: {contract.sizeNote}. Starts at {fmtPrice(contract, contract.start)}.
              </p>
            </Card>

            <Card className="p-4">
              <GroupLabel className="!pt-0">Your position</GroupLabel>
              <Segmented
                className="mt-3"
                label="Long or short"
                value={side}
                onChange={(v) => setSide(v)}
                options={[
                  { value: "long", label: "Buy (long)" },
                  { value: "short", label: "Sell (short)" },
                ]}
              />
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {side === "long"
                  ? "You make money if the price rises and lose if it falls."
                  : "You make money if the price falls and lose if it rises."}
              </p>
            </Card>

            <SliderField
              label="Contracts"
              value={contracts}
              min={1}
              max={5}
              step={1}
              onChange={(v) => chooseContracts(Math.round(v))}
              display={(v) => `${v}`}
              hint={`${fmt$(contract.initialMargin * contracts)} margin to open`}
            />
            <SliderField
              label="Cash you put in"
              value={cashIn}
              min={minCash}
              max={maxCash}
              step={100}
              onChange={(v) => setCash(Math.round(v / 100) * 100)}
              prefix="$"
              display={(v) => fmt$(v)}
              hint={`${lev.toFixed(1)}× leverage`}
            />

            <Card className="p-4">
              <GroupLabel className="!pt-0">If a margin call comes</GroupLabel>
              <div className="mt-3">
                <ChoiceGrid
                  label="If a margin call comes"
                  value={onMarginCall}
                  onChange={setOnMarginCall}
                  options={[
                    { value: "deposit", label: "Add the cash" },
                    { value: "liquidate", label: "Can't pay" },
                  ]}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {onMarginCall === "deposit"
                  ? "You top the account back up to the initial margin every time."
                  : "Your broker closes the position at that day's price."}
              </p>
            </Card>

            <Card className="p-4">
              <GroupLabel className="!pt-0">Market</GroupLabel>
              <div className="mt-3">
                <ChoiceGrid
                  label="Market scenario"
                  value={scenarioId}
                  onChange={chooseScenario}
                  options={SCENARIOS.map((s) => ({ value: s.id, label: s.label }))}
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{scenario.summary}</p>
              {scenario.id === "random" && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Shuffle}
                  className="mt-3"
                  onClick={() => {
                    setSeed((s) => s + 1);
                    setDay(0);
                  }}
                >
                  Shuffle
                </Button>
              )}
            </Card>
          </>
        }
      >
        <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-1">
          <StatCard
            label="Contract value"
            value={fmt$(sim.notional)}
            sub={`what ${contracts === 1 ? "this contract controls" : `these ${contracts} contracts control`}`}
          />
          <StatCard label="Your cash in" value={fmt$(sim.opening)} sub={`${fmt$(sim.initial)} is the required margin`} />
          <StatCard
            label="Leverage"
            value={`${lev.toFixed(1)}×`}
            tone={lev >= 5 ? "loss" : undefined}
            sub={`a 1% move is ${fmt$(onePct)}, ${((onePct / sim.opening) * 100).toFixed(0)}% of your cash`}
          />
        </div>

        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[1.15rem]">
              {shown === 0 ? "Day 0 · position opened" : `Day ${shown} of ${DAYS}`}
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" icon={StepForward} disabled={finished} onClick={() => setDay(shown + 1)}>
                Next day
              </Button>
              <Button size="sm" variant="secondary" icon={ChevronsRight} disabled={finished} onClick={() => setDay(lastDay)}>
                Run to the end
              </Button>
              <Button size="sm" variant="ghost" icon={RotateCcw} disabled={shown === 0} onClick={() => setDay(0)}>
                Start over
              </Button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 max-sm:grid-cols-1">
            <Figure
              label="Settlement price"
              value={fmtPrice(contract, today.price)}
              sub={shown === 0 ? "your entry price" : `${fmtPct(pctChange(path[shown - 1], today.price))} today`}
            />
            <Figure label="Today's gain or loss" value={fmtPL(today.pl)} tone={plTone(today.pl)} sub="paid in or out tonight" />
            <Figure
              label="Account balance"
              value={fmtMoney(today.afterPL)}
              tone={today.afterPL < sim.maintenance ? "text-loss" : "text-ink"}
              sub={`margin call below ${fmt$(sim.maintenance)}`}
            />
          </div>

          {today.call > 0 && !today.closed && (
            <Callout tone="warn" icon={TriangleAlert} title="Margin call" className="mt-4">
              Your balance fell to {fmtMoney(today.afterPL)}, below the {fmt$(sim.maintenance)} maintenance margin. You
              added {fmtMoney(today.call)} to bring it back up to {fmt$(sim.initial)}.
            </Callout>
          )}
          {today.closed && (
            <Callout tone="warn" icon={OctagonX} title="Margin call not met: position closed" className="mt-4">
              Your balance fell to {fmtMoney(today.afterPL)}, below the {fmt$(sim.maintenance)} maintenance margin, and
              you couldn&apos;t add {fmtMoney(today.call)}. Your broker closed the position at{" "}
              {fmtPrice(contract, today.price)}.
              {sim.owed > 0 && <> Your account is {fmtMoney(sim.owed)} below zero, and you owe your broker that money.</>}
            </Callout>
          )}
        </Card>

        <ChartCard
          title="Your account, day by day"
          legend={[
            { label: "Account balance", color: chart.accent },
            { label: "Cash you've put in", color: chart.muted },
            { label: "Margin call line", color: chart.warn },
          ]}
          note="Each point is the balance after that day's settlement, before any margin-call cash goes in. Hover a day for details."
        >
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={visible} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="futuresBalanceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.accent} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={chart.accent} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chart.grid} vertical={false} />
              <XAxis
                dataKey="day"
                type="number"
                domain={[0, DAYS]}
                ticks={Array.from({ length: DAYS + 1 }, (_, i) => i)}
                tick={chart.tick}
                tickLine={false}
                axisLine={{ stroke: chart.axis }}
                tickFormatter={(v) => (v === 0 ? "Open" : `Day ${v}`)}
                interval="preserveStartEnd"
              />
              <YAxis domain={yDomain} ticks={yTicks} tickFormatter={fmtAxis$} tick={chart.tick} tickLine={false} axisLine={false} width={58} />
              <Tooltip content={<BalanceTooltip contract={contract} />} cursor={chart.cursor} />
              {yDomain[0] < 0 && <ReferenceLine y={0} stroke={chart.muted} />}
              <ReferenceLine
                y={sim.maintenance}
                stroke={chart.warn}
                strokeDasharray="5 4"
                label={{ value: "Margin call line", position: "insideBottomRight", fill: color("warn"), fontSize: 11 }}
              />
              <Line
                type="stepAfter"
                dataKey="deposited"
                stroke={chart.muted}
                strokeDasharray="3 3"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
              <Area
                type="linear"
                dataKey="afterPL"
                stroke={chart.accent}
                strokeWidth={2.2}
                fill="url(#futuresBalanceFill)"
                isAnimationActive={false}
                dot={(props) => {
                  const { cx: x, cy: y, payload, index } = props;
                  const flagged = payload.call > 0;
                  return (
                    <circle
                      key={`dot-${index}`}
                      cx={x}
                      cy={y}
                      r={flagged ? 5.5 : 3.5}
                      fill={flagged ? chart.loss : chart.accent}
                      stroke={color("card")}
                      strokeWidth={1.5}
                    />
                  );
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        <Insight title={finished ? "How it went" : "What's happening"}>{insight}</Insight>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[1.15rem]">Daily settlement ledger</h2>
            <Badge tone="cat">{side === "long" ? "Long" : "Short"} {contracts} × {contract.label}</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="num w-full min-w-[440px] text-sm sm:min-w-[560px]">
              <thead>
                <tr className="border-y border-edge bg-raised text-left text-[0.8125rem] text-ink-muted">
                  <th className="px-4 py-2 font-semibold sm:px-5">Day</th>
                  <th className="px-3 py-2 text-right font-semibold">Settles at</th>
                  <th className="px-3 py-2 text-right font-semibold max-sm:hidden">Change</th>
                  <th className="px-3 py-2 text-right font-semibold">Gain / loss</th>
                  <th className="px-3 py-2 text-right font-semibold">Margin call</th>
                  <th className="px-4 py-2 text-right font-semibold sm:px-5">Balance</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.day} className={cx("border-b border-edge last:border-b-0", row.call > 0 && "bg-warn/[0.07]")}>
                    <td className="px-4 py-2 text-ink-secondary sm:px-5">{row.day === 0 ? "Open" : row.day}</td>
                    <td className="px-3 py-2 text-right text-ink">{fmtPrice(contract, row.price)}</td>
                    <td className="px-3 py-2 text-right text-ink-secondary max-sm:hidden">
                      {row.day === 0 ? "—" : fmtChange(contract, row.change)}
                    </td>
                    <td className={cx("px-3 py-2 text-right font-semibold", plTone(row.pl))}>{row.day === 0 ? "—" : fmtPL(row.pl)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right text-warn">
                      {row.call > 0 &&
                        (row.closed ? (
                          "Not met: closed"
                        ) : (
                          <>
                            +{fmtMoney(row.call)}
                            <span className="max-sm:hidden"> added</span>
                          </>
                        ))}
                    </td>
                    <td className={cx("px-4 py-2 text-right font-semibold sm:px-5", row.balance < 0 ? "text-loss" : "text-ink")}>
                      {fmtMoney(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <MascotCallout emoji="🐼" name="Paul the Panda" hueKey="futures">
          Start with the bare minimum margin and run the Slow slide. No single day looks scary, yet the margin calls
          keep coming, and by the end you&apos;ve put in far more than you planned. Now switch to &quot;Can&apos;t
          pay&quot; and run it again: that&apos;s how most beginners actually leave a futures trade, forced out on a
          dip. Then slide the cash up toward the contract&apos;s full value and watch the leverage, and the drama,
          drain away. The contract didn&apos;t change. Your cushion did. Lock in a price today, settle up every day, and
          always know what a bad day costs you.
        </MascotCallout>

        <p className="border-t border-edge pt-4 text-[0.8125rem] leading-relaxed text-ink-muted">
          <span className="font-semibold text-ink-secondary">Educational simulator only.</span> Contract sizes match
          the real exchange contracts, but the prices are made up and the margins are round examples: real margins
          change often and vary by broker. Margin calls are checked once a day at the settlement price; in real markets
          brokers can act during the day, and prices can move between trades. It ignores commissions, fees, taxes,
          and price limits. Nothing here is a recommendation to trade futures.{" "}
          <Link to="/learn/futures" className="font-semibold text-accent-ink hover:underline">
            Start with the Futures &amp; Forwards lessons
          </Link>
          .
        </p>
      </ToolLayout>
    </div>
  );
}
