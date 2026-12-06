// The Futures & Forwards course. Kept in its own file (and spliced into
// `categories` by curriculum.js) so the long lesson text stays reviewable.
//
// Every dollar figure in these lessons is checked by tests/futures.test.js
// against src/lib/futures.js. If you change an example here, change it there.
//
// Sources for the history and real-world cases: CFTC history pages (CBOT 1848,
// standardized "to-arrive" contracts 1858, CFTC Act 1974); Osaka Dojima
// Exchange (official approval 1730); EIA (May 2020 WTI settled at −$37.63 on
// April 20, 2020, first negative price since 1983); Southwest Airlines 10-Ks
// for 2008 and 2009 ($1.3 billion hedge gains, then $467 million net losses);
// Britannica and Bank of England reporting on Barings (£827 million, 1995);
// CFTC Office of the Chief Economist, "Retail Traders in Futures Markets"
// (Ferko, Mixon, Onur, February 2024); Jack Schwager, "Market Wizards" (1989)
// for Paul Tudor Jones's cotton loss and his "great defense" rule.

const paragraphs = (...blocks) => blocks.join("\n\n");

export const futuresCategory = {
  id: "futures",
  title: "Futures & Forwards",
  emoji: "🐼",
  color: "#C026D3",
  description:
    "Learn how futures and forwards lock in tomorrow's prices today, how margin and leverage really work, and why hedgers and speculators use them so differently.",
  mascot: {
    name: "Paul the Panda",
    emoji: "🐼",
    quote: "Lock in a price today, settle up every day, and always know what a bad day costs you.",
  },
  lessons: [
    {
      id: "forwards-basics",
      title: "What Is a Forward Contract?",
      subtitle: "Agreeing on a price today for a deal later",
      duration: "10 min",
      difficulty: "Intermediate",
      locked: false,
      videoUrl: null,
      content: paragraphs(
        "A forward contract is a deal made today for a trade that happens later. Two sides agree now on what will be traded, how much, at what price, and on what date. Nothing changes hands today, and usually no money does either. On the agreed date, the trade happens at the agreed price, no matter what the market price has done in the meantime.",
        "Every forward has the same parts:\n• Underlying — what's being traded: corn, oil, gold, a foreign currency\n• Quantity — how much: 5,000 bushels, 1,000 barrels, €100,000\n• Forward price — the price both sides agree on today\n• Delivery date — when the trade actually happens\n• Two sides — the buyer, who is \"long,\" and the seller, who is \"short\"",
        "Why would anyone do this? To remove uncertainty. Picture a corn farmer in April. Her crop won't be harvested until September, and she has no idea what corn will sell for by then. A cereal company has the opposite worry: it needs corn in September and doesn't know what it will cost. So in April they make a deal: 5,000 bushels, delivered in September, at $4.50 a bushel. Now both of them can plan.",
        "Here's what happens when September comes:\n• Corn falls to $3.80 — the farmer still gets $4.50. She's $3,500 better off than selling at the market price ($0.70 × 5,000 bushels), and the cereal company pays $3,500 more than it would have\n• Corn rises to $5.20 — the cereal company still pays $4.50 and saves $3,500. The farmer gives up $3,500 she could have made\n• Either way — both sides knew their price months ahead, and that was the point",
        "Notice that one side's gain is exactly the other side's loss. A forward doesn't create money. It moves risk from one side to the other. The farmer gave up the chance of a higher price in exchange for protection from a lower one, and the cereal company did the reverse.",
        "Forwards are everywhere in business. A U.S. shop that orders €100,000 of goods from Italy, payable in three months, doesn't know what a euro will cost by then. With a currency forward at $1.10 per euro, the bill is locked at $110,000. If the euro rises to $1.20, the shop saved $10,000. If it falls to $1.00, the shop paid $10,000 more than it had to. Either way, the price in its budget was the price it paid.",
        "You've probably seen forward-style deals in everyday life:\n• Mortgage rate lock — a lender promises today's interest rate for a home loan that closes in 30 to 60 days\n• Fixed-price energy plan — you lock in a price per kilowatt-hour for the next year\n• A contractor's fixed bid — the price of a kitchen remodel is set before the work starts",
        "The big weakness of a forward is trust. It's a private deal between two parties, so each side depends on the other to show up. If corn crashes to $3.00, the cereal company would be paying $7,500 more than the market price, and it might be tempted to back out, or go bankrupt before September. That danger is called counterparty risk. Forwards are also hard to get out of early: each one is a custom deal, so there's no market where you can easily sell yours to someone else. The next lesson shows how futures fix both problems.",
        "Meet the namesake. Paul the Panda is named after Paul Tudor Jones, one of the best-known futures traders in the world. Right after college in 1976, he went to work for Eli Tullis, a New Orleans cotton trader, and learned to trade cotton futures on the New York Cotton Exchange. In 1980 he started his own firm, Tudor Investment Corporation. Seven years later he became famous for seeing the Black Monday stock market crash of 1987 coming, and profiting from it.",
        "What this means for you as a young adult: you'll probably never sign a corn forward. But the idea behind one, giving up some upside to lock in certainty, shows up in real decisions you'll make, like choosing a fixed-rate or adjustable-rate mortgage, or a fixed-price energy plan. Ask the question the farmer asked: what is it worth to me to know the price in advance?"
      ),
      transcript: null,
      quiz: [
        {
          id: 1,
          question: "What is a forward contract?",
          options: [
            "A loan you agree to pay back at a future date",
            "An agreement made today to buy or sell something at a set price on a future date",
            "The right, but not the obligation, to buy something later",
            "A share of a company that pays out in the future",
          ],
          correct: 1,
          explanation:
            "A forward fixes the price, quantity, and date today for a trade that happens later. Both sides are obligated, which is what separates it from an option.",
        },
        {
          id: 2,
          question: "In a forward contract, the side that agrees to BUY is said to be:",
          options: ["Long", "Short", "Hedged", "Margined"],
          correct: 0,
          explanation:
            "The buyer is long and gains if the market price ends above the agreed price. The seller is short and gains if it ends below.",
        },
        {
          id: 3,
          question:
            "A farmer agrees to sell 5,000 bushels of corn at $4.50 in September. In September, corn is $3.80. Compared with selling at the market price, how does the farmer do?",
          options: [
            "$3,500 worse off",
            "Exactly the same",
            "$3,500 better off",
            "$22,500 better off",
          ],
          correct: 2,
          explanation:
            "She gets $4.50 instead of $3.80: $0.70 more per bushel × 5,000 bushels = $3,500. The cereal company pays that same $3,500 more than the market price.",
        },
        {
          id: 4,
          question:
            "A shop locks in €100,000 at $1.10 per euro. By the payment date, a euro costs $1.20. How much did the forward save the shop?",
          options: ["$1,000", "$12,000", "$20,000", "$10,000"],
          correct: 3,
          explanation:
            "At $1.20 the bill would have been $120,000. The forward locked it at $110,000, a $10,000 saving. If the euro had fallen instead, the shop would have paid more than it needed to.",
        },
        {
          id: 5,
          question: "What is counterparty risk?",
          options: [
            "The risk that prices move against you",
            "The risk that the other side of the deal won't hold up its end",
            "The risk that interest rates change",
            "The risk that the exchange closes early",
          ],
          correct: 1,
          explanation:
            "A forward is a private deal, so you depend on the other side to pay or deliver. If they back out or go bankrupt, your protection disappears.",
        },
        {
          id: 6,
          question: "Which everyday deal works most like a forward contract?",
          options: [
            "Buying a stock",
            "Opening a savings account",
            "A mortgage rate lock",
            "Paying with a credit card",
          ],
          correct: 2,
          explanation:
            "A rate lock fixes today's interest rate for a loan that closes weeks later, whatever rates do in between. That's the forward idea: agree now, settle later.",
        },
        {
          id: 7,
          question:
            "Why would a farmer accept a forward price that might turn out lower than the market price at harvest?",
          options: [
            "She trades away the chance of a higher price for protection against a lower one",
            "Forward prices are always higher than harvest prices",
            "The government requires farmers to use forwards",
            "She gets to cancel the deal if prices rise",
          ],
          correct: 0,
          explanation:
            "A forward removes uncertainty in both directions. The farmer gives up the upside so a price crash can't ruin her year.",
        },
      ],
    },
    {
      id: "futures-basics",
      title: "From Forwards to Futures",
      subtitle: "Standard contracts, an exchange, and a clearinghouse",
      duration: "11 min",
      difficulty: "Intermediate",
      locked: false,
      videoUrl: null,
      content: paragraphs(
        "A futures contract is a forward that's been standardized and moved onto an exchange. It's still an agreement to buy or sell something at a set price on a future date. What changes is everything around the agreement, and those changes fix the forward's two big problems: having to trust the other side, and having no easy way out.",
        "What makes futures different:\n• Standard terms — the exchange sets the quantity, the quality, and the delivery months, so every contract of a type is identical. One corn contract is always 5,000 bushels; one crude oil contract is always 1,000 barrels\n• Exchange trading — contracts trade on an exchange, like CME Group in Chicago, where prices are public and buyers and sellers can trade all day\n• A clearinghouse — after every trade, the clearinghouse becomes the buyer to every seller and the seller to every buyer, so you never depend on a stranger keeping their word\n• Daily settlement — gains and losses are paid in cash every day, not just at the end. That's the next lesson\n• Regulation — in the U.S., futures markets are overseen by the Commodity Futures Trading Commission (CFTC), created in 1974",
        "Going long and going short. Buying a futures contract is called going long: you profit if the price rises. Selling one is going short: you profit if the price falls. Shorting a stock means borrowing shares first, but shorting a future is as simple as selling a contract. You don't need to own any corn to sell corn futures, because you're only promising to deliver later.",
        "Because every contract is identical, you can get out anytime the market is open. Very few futures contracts end with a truck of corn at anyone's door. Most traders close their position before it expires by making the opposite trade: if you bought one contract, you sell one, and the two cancel out. Your profit or loss is the difference between the two prices.",
        "Contracts that do run to the end settle in one of two ways:\n• Physical delivery — the actual goods change hands: grain at an approved warehouse, or oil at the pipeline hub in Cushing, Oklahoma\n• Cash settlement — no goods move; the two sides just settle the price difference in cash. Stock index futures work this way, since nobody can deliver \"the S&P 500\"",
        "Futures are big. Each contract has a multiplier that turns its price into dollars, and the total dollar value a contract controls is called its notional value. Some examples, with the S&P 500 index at 6,000:\n• Corn at $4.50 — 5,000 bushels × $4.50 = $22,500 of corn\n• Crude oil at $70 — 1,000 barrels × $70 = $70,000 of oil\n• E-mini S&P 500 — $50 × 6,000 = $300,000 of stock market exposure\n• Micro E-mini S&P 500 — $5 × 6,000 = $30,000, one-tenth the size, made for smaller accounts",
        "Futures, forwards, and options side by side:\n• Forward — a private, custom deal. Both sides must go through with it, and trusting the other side is your problem\n• Futures contract — a standard deal on an exchange. Both sides must go through with it unless they close out, and the clearinghouse handles trust\n• Option — the buyer pays a premium for a right, not an obligation. Only the seller is obligated",
        "That last comparison is the big difference from the Options course. An option buyer can walk away and lose only the premium. In a futures contract nobody pays a premium, and nobody gets to walk away. If the price moves against you, you pay the full difference.",
        "The idea is old. Rice traders in Osaka, Japan, were trading contracts on future rice prices in the early 1700s, and Japan's government officially approved the Dojima Rice Exchange in 1730. In the U.S., the Chicago Board of Trade opened in 1848 so Midwest farmers and grain buyers had one place to meet, and within ten years it had standardized its \"to-arrive\" contracts. Today futures cover crops, energy, metals, interest rates, currencies, and stock indexes.",
        "What this means for you as a young adult: when you hear \"oil fell $2 today\" or \"stock futures are down this morning,\" those prices usually come from futures markets. Stock index futures trade nearly around the clock, so they're often the first sign of how the stock market will open."
      ),
      transcript: null,
      quiz: [
        {
          id: 1,
          question: "What most separates a futures contract from a forward contract?",
          options: [
            "Futures give the buyer a right but not an obligation",
            "Futures can only be used for crops",
            "Futures have standard terms and trade on an exchange with a clearinghouse",
            "Futures never have a delivery date",
          ],
          correct: 2,
          explanation:
            "Both are agreements to trade later at a set price. Futures standardize the terms and move the deal onto an exchange, where a clearinghouse stands behind every trade.",
        },
        {
          id: 2,
          question: "What does a futures clearinghouse do?",
          options: [
            "Sets the price of every contract each morning",
            "Becomes the buyer to every seller and the seller to every buyer",
            "Stores the corn and oil until delivery",
            "Lends traders the money to buy contracts",
          ],
          correct: 1,
          explanation:
            "Once a trade is made, each side's contract is with the clearinghouse, not with a stranger. That removes most of the counterparty risk that plagues forwards.",
        },
        {
          id: 3,
          question: "How do most futures traders get out of a position?",
          options: [
            "They make the opposite trade before the contract expires",
            "They take delivery of the goods",
            "They let the contract expire worthless",
            "They ask the clearinghouse to cancel it",
          ],
          correct: 0,
          explanation:
            "If you bought one contract, selling one closes it out. Your profit or loss is the price difference, and very few contracts ever reach delivery.",
        },
        {
          id: 4,
          question:
            "The Micro E-mini S&P 500 is worth $5 per index point. With the index at 6,000, what is one contract's notional value?",
          options: ["$6,000", "$300,000", "$1,200", "$30,000"],
          correct: 3,
          explanation:
            "$5 × 6,000 = $30,000 of stock market exposure. The full-size E-mini, at $50 per point, controls $300,000.",
        },
        {
          id: 5,
          question: "How are stock index futures settled at expiration?",
          options: [
            "By delivering shares of all 500 companies",
            "They can't expire",
            "In cash: the two sides pay the price difference",
            "By delivering index fund shares",
          ],
          correct: 2,
          explanation:
            "You can't deliver \"the S&P 500,\" so index futures are cash-settled. Corn and crude oil futures can be settled by physical delivery.",
        },
        {
          id: 6,
          question: "What's the key difference between going long a futures contract and buying a call option?",
          options: [
            "There is no difference",
            "The futures buyer is obligated and pays no premium; the call buyer pays a premium for a right they can walk away from",
            "The call buyer must take delivery; the futures buyer can walk away",
            "Futures can only lose money if the price rises",
          ],
          correct: 1,
          explanation:
            "An option buyer's worst case is losing the premium. A futures position has no premium and no walking away: if the price falls, you pay the full difference.",
        },
        {
          id: 7,
          question: "Who oversees futures markets in the United States?",
          options: [
            "The Federal Reserve",
            "The FDIC",
            "The IRS",
            "The Commodity Futures Trading Commission (CFTC)",
          ],
          correct: 3,
          explanation:
            "Congress created the CFTC in 1974 to regulate futures trading in all commodities. The SEC oversees stocks, and the CFTC oversees futures.",
        },
      ],
    },
    {
      id: "margin-mark-to-market",
      title: "Margin and Mark-to-Market",
      subtitle: "Settling up every single day",
      duration: "12 min",
      difficulty: "Advanced",
      locked: false,
      videoUrl: null,
      content: paragraphs(
        "When you buy a stock, you pay the full price up front. When you open a futures position, you don't pay the contract's value at all. Instead you put up margin: a good-faith deposit that sits in your account to cover losses. It isn't a down payment, and it isn't a fee. It's collateral that shows you can pay if the price moves against you.",
        "Three terms to know:\n• Initial margin — the deposit required to open a position. The exchange sets a minimum, and brokers can ask for more\n• Maintenance margin — the lowest your account can fall before you're asked for more money. It's a bit below the initial margin\n• Margin call — the demand to add cash when your account drops below maintenance. You have to bring it back up to the initial margin, usually fast. If you don't, your broker closes your position for you",
        "Then comes the part that makes futures different from everything else in this app: mark-to-market. At the end of every trading day, the exchange sets a settlement price for each contract. Every open position is re-priced to it, and the day's gains and losses move between accounts in cash. Losers pay winners every day, through the clearinghouse. That's how the clearinghouse makes sure nobody can pile up a loss they can't pay.",
        "Here's a week in the life of one Micro E-mini S&P 500 contract, worth $5 per index point. You buy it at 6,000 and deposit $1,500 of initial margin. The maintenance margin is $1,350. (These margins are examples. Real ones change as markets get calmer or wilder.)",
        "Day by day:\n• Day 1, settles at 6,030 — up 30 points × $5 = +$150. Balance: $1,650\n• Day 2, settles at 5,980 — down 50 points = −$250. Balance: $1,400\n• Day 3, settles at 5,950 — down 30 points = −$150. Balance: $1,250, below the $1,350 maintenance level. Margin call: you add $250 to get back to $1,500\n• Day 4, settles at 5,990 — up 40 points = +$200. Balance: $1,700",
        "You close the position at 5,990. You put in $1,750 in total ($1,500 to open plus the $250 margin call) and took out $1,700: a $50 loss. That's exactly what you'd expect, since the index finished 10 points below where you bought, and 10 × $5 = $50. Mark-to-market doesn't change your total. It changes when you pay: as you go, in cash, even in the middle of a trade that might still come back.",
        "Now the leverage. That $1,500 deposit controlled $30,000 of stock market exposure, 20 times your money:\n• A 1% move — 60 points × $5 = $300, which is 20% of your deposit\n• A 5% move — 300 points = $1,500, your entire deposit\n• A 10% drop — 600 points = $3,000, twice your deposit",
        "Read that last line again. With futures, you can lose more than you put in. If the market drops 10% overnight, your $1,500 account ends $1,500 in the hole, and you owe your broker the difference. Compare that with buying an option, where the worst case is losing the premium. A futures position has no such floor.",
        "Margin calls can hurt even when you turn out to be right. Say you're sure the market will rise, but it dips first. Each dip brings a margin call. If you can't come up with the cash, your broker closes the position near the bottom, the loss becomes permanent, and the rebound happens without you. Being right about where the price is going doesn't help if you can't survive the trip there.",
        "What this means for you as a young adult: margin isn't the cost of a futures trade. It's only the first check you might have to write. Before anyone trades a futures contract, they should know two numbers: the contract's full notional value, and what a bad day could cost. Try the Futures Margin Simulator in Tools to watch margin calls happen with no real money at risk."
      ),
      transcript: null,
      quiz: [
        {
          id: 1,
          question: "What is margin in a futures account?",
          options: [
            "A good-faith deposit that covers losses on your position",
            "A down payment on the contract's full price",
            "A fee paid to the exchange for each trade",
            "Interest your broker pays you",
          ],
          correct: 0,
          explanation:
            "Margin is collateral, not a purchase price. It sits in your account so the clearinghouse knows you can pay if the price moves against you.",
        },
        {
          id: 2,
          question: "What happens at the end of every trading day in a futures account?",
          options: [
            "Nothing, until you close the position",
            "Your contract is automatically rolled to the next month",
            "The day's gain or loss is paid into or taken out of your account in cash",
            "Your broker charges the full contract value",
          ],
          correct: 2,
          explanation:
            "That's mark-to-market. Every position is re-priced to the day's settlement price, and losers pay winners every day.",
        },
        {
          id: 3,
          question:
            "Your initial margin is $1,500 and maintenance margin is $1,350. After a bad day your balance is $1,250. What happens?",
          options: [
            "Nothing, as long as the balance is above $0",
            "You get a margin call and must add $100",
            "Your position is automatically doubled",
            "You get a margin call and must add $250 to get back to $1,500",
          ],
          correct: 3,
          explanation:
            "Falling below maintenance triggers a margin call, and you must restore the account to the initial margin: $1,500 − $1,250 = $250.",
        },
        {
          id: 4,
          question:
            "You're long one Micro E-mini S&P 500 contract ($5 per point). The index settles 30 points higher today. What happens to your account?",
          options: ["It gains $30", "It gains $150", "It gains $1,500", "Nothing until you sell"],
          correct: 1,
          explanation: "30 points × $5 per point = $150, credited to your account at today's settlement.",
        },
        {
          id: 5,
          question:
            "A $1,500 deposit controls a $30,000 position. About how large a price move against you would wipe out the whole deposit?",
          options: ["50%", "20%", "5%", "1%"],
          correct: 2,
          explanation:
            "$1,500 is 5% of $30,000, so a 5% move erases it. That's 20-to-1 leverage: every 1% move is 20% of your money.",
        },
        {
          id: 6,
          question: "Can you lose more money than your margin deposit in a futures trade?",
          options: [
            "Yes — a big enough move can leave your account negative, and you owe the difference",
            "No — the clearinghouse covers anything beyond your deposit",
            "No — futures losses are capped like an option premium",
            "Only if you trade more than 10 contracts",
          ],
          correct: 0,
          explanation:
            "With a $1,500 deposit on $30,000 of exposure, a 10% drop costs $3,000, leaving you $1,500 in debt to your broker.",
        },
        {
          id: 7,
          question: "Why can margin calls hurt a trader whose prediction turns out to be right?",
          options: [
            "Margin calls cancel any future profits",
            "If they can't pay a margin call during a dip, the position is closed at a loss before the price recovers",
            "Being right always triggers a margin call",
            "The clearinghouse keeps profits from trades that had margin calls",
          ],
          correct: 1,
          explanation:
            "Daily settlement means you have to fund losses along the way. Run out of cash mid-dip and you're forced out before the rebound.",
        },
      ],
    },
    {
      id: "hedging-futures",
      title: "Hedging: Futures as Insurance",
      subtitle: "How farmers and airlines lock in prices",
      duration: "11 min",
      difficulty: "Intermediate",
      locked: false,
      videoUrl: null,
      content: paragraphs(
        "Futures were invented for hedging: using a contract to shrink a risk you already have. A hedger isn't trying to make money on the contract. They're trying to make a price they can't control matter less to their business.",
        "There are two kinds of hedgers:\n• Producers — farmers, oil drillers, and miners worry about prices FALLING, so they sell futures. That's a short hedge\n• Buyers — cereal makers, bakeries, and airlines worry about prices RISING, so they buy futures. That's a long hedge",
        "A short hedge, step by step. In spring, a farmer expects to harvest 5,000 bushels of corn. December corn futures trade at $4.60, a price that lets her farm turn a profit, so she sells one December contract. She keeps growing her corn. At harvest she'll sell the crop to her local grain buyer as usual and close out her futures position the same day.",
        "What happens at harvest:\n• Corn falls to $3.80 — her crop sells for $19,000, and her futures position gains $0.80 × 5,000 = $4,000. Total: $23,000\n• Corn rises to $5.40 — her crop sells for $27,000, and her futures position loses $4,000. Total: $23,000",
        "Either way she ends up with $23,000, or $4.60 a bushel: the price she locked in back in spring. When corn fell, the futures gain made up for the cheaper crop. When corn rose, the futures loss ate the extra crop money. That's what a hedge does. It takes the surprise out in both directions.",
        "A hedge that \"loses\" money still did its job. In the $5.40 case, the farmer might grumble that the hedge cost her $4,000. But she didn't know corn would rise when she made the decision. She paid for certainty, the same way you don't regret paying for car insurance in a year you didn't crash.",
        "Real hedges aren't perfect. The price a local grain buyer pays isn't exactly the futures price. The gap between the two is called the basis, and it shifts with local supply, shipping costs, and quality. If her grain buyer pays 20 cents under futures at harvest, our farmer ends up with $22,000, or $4.40 a bushel, not $4.60. Hedging swaps a big risk, the price of corn, for a smaller one, the basis. It reduces risk. It doesn't erase it.",
        "A real-world case: Southwest Airlines. Fuel is one of an airline's biggest costs, so for years Southwest hedged a large share of its fuel. In 2008, as oil climbed toward $150 a barrel, those hedges saved it about $1.3 billion in cash. Jet fuel wasn't traded on a futures exchange, so Southwest hedged with contracts tied to crude oil, heating oil, and gasoline, which came with basis risk of its own. Then oil collapsed at the end of 2008, and in 2009 the hedging program produced net losses of $467 million. Same strategy, opposite results, and both times the hedge was doing what hedges do.",
        "So who takes the other side of all these hedges? Often, speculators: traders with no corn or jet fuel who are simply betting on the price. They're sometimes called gamblers, but they do a real job. They take on the risk hedgers want to get rid of, and they keep enough buyers and sellers in the market that hedgers can trade whenever they need to.",
        "What this means for you as a young adult: you hedge already, even without futures. A fixed-rate mortgage hedges against rising interest rates. An emergency fund hedges against losing your job. Insurance hedges against disasters. The futures lesson is the mindset: when a price you can't control could really hurt you, it can be worth giving up some upside to take the worst case off the table."
      ),
      transcript: null,
      quiz: [
        {
          id: 1,
          question: "What is the main goal of hedging with futures?",
          options: [
            "To make as much profit as possible from price moves",
            "To reduce a price risk you already have",
            "To avoid paying taxes on crops",
            "To borrow money at a lower rate",
          ],
          correct: 1,
          explanation:
            "A hedger already has exposure, like a crop to sell or fuel to buy. The futures position offsets it so the price matters less.",
        },
        {
          id: 2,
          question: "A wheat farmer is worried prices will fall before harvest. Which hedge fits?",
          options: [
            "Buy wheat futures",
            "Do nothing, since futures only work for corn",
            "Sell wheat futures",
            "Buy more wheat seed",
          ],
          correct: 2,
          explanation:
            "Producers who fear falling prices sell futures (a short hedge). If prices fall, the futures gain offsets the cheaper crop.",
        },
        {
          id: 3,
          question: "An airline is worried that fuel prices will rise. Which hedge fits?",
          options: [
            "Buy futures tied to fuel prices",
            "Sell futures tied to fuel prices",
            "Sell its planes",
            "Buy stock in other airlines",
          ],
          correct: 0,
          explanation:
            "Buyers who fear rising prices go long. If fuel rises, the futures gain offsets the higher fuel bill. That's a long hedge.",
        },
        {
          id: 4,
          question:
            "A farmer sells corn futures at $4.60 to hedge 5,000 bushels. At harvest, corn is $3.80 and she sells her crop. What's her total, counting the futures?",
          options: ["$19,000", "$4,000", "$27,000", "$23,000"],
          correct: 3,
          explanation:
            "Crop: 5,000 × $3.80 = $19,000. Futures gain: $0.80 × 5,000 = $4,000. Total $23,000, the same $4.60 a bushel she locked in.",
        },
        {
          id: 5,
          question:
            "Same farmer, but corn rises to $5.40 at harvest. What happened to her hedge?",
          options: [
            "It lost $4,000, but she still ended up with $23,000 in total",
            "It gained $4,000, so she made $31,000",
            "It was cancelled automatically",
            "She lost her entire crop's value",
          ],
          correct: 0,
          explanation:
            "Her crop sold for $27,000 and the futures lost $4,000: $23,000 again. The hedge gave up the upside, which is exactly the trade she chose.",
        },
        {
          id: 6,
          question: "What is the \"basis\" in hedging?",
          options: [
            "The price you originally paid for a futures contract",
            "The gap between the local cash price and the futures price",
            "The minimum margin required to open a hedge",
            "The number of contracts in a hedge",
          ],
          correct: 1,
          explanation:
            "Local prices don't match futures exactly. A hedge removes most of the price risk but leaves this smaller basis risk behind.",
        },
        {
          id: 7,
          question: "What role do speculators play in futures markets?",
          options: [
            "They set the official price each day",
            "They are not allowed to trade futures",
            "They take on the risk hedgers want to shed and help keep the market easy to trade",
            "They guarantee every contract against default",
          ],
          correct: 2,
          explanation:
            "Speculators bet on prices, which means taking the other side of hedgers' trades. That keeps the market liquid, so hedgers can always find someone to trade with.",
        },
      ],
    },
    {
      id: "futures-pricing-rolling",
      title: "Futures Prices, Contango, and Rolling",
      subtitle: "Why \"buying oil\" in a fund isn't buying oil",
      duration: "12 min",
      difficulty: "Advanced",
      locked: false,
      videoUrl: null,
      content: paragraphs(
        "Every futures contract has a price, and it usually isn't the same as the price of the thing itself today. The price for delivery right now is called the spot price. A futures price for delivery next month, or next year, can be higher or lower. Understanding why explains one of the most common traps in investing.",
        "Start with the cost of carry. Suppose a commodity costs $100 today, and you'll need it in a year. You can buy a futures contract, or you can buy the commodity now and hold it for a year. Holding it costs money: your $100 could have been earning interest (say 4%, or $4), and you have to pay for storage (say $2 for the year). So a one-year futures price should land near $100 + $4 + $2 = $106. If it were much higher, traders could buy today, store it, and sell futures for a locked-in profit, and that buying and selling pushes the prices back in line.",
        "Stock index futures follow the same logic, minus the storage. Holding stocks ties up money that could earn interest, but the stocks pay you dividends. If the S&P 500 is at 6,000, interest rates are 4%, and dividends yield 1.2%, the difference is 2.8% a year. For a contract three months out, that's a quarter of 2.8%, or 0.7% of 6,000: about 42 points. So the futures price should be around 6,042.",
        "List the futures prices for every delivery month and you get a futures curve. It comes in two basic shapes:\n• Contango — later months cost more than nearer ones. It's the normal shape when storage and interest costs dominate\n• Backwardation — later months cost less. It usually means something is scarce right now, and buyers will pay extra to get it immediately",
        "Whatever the curve looks like, one rule always holds: as a contract nears expiration, its price moves toward the spot price. On the last day, a contract for delivery today is the same thing as buying today, so the two prices have to meet. This is called convergence.",
        "Now the trap. Futures contracts expire, but many funds that hold futures want to stay invested forever. So they roll: before each contract expires, they sell it and buy the next month's contract. When the market is in contango, that means selling the cheaper contract and buying the more expensive one, over and over.",
        "Watch what that does. Say oil sits at $50 and never moves for a whole year, and next month's contract always costs $51. Each month, the fund buys at $51, the contract drifts down to $50 as it nears expiration, and the fund sells at $50 and rolls into a new $51 contract. It loses about 2% a month. After 12 months it's down about 21%, even though the price of oil never changed. This is called roll drag, or negative roll yield. In backwardation it works the other way, in the fund's favor.",
        "In April 2020 this turned into something nobody had seen before. The pandemic shut down travel, oil demand collapsed, and storage tanks filled up, especially at the delivery hub in Cushing, Oklahoma. The May crude oil contract was about to expire, and anyone still holding it would have to take delivery of 1,000 barrels per contract with nowhere to put them. On April 20, 2020, holders paid others to take their contracts, and the May contract settled at −$37.63 a barrel. It was the first negative price since crude oil futures began trading in 1983.",
        "Many people who bought oil funds that spring expected to profit when oil recovered. They learned the hard way that a fund holding futures isn't the same as owning oil. It has to keep rolling, and in steep contango it can lag far behind the price of oil, or even lose money while oil rises.",
        "What this means for you as a young adult: many commodity funds, especially for oil, natural gas, and market volatility, hold futures, not the actual commodity. Before buying one, read what it holds and how it rolls. Roll drag can cost a fund far more each year than its expense ratio ever will."
      ),
      transcript: null,
      quiz: [
        {
          id: 1,
          question: "What is the spot price?",
          options: [
            "The price for delivery right now",
            "The highest price a futures contract reached",
            "The price set by the CFTC each year",
            "The futures price for next year",
          ],
          correct: 0,
          explanation:
            "Spot is today's price for immediate delivery. Futures prices for later months can sit above or below it.",
        },
        {
          id: 2,
          question:
            "A commodity costs $100 today. Interest rates are 4% a year and storage costs $2 a year. About where should a one-year futures contract trade?",
          options: ["$96", "$100", "$106", "$124"],
          correct: 2,
          explanation:
            "Cost of carry: $100 + $4 of lost interest + $2 of storage = $106. Much higher and traders could buy, store, and sell futures for a locked-in profit.",
        },
        {
          id: 3,
          question: "A futures market is in contango. What does that mean?",
          options: [
            "Prices are falling every day",
            "Later delivery months cost less than nearer ones",
            "The contract can't be traded",
            "Later delivery months cost more than nearer ones",
          ],
          correct: 3,
          explanation:
            "Contango is an upward-sloping curve: later months cost more. The opposite shape, with later months cheaper, is backwardation.",
        },
        {
          id: 4,
          question: "What happens to a futures price as its contract approaches expiration?",
          options: [
            "It moves toward the spot price",
            "It freezes at the price it was first traded at",
            "It always rises",
            "It drops to zero",
          ],
          correct: 0,
          explanation:
            "At expiration, a futures contract and buying today are the same thing, so the two prices converge.",
        },
        {
          id: 5,
          question:
            "A fund rolls oil futures every month in contango: it sells the expiring contract at $50 and buys the next one at $51. The spot price never moves. What happens to the fund over a year?",
          options: [
            "It stays flat, because oil didn't move",
            "It gains about 21%",
            "It loses about 21%",
            "It loses exactly $1",
          ],
          correct: 2,
          explanation:
            "Each roll loses about 2% as the $51 contract drifts down to $50. Twelve rolls compound to a loss of about 21%, with no change in the price of oil.",
        },
        {
          id: 6,
          question: "Why did May 2020 crude oil futures settle at a negative price?",
          options: [
            "The government banned oil sales",
            "Storage was nearly full, and holders who couldn't take delivery paid others to take their contracts",
            "A computer error at the exchange",
            "Oil companies stopped producing oil",
          ],
          correct: 1,
          explanation:
            "With tanks filling up, nobody wanted 1,000 barrels with nowhere to store them. On April 20, 2020, the contract settled at −$37.63.",
        },
        {
          id: 7,
          question: "You're thinking about buying an oil fund. What should you check first?",
          options: [
            "Whether its ticker symbol is easy to remember",
            "Only the past year's return",
            "Whether oil companies are profitable",
            "Whether it holds futures and how it rolls them, since roll costs can make it trail the price of oil",
          ],
          correct: 3,
          explanation:
            "A fund holding futures doesn't track the spot price. In contango, rolling steadily eats into returns, often far more than the expense ratio.",
        },
      ],
    },
    {
      id: "futures-risk",
      title: "Speculation and Futures Risk",
      subtitle: "Leverage cuts both ways",
      duration: "11 min",
      difficulty: "Advanced",
      locked: false,
      videoUrl: null,
      content: paragraphs(
        "Hedgers use futures to reduce risk. Speculators use them to take risk on, betting on where prices are headed. Speculating isn't illegal or wrong, and markets need it. But futures pack more risk into a smaller deposit than almost anything else a regular person can buy, and the data shows what usually happens to beginners.",
        "Why futures are so risky for individuals:\n• Leverage — a small deposit controls a big position, so small price moves make big dollar swings, in both directions\n• No floor — unlike buying an option, your loss isn't capped at what you put in. A big move can leave you owing money\n• Daily cash calls — mark-to-market means losses must be paid as they happen, which can force you out before a trade has time to work\n• Overnight gaps — futures trade nearly around the clock, and big news can move prices past a stop-loss order before it can fill",
        "Here's the math from the margin lesson, applied to a bad night. You hold one Micro E-mini S&P 500 contract with a $1,500 deposit and the index at 6,000. Bad news hits overnight and the market drops 10%. That's 600 points × $5 = $3,000. Your account isn't just empty: it's $1,500 below zero, and you owe your broker the difference.",
        "In 2024, economists at the CFTC published a study of 36,538 individual traders across 50 futures markets, from February 2021 to November 2022. Their conclusion was blunt: \"In general, we find that retail traders lose money in futures markets.\" The typical trader made only a handful of trades, many of them favored small contracts like the Micro E-mini S&P 500, and traders who lost more on their first trade were more likely to quit for good.",
        "Professionals get destroyed too. In 1995 Nick Leeson, a trader in Singapore for Barings, Britain's oldest merchant bank, hid losing bets on Japanese stock index futures in a secret account. In January 1995 an earthquake struck Kobe, Japan, the Japanese market fell, and his losses exploded. He kept adding to his bets, trying to win it all back. The final loss was about £827 million, more than the bank's entire capital. Barings, founded in 1762, collapsed and was sold for £1, and Leeson went to prison.",
        "Paul Tudor Jones nearly blew up as well. Early in his career, in the late 1970s, he put too much money into a single cotton trade. It went against him, and he lost roughly 60% to 70% of his clients' money. He came close to quitting. Instead, he rebuilt his whole approach around protecting what he had. As he later told Jack Schwager in the book Market Wizards: \"The most important rule of trading is to play great defense, not great offense.\"",
        "Rules in the spirit of Paul's:\n• Know your worst day — before trading, work out what a big move against you would cost in dollars, not just in percent\n• Size small — the smaller your position compared with your account, the more bad days you can survive\n• Don't add to a loser — putting more money into a losing trade to \"average down\" is how small mistakes become disasters, exactly what sank Barings\n• Decide your exit first — know the price at which you'll admit you're wrong before you get in\n• Never trade money you need — rent, tuition, and your emergency fund don't belong in a leveraged bet",
        "If you ever get curious about trading futures, a few guardrails. Micro contracts exist so smaller accounts can trade with less at stake. Futures brokers in the U.S. must be registered, and you can look up any firm or individual in the National Futures Association's free BASIC database before sending money. And be skeptical of anyone online promising easy money from futures. The CFTC regularly warns about trading scams, and a pitch that sounds too good to be true usually is.",
        "What this means for you as a young adult: you can build an excellent financial life without ever trading a futures contract. Futures are powerful tools for businesses that need to manage prices, and understanding them makes the financial news make sense. But if you ever speculate with them, remember Paul's rule: lock in a price today, settle up every day, and always know what a bad day costs you."
      ),
      transcript: null,
      quiz: [
        {
          id: 1,
          question: "What's the difference between a hedger and a speculator?",
          options: [
            "Hedgers only trade on weekends",
            "A hedger reduces a risk they already have; a speculator takes on risk to bet on prices",
            "Speculators must own the commodity they trade",
            "There is no difference",
          ],
          correct: 1,
          explanation:
            "The farmer selling futures against her crop is hedging. A trader with no crop betting corn will fall is speculating.",
        },
        {
          id: 2,
          question:
            "You hold one Micro E-mini S&P 500 contract ($5 per point) with a $1,500 deposit and the index at 6,000. The market drops 10% overnight. Where does your account end up?",
          options: [
            "At $1,350, the maintenance margin",
            "At $0, since losses stop at your deposit",
            "About $1,500 below zero, and you owe your broker",
            "Unchanged until you sell",
          ],
          correct: 2,
          explanation:
            "A 10% drop is 600 points × $5 = $3,000, twice your $1,500 deposit. Futures losses have no floor at zero.",
        },
        {
          id: 3,
          question: "What did a 2024 CFTC study of 36,538 retail futures traders find?",
          options: [
            "Most retail traders doubled their money",
            "Retail traders did better than professionals",
            "Retail traders only traded corn",
            "In general, retail traders lose money in futures markets",
          ],
          correct: 3,
          explanation:
            "The CFTC economists concluded that retail traders generally lose money, and that bigger first-trade losses were linked to quitting for good.",
        },
        {
          id: 4,
          question: "Why can a stop-loss order fail to protect a futures trader?",
          options: [
            "Prices can gap past the stop overnight, so it fills at a much worse price",
            "Stop-loss orders aren't allowed in futures",
            "Stop-loss orders only work on Fridays",
            "The clearinghouse cancels all stop-loss orders",
          ],
          correct: 0,
          explanation:
            "A stop becomes a market order once triggered. If news moves prices a long way at once, it fills wherever the market is, which can be far past your stop.",
        },
        {
          id: 5,
          question: "What turned Nick Leeson's trading losses into a disaster that destroyed Barings Bank?",
          options: [
            "One unlucky trade that lost a few thousand pounds",
            "The bank's decision to stop trading",
            "He hid the losses and kept adding to losing bets to try to win it back",
            "A rule change at the exchange",
          ],
          correct: 2,
          explanation:
            "Hidden losses plus doubling down turned a bad position into £827 million of losses, more than the whole bank's capital.",
        },
        {
          id: 6,
          question: "According to Paul Tudor Jones, what is the most important rule of trading?",
          options: [
            "Always trade the biggest position you can",
            "Play great defense, not great offense",
            "Never sell a losing position",
            "Follow tips from social media",
          ],
          correct: 1,
          explanation:
            "After nearly blowing up on a cotton trade early in his career, Jones built his approach around protecting capital first.",
        },
        {
          id: 7,
          question: "Which of these is a sound risk rule for any futures trade?",
          options: [
            "Add money to a losing trade to lower your average price",
            "Use your emergency fund so you can trade bigger",
            "Decide where you'll get out before you get in",
            "Ignore margin calls until the price comes back",
          ],
          correct: 2,
          explanation:
            "Knowing your exit in advance, and what it costs in dollars, keeps one bad trade from becoming a disaster.",
        },
      ],
    },
  ],
};
