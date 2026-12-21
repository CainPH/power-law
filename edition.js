/*
 * POWER LAW — edition file
 * ------------------------------------------------------------
 * This is the only file an editor needs to touch each week.
 *
 * Each question has:
 *   prompt      what the player sees
 *   short       a 1–3 word label used on the results screen
 *   type        "person" lets surnames match on their own ("Moritz")
 *   rule        the ruling shown after the answer is revealed
 *   editorsCall true = flag the question as a judgement call
 *   answers     every accepted answer
 *     name        canonical spelling (shown to players)
 *     aliases     other spellings / names that should also count
 *     w           popularity tier, 5 = everyone says it, 1 = deep cut
 *                 (DEMO: these are editorial guesses. In the live version
 *                 real pick rates replace them after the first players.)
 *     note        optional one-liner shown when someone picks it
 *     hideInReveal  accept it, but never feature it as a "deep cut"
 *   nearMisses  plausible wrong answers that get a custom put-down
 *               instead of "not in our ledger". The player can retry.
 */

window.POWER_LAW_CONFIG = {
  gameName: "Power Law",
  publication: "Newcomer",
  publicationUrl: "https://www.newcomer.co",
  tagline: "Be non-consensus — and right.",
  secondsPerQuestion: 30,
  // Where the share text points. Leave blank to use the page's own URL once hosted.
  shareUrl: "",
  // Demo mode shows the "estimated pick rates" notice and a reset button.
  demoMode: true
};

window.POWER_LAW_EDITION = {
  number: 1,
  weekOf: "December 21, 2026",
  questions: [
    /* ---------------------------------------------------------- 1 */
    {
      id: "sequoia-partners",
      short: "Sequoia partners",
      prompt: "Name a current or former Sequoia Capital partner.",
      type: "person",
      rule: "Partners at Sequoia, past or present — including partners at Sequoia China, India and Israel before the 2023–24 split. Associates, scouts and EIRs don't count.",
      answers: [
        { name: "Doug Leone", aliases: ["Douglas Leone"], w: 5 },
        { name: "Michael Moritz", aliases: ["Mike Moritz", "Sir Michael Moritz"], w: 5 },
        { name: "Roelof Botha", aliases: ["Roelof"], w: 5 },
        { name: "Don Valentine", aliases: ["Donald Valentine"], w: 4, note: "Founded Sequoia in 1972." },
        { name: "Alfred Lin", w: 4 },
        { name: "Pat Grady", aliases: ["Patrick Grady"], w: 4 },
        { name: "Shaun Maguire", w: 4 },
        { name: "Jim Goetz", aliases: ["James Goetz"], w: 3, note: "Led Sequoia's WhatsApp investment." },
        { name: "Sonya Huang", w: 3 },
        { name: "Stephanie Zhan", w: 3 },
        { name: "Konstantine Buhler", w: 3 },
        { name: "Jess Lee", aliases: ["Jessica Lee"], w: 3 },
        { name: "Mike Vernal", aliases: ["Michael Vernal"], w: 3 },
        { name: "Carl Eschenbach", w: 3, note: "Left to run Workday." },
        { name: "David Cahn", w: 3 },
        { name: "Neil Shen", aliases: ["Shen Nanpeng", "Nanpeng Shen"], w: 3 },
        { name: "Bryan Schreier", w: 2 },
        { name: "Ravi Gupta", w: 2 },
        { name: "Andrew Reed", w: 2 },
        { name: "Bogomil Balkansky", w: 2 },
        { name: "Matt Miller", aliases: ["Matthew Miller"], w: 2 },
        { name: "Luciana Lixandru", w: 2 },
        { name: "Julien Bek", w: 1 },
        { name: "Anas Biad", w: 1 },
        { name: "George Robson", w: 1 },
        { name: "Pierre Lamond", w: 1 },
        { name: "Gordon Russell", w: 1 },
        { name: "Mark Stevens", w: 1 },
        { name: "Greg McAdoo", aliases: ["Gregory McAdoo"], w: 1, note: "Led Sequoia's seed round in Airbnb." },
        { name: "Aaref Hilaly", w: 1 },
        { name: "Omar Hamoui", w: 1 },
        { name: "Bill Coughran", w: 1 },
        { name: "Shailendra Singh", w: 1 },
        { name: "Rajan Anandan", w: 1 },
        { name: "Haim Sadger", w: 1 },
        { name: "Gili Raanan", w: 1 },
        { name: "Shmil Levy", w: 1 },
        { name: "Mike Goguen", aliases: ["Michael Goguen"], w: 1, hideInReveal: true },
        { name: "Josephine Chen", w: 1, hideInReveal: true },
        { name: "Charlie Curnin", w: 1, hideInReveal: true },
        { name: "Lauren Reeder", w: 1, hideInReveal: true }
      ],
      nearMisses: [
        { aliases: ["John Doerr"], msg: "Kleiner Perkins, not Sequoia." },
        { aliases: ["Bill Gurley"], msg: "Benchmark, not Sequoia." },
        { aliases: ["Peter Thiel"], msg: "Founders Fund, not Sequoia." },
        { aliases: ["Marc Andreessen", "Ben Horowitz"], msg: "Wrong firm. That's a16z." },
        { aliases: ["Reid Hoffman"], msg: "Greylock, not Sequoia." },
        { aliases: ["Mary Meeker"], msg: "Kleiner Perkins, then Bond. Never Sequoia." }
      ]
    },

    /* ---------------------------------------------------------- 2 */
    {
      id: "a16z-led",
      short: "a16z-led rounds",
      prompt: "Name a company that has had a funding round led by a16z.",
      type: "company",
      rule: "Andreessen Horowitz led or co-led at least one round. Joining a round led by someone else doesn't count.",
      answers: [
        { name: "Coinbase", w: 5 },
        { name: "Airbnb", w: 4 },
        { name: "GitHub", w: 4, note: "$100m in 2012, then a16z's biggest cheque." },
        { name: "Databricks", w: 4 },
        { name: "Substack", w: 4 },
        { name: "Clubhouse", w: 4 },
        { name: "Lyft", w: 3 },
        { name: "Oculus", aliases: ["Oculus VR"], w: 3, note: "Led its Series B months before Facebook bought it." },
        { name: "Pinterest", w: 3 },
        { name: "Instacart", w: 3 },
        { name: "OpenSea", w: 3 },
        { name: "Mistral AI", aliases: ["Mistral"], w: 3 },
        { name: "Character.AI", aliases: ["Character AI", "CharacterAI"], w: 3 },
        { name: "Thinking Machines Lab", aliases: ["Thinking Machines"], w: 3, note: "A $2bn seed round, 2025." },
        { name: "Figma", w: 3 },
        { name: "Cursor", aliases: ["Anysphere"], w: 3 },
        { name: "Anduril", aliases: ["Anduril Industries"], w: 3 },
        { name: "ElevenLabs", aliases: ["Eleven Labs"], w: 2 },
        { name: "Deel", w: 2 },
        { name: "Wise", aliases: ["TransferWise"], w: 2 },
        { name: "Okta", w: 2 },
        { name: "Zenefits", w: 2 },
        { name: "Foursquare", w: 2 },
        { name: "Genius", aliases: ["Rap Genius"], w: 2 },
        { name: "BuzzFeed", w: 2 },
        { name: "Uniswap", aliases: ["Uniswap Labs"], w: 2 },
        { name: "Yuga Labs", aliases: ["Bored Ape Yacht Club", "BAYC"], w: 2 },
        { name: "Flock Safety", aliases: ["Flock"], w: 2 },
        { name: "Roblox", w: 2 },
        { name: "Tanium", w: 1 },
        { name: "Imgur", w: 1 },
        { name: "Compound", aliases: ["Compound Finance", "Compound Labs"], w: 1 },
        { name: "Aptos", aliases: ["Aptos Labs"], w: 1 },
        { name: "Mysten Labs", aliases: ["Sui"], w: 1 },
        { name: "EigenLayer", aliases: ["Eigen Labs", "Eigen Layer"], w: 1 },
        { name: "Sky Mavis", aliases: ["Axie Infinity", "Axie"], w: 1 },
        { name: "Alchemy", w: 1 },
        { name: "Honor", w: 1 },
        { name: "Mixpanel", w: 1 },
        { name: "Hippocratic AI", aliases: ["Hippocratic"], w: 1 },
        { name: "Black Forest Labs", w: 1 },
        { name: "Pinecone", w: 1 },
        { name: "Hebbia", w: 1 },
        { name: "Luma AI", aliases: ["Luma"], w: 1 }
      ],
      nearMisses: [
        { aliases: ["Facebook", "Meta"], msg: "a16z bought Facebook shares, but never led a round." },
        { aliases: ["Twitter", "X"], msg: "a16z joined the 2011 round. DST led it." },
        { aliases: ["Instagram"], msg: "a16z was in the seed round, but Baseline Ventures led it." },
        { aliases: ["Skype"], msg: "That was a 2009 buyout led by Silver Lake, not a startup round." }
      ]
    },

    /* ---------------------------------------------------------- 3 */
    {
      id: "paypal-mafia",
      short: "PayPal Mafia",
      prompt: "Name a company founded by a member of the PayPal Mafia.",
      type: "company",
      rule: "Founded or co-founded by an early PayPal alum, before or after PayPal. VC firms count. PayPal itself doesn't.",
      answers: [
        { name: "Tesla", aliases: ["Tesla Motors"], w: 5, note: "Musk joined after incorporation; a 2009 settlement lets him claim co-founder." },
        { name: "SpaceX", aliases: ["Space X"], w: 5 },
        { name: "YouTube", w: 5 },
        { name: "LinkedIn", w: 5 },
        { name: "Palantir", aliases: ["Palantir Technologies"], w: 5 },
        { name: "Yelp", w: 4 },
        { name: "Affirm", w: 4 },
        { name: "Founders Fund", w: 4 },
        { name: "Yammer", w: 3 },
        { name: "OpenAI", aliases: ["Open AI"], w: 3, note: "Musk co-founded it in 2015." },
        { name: "xAI", aliases: ["x.AI", "X AI"], w: 3 },
        { name: "Neuralink", w: 3 },
        { name: "The Boring Company", aliases: ["Boring Company"], w: 3 },
        { name: "Craft Ventures", aliases: ["Craft"], w: 2 },
        { name: "Opendoor", aliases: ["Open Door"], w: 2, note: "Keith Rabois co-founded it." },
        { name: "Slide", w: 2 },
        { name: "Inflection AI", aliases: ["Inflection"], w: 2 },
        { name: "Zip2", w: 2, note: "Musk's startup before PayPal." },
        { name: "500 Startups", aliases: ["500 Global"], w: 1, note: "Dave McClure ran marketing at PayPal." },
        { name: "Clarium Capital", aliases: ["Clarium"], w: 1 },
        { name: "Thiel Capital", w: 1 },
        { name: "Geni", w: 1 },
        { name: "Gigafund", w: 1, note: "Luke Nosek's firm." },
        { name: "Valar Ventures", aliases: ["Valar"], w: 1 },
        { name: "Mithril Capital", aliases: ["Mithril"], w: 1 },
        { name: "Glow", w: 1, note: "Max Levchin's fertility app." },
        { name: "HVF", aliases: ["HVF Labs"], w: 1 },
        { name: "MixBit", w: 1 },
        { name: "AVOS Systems", aliases: ["AVOS"], w: 1 },
        { name: "Manas AI", aliases: ["Manas"], w: 1 }
      ],
      nearMisses: [
        { aliases: ["SolarCity", "Solar City"], msg: "Musk's cousins Lyndon and Peter Rive founded it. He was chairman." },
        { aliases: ["Facebook", "Meta"], msg: "Thiel was the first outside investor, not a founder." },
        { aliases: ["PayPal", "X.com"], msg: "That's the mothership. Name something they built after it." },
        { aliases: ["Stripe"], msg: "Thiel and Musk were early backers, not founders." },
        { aliases: ["Square", "Block"], msg: "Keith Rabois was Square's COO, not a founder." },
        { aliases: ["eBay"], msg: "eBay bought PayPal in 2002. It's the other way round." }
      ]
    },

    /* ---------------------------------------------------------- 4 */
    {
      id: "moritz-portfolio",
      short: "Moritz portfolio",
      prompt: "Name a former Michael Moritz portfolio company.",
      type: "company",
      rule: "Companies where Moritz ran Sequoia's investment or held its board seat. He left Sequoia in 2023, so every one counts as former.",
      answers: [
        { name: "Google", aliases: ["Alphabet"], w: 5 },
        { name: "Yahoo", aliases: ["Yahoo!"], w: 4 },
        { name: "PayPal", w: 4 },
        { name: "Stripe", w: 4 },
        { name: "Klarna", w: 4, note: "He chaired its board." },
        { name: "Zappos", w: 3 },
        { name: "LinkedIn", w: 3 },
        { name: "Instacart", w: 3, note: "On the board from 2013." },
        { name: "YouTube", w: 3, note: "Roelof Botha's deal, under Moritz's Sequoia. We'll allow it." },
        { name: "Kayak", w: 2 },
        { name: "Webvan", w: 2 },
        { name: "Skyscanner", w: 2 },
        { name: "eToys", w: 1 },
        { name: "Flextronics", aliases: ["Flex"], w: 1 },
        { name: "Strava", w: 1 },
        { name: "Getir", w: 1 },
        { name: "Green Dot", w: 1 },
        { name: "GameFly", w: 1 },
        { name: "Sugar Inc", aliases: ["PopSugar", "Sugar"], w: 1 },
        { name: "Pure Digital", aliases: ["Flip", "Flip Video"], w: 1, note: "Maker of the Flip camera." }
      ],
      nearMisses: [
        { aliases: ["Apple"], msg: "He wrote a book about Apple (The Little Kingdom), but Sequoia's Apple deal was Don Valentine's." },
        { aliases: ["Cisco"], msg: "Don Valentine's deal." },
        { aliases: ["WhatsApp"], msg: "Jim Goetz's deal." },
        { aliases: ["Airbnb"], msg: "Greg McAdoo's deal." }
      ]
    },

    /* ---------------------------------------------------------- 5 */
    {
      id: "yc-public",
      short: "YC goes public",
      prompt: "Name a Y Combinator company that has gone public.",
      type: "company",
      rule: "Went through Y Combinator, then listed on a stock exchange by IPO, direct listing or SPAC. Companies that are still private, or were acquired before listing, don't count.",
      answers: [
        { name: "Airbnb", w: 5 },
        { name: "DoorDash", aliases: ["Door Dash"], w: 5 },
        { name: "Coinbase", w: 4 },
        { name: "Dropbox", w: 4 },
        { name: "Reddit", w: 4 },
        { name: "Instacart", aliases: ["Maplebear"], w: 3 },
        { name: "GitLab", w: 3 },
        { name: "PagerDuty", w: 2 },
        { name: "Amplitude", w: 2 },
        { name: "Ginkgo Bioworks", aliases: ["Ginkgo"], w: 2 },
        { name: "Meesho", w: 2, note: "Listed in India in December 2025." },
        { name: "Rigetti Computing", aliases: ["Rigetti"], w: 1 },
        { name: "Embark Trucks", aliases: ["Embark"], w: 1 }
      ],
      nearMisses: [
        { aliases: ["Stripe"], msg: "It's a YC company, but still private." },
        { aliases: ["Scale AI", "Scale"], msg: "It's a YC company, but still private." },
        { aliases: ["Twitch", "Justin.tv"], msg: "Amazon bought it before it ever listed." },
        { aliases: ["Cruise"], msg: "GM bought it. It never went public." },
        { aliases: ["OpenAI"], msg: "Sam Altman ran YC, but OpenAI never went through it." }
      ]
    },

    /* ---------------------------------------------------------- 6 */
    {
      id: "openai-mafia",
      short: "OpenAI alumni",
      prompt: "Name a startup co-founded by a former OpenAI employee.",
      type: "company",
      rule: "At least one co-founder worked at OpenAI before starting it. OpenAI's investors and board members don't count.",
      answers: [
        { name: "Anthropic", w: 5, note: "Founded in 2021 by Dario and Daniela Amodei and other OpenAI alumni." },
        { name: "Safe Superintelligence", aliases: ["SSI", "Safe Superintelligence Inc"], w: 4, note: "Ilya Sutskever's company." },
        { name: "Thinking Machines Lab", aliases: ["Thinking Machines"], w: 4, note: "Mira Murati's company." },
        { name: "Perplexity", aliases: ["Perplexity AI"], w: 3, note: "Aravind Srinivas worked at OpenAI before founding it." },
        { name: "xAI", aliases: ["x.AI", "X AI"], w: 3, note: "Co-founders Igor Babuschkin and Kyle Kosic came from OpenAI." },
        { name: "Eureka Labs", aliases: ["Eureka"], w: 2, note: "Andrej Karpathy's company." },
        { name: "Adept", aliases: ["Adept AI"], w: 2, note: "David Luan ran engineering at OpenAI." },
        { name: "Covariant", w: 2, note: "Pieter Abbeel, Peter Chen and Rocky Duan." },
        { name: "Periodic Labs", aliases: ["Periodic"], w: 2, note: "Co-founded by former OpenAI research VP Liam Fedus." },
        { name: "Applied Compute", w: 1 },
        { name: "Cresta", w: 1, note: "Tim Shi was on OpenAI's early technical staff." },
        { name: "Gantry", w: 1, note: "Josh Tobin's company." }
      ],
      nearMisses: [
        { aliases: ["Mistral", "Mistral AI"], msg: "Its founders came from Meta and DeepMind." },
        { aliases: ["Cohere"], msg: "Its founders came out of Google Brain." },
        { aliases: ["Character.AI", "Character AI"], msg: "Founded by ex-Googlers Noam Shazeer and Daniel De Freitas." },
        { aliases: ["Inflection", "Inflection AI"], msg: "Founded by Mustafa Suleyman of DeepMind, with Reid Hoffman." }
      ]
    },

    /* ---------------------------------------------------------- 7 */
    {
      id: "generalist-early",
      short: "Early-stage generalists",
      prompt: "Name a generalist, early-stage VC firm with a $100m+ fund.",
      type: "company",
      editorsCall: true,
      rule: "Editors' call: invests across sectors, is best known for leading seed to Series A, and its latest early-stage fund is $100m or more. Multi-stage giants and sector specialists are out.",
      answers: [
        { name: "Benchmark", aliases: ["Benchmark Capital"], w: 5 },
        { name: "First Round Capital", aliases: ["First Round"], w: 5 },
        { name: "Union Square Ventures", aliases: ["USV", "Union Square"], w: 4 },
        { name: "Y Combinator", aliases: ["YC", "YCombinator"], w: 4, note: "It's an accelerator, but it fits the brief." },
        { name: "Accel", aliases: ["Accel Partners"], w: 4 },
        { name: "Greylock", aliases: ["Greylock Partners"], w: 3 },
        { name: "Index Ventures", aliases: ["Index"], w: 3 },
        { name: "Initialized Capital", aliases: ["Initialized"], w: 3 },
        { name: "Felicis", aliases: ["Felicis Ventures"], w: 3 },
        { name: "Balderton Capital", aliases: ["Balderton"], w: 3 },
        { name: "Floodgate", w: 2 },
        { name: "True Ventures", aliases: ["True"], w: 2 },
        { name: "Spark Capital", aliases: ["Spark"], w: 2 },
        { name: "Matrix", aliases: ["Matrix Partners"], w: 2 },
        { name: "CRV", aliases: ["Charles River Ventures"], w: 2 },
        { name: "Lerer Hippeau", w: 2 },
        { name: "BoxGroup", aliases: ["Box Group"], w: 2 },
        { name: "Uncork Capital", aliases: ["Uncork", "SoftTech VC"], w: 2 },
        { name: "Pear VC", aliases: ["Pear"], w: 2 },
        { name: "NFX", w: 2 },
        { name: "LocalGlobe", aliases: ["Local Globe"], w: 2 },
        { name: "Seedcamp", w: 2 },
        { name: "Northzone", w: 2 },
        { name: "Creandum", w: 2 },
        { name: "Atomico", w: 2 },
        { name: "Primary Venture Partners", aliases: ["Primary"], w: 1 },
        { name: "Cherry Ventures", aliases: ["Cherry"], w: 1 },
        { name: "Kindred Capital", aliases: ["Kindred"], w: 1 },
        { name: "Speedinvest", aliases: ["Speed Invest"], w: 1 },
        { name: "Plural", w: 1 },
        { name: "Project A", aliases: ["Project A Ventures"], w: 1 },
        { name: "Firstminute Capital", aliases: ["firstminute", "First Minute Capital"], w: 1 }
      ],
      nearMisses: [
        { aliases: ["Sequoia", "Sequoia Capital"], msg: "Multi-stage, from seed to public stocks. Out on a technicality." },
        { aliases: ["Andreessen Horowitz", "a16z"], msg: "Multi-stage, with separate funds for each sector." },
        { aliases: ["Lightspeed", "Lightspeed Venture Partners"], msg: "Multi-stage, with big growth funds." },
        { aliases: ["General Catalyst"], msg: "Multi-stage, and increasingly multi-everything." },
        { aliases: ["Founders Fund"], msg: "Multi-stage, with dedicated growth funds." },
        { aliases: ["Tiger Global", "Tiger"], msg: "Growth and crossover. Very much not early-stage." },
        { aliases: ["SoftBank", "Vision Fund", "SoftBank Vision Fund"], msg: "The Vision Fund is many things. Early-stage generalist isn't one of them." },
        { aliases: ["Lux Capital", "Lux"], msg: "Deep-tech specialists." },
        { aliases: ["Lowercarbon Capital", "Lowercarbon"], msg: "Climate specialists." },
        { aliases: ["Forerunner", "Forerunner Ventures"], msg: "Consumer specialists." }
      ]
    }
  ]
};
