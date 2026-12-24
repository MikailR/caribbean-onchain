/* Caribbean Onchain: directory data.
   All facts carried over unchanged from the original site (app-v5.js + index.html). */
window.CO = {
  groups: {
    infrastructure: "Infrastructure & FX",
    payments: "Payments & wallets",
    markets: "Capital markets"
  },
  companies: [
    {
      id: "vifi", name: "ViFi", logo: "vifi", color: "#172f43",
      sector: "Stablecoin FX & DeFi liquidity", group: "infrastructure",
      description: "Onchain foreign exchange and USD liquidity for emerging markets, where access to dollars is constrained.",
      funding: "$2M raised", confirmed: true, website: "https://vifilabs.xyz/",
      sources: [["Tony's Scroll profile", "https://gov.scroll.io/delegates/0x7f4a86478cdd09aae270bf3800e06e67db50c76d"]],
      founders: [
        { name: "Varoun Hanooman", initials: "VH", school: "Trinity College Dublin · UWI",
          bio: "MSc at Trinity College Dublin after undergraduate study at UWI, St. Augustine. Pursued PhD research with Google research funding and collaborated with Google's Media Algorithms team before entering startup life. Published work at ICIP and SPIE. Previously a founding engineer at Doodles." },
        { name: "Tony Olendo", initials: "TO", school: "University to confirm",
          bio: "Previously Lead Developer Relations Engineer at Polygon Labs and a builder of DAO tools at Coordinape. Experienced in banking technology in Trinidad and DeFi engineering. Academic background to confirm." }
      ],
      extra: "Raised US$2M across two rounds, with reported valuations of $15M and $30M. Institutional backing: Coinbase Ventures Base Ecosystem Fund, Bankless Ventures, Scroll Foundation, Lava VC and YZi Labs. Also supported by friends and family who backed the founders early. Grant providers: Circle and Uniswap Foundation. Funding and Varoun’s background are founder-reported."
    },
    {
      id: "guap", name: "Guap", logo: "guap", color: "#ffffff",
      sector: "Stablecoin wallets & access", group: "payments",
      description: "A stablecoin wallet initiative focused on making digital dollars and everyday financial access simpler.",
      funding: "Funding to confirm", confirmed: false, website: "https://www.getguap.app/",
      sources: [["Guap profile", "https://www.linkedin.com/company/theguapapp"]],
      founders: [
        { name: "Ari Ramdial", initials: "AR", school: "McGill University",
          bio: "Studied at McGill University, with engineering and research interests in algorithmic game theory and multi-agent systems. Previously led KNØX and worked with Rhodium Labs.",
          source: ["Professional profile", "https://www.linkedin.com/in/ariramdial"] },
        { name: "Alexandra Lutchman", initials: "AL", school: "York University",
          bio: "BA, Liberal Arts & Professional Studies, class of 2014. Named among York University’s Top 30 Changemakers Under 30 in 2021. Previously worked with Rhodium Labs.",
          source: ["York University alumni", "https://www.yorku.ca/alumniandfriends/2021-top30/"] }
      ],
      extra: "Current funding and additional product details remain to be confirmed."
    },
    {
      id: "wam", name: "WAM", logo: "wam", color: "#19312e",
      sector: "Digital payments & wallets", group: "payments",
      description: "Trinidad-based digital wallet and payment services platform for individuals and businesses.",
      funding: "Funding to confirm", confirmed: false, website: "https://wam.money/",
      sources: [["Company team", "https://wam.money/about"], ["Founder profile", "https://www.guardian.co.tt/business/pereira-launches-digital-wallet-platform-6.2.2430617.070ddba82d"]],
      founders: [
        { name: "Mark Pereira", initials: "MP", school: "Fatima College · University to confirm",
          bio: "Founder and CEO of WAM, and founder of Zed Labs. Attended Fatima College in Trinidad and gained entrepreneurial experience in Sydney before returning to Trinidad to build fintech infrastructure. University education is unconfirmed." }
      ],
      extra: "WAM reported partnerships with payment infrastructure providers. The Central Bank of Trinidad and Tobago registered WamNow as an e-money issuer in November 2025."
    },
    {
      id: "naytive", name: "Naytive", logo: "naytive", color: "#f3f5f3",
      sector: "Cross-border business infrastructure", group: "infrastructure",
      description: "Financial infrastructure for borderless entrepreneurs, spanning fiat and stablecoin accounts and business compliance.",
      funding: "Funding to confirm", confirmed: false, website: "https://naytive.com/",
      sources: [["Company profile", "https://www.linkedin.com/company/naytive"]],
      founders: [
        { name: "Kim Adams", initials: "KA", school: "UWI, Cave Hill",
          bio: "Attended the University of the West Indies, Cave Hill, from 2013 to 2015. Previously worked with Bitt. Building financial infrastructure for globally mobile entrepreneurs. Degree details remain unconfirmed.",
          source: ["Professional profile", "https://bb.linkedin.com/in/kimberlyadams15"] }
      ],
      extra: "Funding and additional academic qualifications remain to be confirmed."
    },
    {
      id: "folio", name: "Folio", logo: "folio", color: "#1A543E",
      sector: "Tokenized equities & brokerage", group: "markets",
      description: "Making global equity markets more accessible to people in emerging economies through tokenized stocks.",
      funding: "$250K MetaDAO raise", confirmed: true, website: "https://tryfolio.io/",
      sources: [["Team", "https://tryfolio.io/team/"], ["MetaDAO raise", "https://metadao.fi/companies/folio"]],
      founders: [
        { name: "Mikail Rahman", initials: "MR", school: "University of Waterloo",
          bio: "Computer science and mathematics at Waterloo. Published research on US equity clearing and worked on regulated real-world asset tokenization and DeFi products." }
      ],
      extra: "Folio closed a $250,000 token raise on MetaDAO on December 18, 2026, against $287,478 in commitments. The wider founding team includes Liam Corrigan, whose Caribbean connection is not established."
    },
    {
      id: "spotpay", name: "SpotPay", logo: "spotpay", color: "#ffffff",
      sector: "Stablecoin-powered neobanking", group: "payments",
      description: "A global stablecoin account for receiving money, paying locally, card spending and savings.",
      funding: "$500K · YC W26", confirmed: true, website: "https://www.spotpay.ai/",
      sources: [["Y Combinator profile", "https://www.ycombinator.com/companies/spotpay"], ["YC standard investment", "https://www.ycombinator.com/deal"]],
      founders: [
        { name: "Zsika Phillip", initials: "ZP", school: "Stanford University · Purdue University",
          bio: "Stanford MBA and computer science degree from Purdue University. Former Google lead engineer across Monetization, Cloud and YouTube. Raised between the Caribbean and Latin America." }
      ],
      extra: "Participated in Y Combinator’s Winter 2026 batch. The $500K amount reflects YC’s publicly documented standard investment terms, rather than a separate company-specific funding disclosure. The wider founding team includes Thomas Cesare-Herriau, whose Caribbean connection is not established."
    }
  ],
  contributors: [
    { id: "joshua-allum", name: "Joshua Allum", initials: "JA", org: "OpenSea", role: "Software Engineer",
      focus: "NFT & onchain marketplaces", education: "University of Waterloo",
      bio: "Trinidad and Tobago software engineer working on digital asset marketplaces; also co-founded local e-commerce platform Sell Your Stuff.",
      url: "https://lvl.tt/", orgUrl: "https://opensea.io/", logo: "opensea", color: "#e9f5ff" },
    { id: "brad-bachu", name: "Brad Bachu, PhD", initials: "BB", org: "Uniswap Labs", role: "Senior Research Scientist",
      focus: "DeFi market design", education: "MIT · Princeton University",
      bio: "Physics and mathematics at MIT; PhD in theoretical physics at Princeton. Researches AMMs, auctions, liquidity provision and execution quality.",
      url: "https://bradbachu.github.io/", orgUrl: "https://uniswap.org/", logo: "uniswap", color: "#fff2f7" },
    { id: "marc-thomas-arjoon", name: "Marc-Thomas Arjoon, CFA", initials: "MA", org: "Blockworks", role: "Research Analyst",
      focus: "Digital asset research", education: "University of Liverpool",
      bio: "Researches Ethereum, Bitcoin and their layer-2 networks. Previously led research on Ethereum and DeFi at CoinShares.",
      url: "https://app.blockworks.com/report/bwr-2025-theses", orgUrl: "https://blockworks.com/", logo: "blockworks", color: "#f4f3fa" },
    { id: "alysia-huggins", name: "Alysia Huggins", initials: "AH", org: "Espresso Systems", role: "Software Engineer",
      focus: "Blockchain infrastructure", education: "University to confirm",
      bio: "Known as @alysiatech. Builds blockchain infrastructure and shares technical perspectives on cross-chain interoperability and Web3 engineering.",
      url: "https://luma.com/user/alysiaespresso", orgUrl: "https://espressosys.com/", logo: "espresso", color: "#f4ece7" }
  ],
  universities: [
    ["TCD", "Trinity College Dublin", "Varoun Hanooman", "Ireland"],
    ["UW", "University of Waterloo", "Mikail Rahman · Joshua Allum", "Canada"],
    ["SU", "Stanford University", "Zsika Phillip", "United States"],
    ["PU", "Purdue University", "Zsika Phillip", "United States"],
    ["MU", "McGill University", "Ari Ramdial", "Canada"],
    ["YU", "York University", "Alexandra Lutchman", "Canada"],
    ["UWI", "University of the West Indies", "Varoun Hanooman · Kim Adams", "Caribbean"],
    ["MIT", "Massachusetts Institute of Technology", "Brad Bachu", "United States"],
    ["PU", "Princeton University", "Brad Bachu", "United States"],
    ["UL", "University of Liverpool", "Marc-Thomas Arjoon", "United Kingdom"]
  ],
  raises: [
    { name: "ViFi", note: "Founder-reported", amount: 2000000, label: "$2M" },
    { name: "SpotPay", note: "Y Combinator W26", amount: 500000, label: "$500K" },
    { name: "Folio", note: "MetaDAO raise", amount: 250000, label: "$250K" }
  ]
};
