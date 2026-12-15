export interface NewsArticle {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  imageHeight?: string;
}

export const newsArticles: NewsArticle[] = [
  {
    slug: "mvp-roty-2026",
    title: "Adam Swartzfager Is the 2026 MVP. Jameson Bench Is Rookie of the Year.",
    date: "December 15, 2026",
    excerpt:
      "Adam Swartzfager led the NDL in points and in blocks and steals, scored all twelve of the Mice's points in the playoff opener, and is the 2026 MVP. Jameson Bench, scoreless in his one regular season game, went 4-for-5 from the line in the playoffs and is Rookie of the Year.",
  },
  {
    slug: "all-doofensive-team-2026",
    title: "The 2026 All-Doofensive Team",
    date: "December 15, 2026",
    excerpt:
      "Ashton Anderegg, David Anderegg, Adam Swartzfager and Eli Huntsman make the All-Doofensive Team. Huntsman scored two points all season and took ten blocks and steals, which is the point of having a separate team at all.",
  },
  {
    slug: "all-ndl-teams-2026",
    title: "The 2026 All-NDL First and Second Teams",
    date: "December 15, 2026",
    excerpt:
      "Ashton Anderegg, Adam Swartzfager, David Anderegg and Finn Anderegg take the First Team — three Andereggs on three different sides. Grant Bowers, Isaac Cameron, Jack Baker and Zachary Armijo make the Second.",
  },
  {
    slug: "winterdome-seven-ot-two-suspensions",
    title: "Seven Overtimes at the Winterdome, Then Two Suspensions",
    date: "December 14, 2026",
    excerpt:
      "The Murray Mice beat the River Kings in seven overtime periods at the Winterdome. Jack Baker is suspended two games for throwing a chair at spectator Jameson Bench, and Jaxon Gladhart one for driving his car at Eli Huntsman afterwards.",
    image: "/images/news/winterdome-baker-chair.jpg",
    imageAlt: "Jack Baker on the frozen tramp at the Winterdome",
  },
  {
    slug: "dave-sits-out-winterdome-bdts-forfeit",
    title: "Dave Sits Out the Winterdome, and the BDT's Hand the River Kings Both",
    date: "December 12, 2026",
    excerpt:
      "David Anderegg has told the league he does not want to play the Winterdome, and the BDT's are forfeiting both games of their series to his son Ashton's River Kings. Hours after losing Armijo to a torn MCL, the BDT's leave the postseason without contesting it.",
  },
  {
    slug: "zach-armijo-mcl-autoshop",
    title: "Breaking: Armijo Tears MCL in Auto Shop, One Day Before the Playoffs",
    date: "December 12, 2026",
    excerpt:
      "Zachary Armijo tore his MCL playing pickup basketball in auto shop with Murray High's Jackson Taylor, a day before the BDT's open their playoff series against the River Kings. He will not play in it, and nothing in the rulebook gives the BDT's any relief.",
    image: "/images/news/armijo-mcl-brace.jpg",
    imageAlt: "Zachary Armijo's braced knee",
    imagePosition: "center 35%",
  },
  {
    slug: "mice-sweep-titans-round-one",
    title: "Three Points in Two Games: Mice Sweep the Titans",
    date: "November 28, 2026",
    excerpt:
      "The Murray Mice won 12-11 and 18-16 to take the first round. Adam Swartzfager scored all 12 of their points in the opener, then put up 14 and 4 assists in the close-out. Jameson Bench went 4-for-5 from the line trying to save game two.",
  },
  {
    slug: "halloween-doubleheader-fredholers",
    title: "Halloween Doubleheader: 7-for-7 and a Third-Quarter Walk-Off",
    date: "October 31, 2026",
    excerpt:
      "The Fredholers lost twice on Halloween. Adam Swartzfager scored 15 of the Mice's 16 in the first; in the second, Ashton Anderegg went 7-for-7 on two-pointers before Grant Bowers forfeited in the third quarter.",
  },
  {
    slug: "fredholers-forfeit-two-games",
    title: "Fredholers Forfeit Two: Grant Bowers Doesn't Show",
    date: "October 27, 2026",
    excerpt:
      "Grant Bowers failed to show for two fixtures, handing wins to the Murray Mice and River Kings. The Fredholers fall to 0-4, half of those losses without a shot being taken.",
  },
  {
    slug: "ashton-anderegg-17-fredholers",
    title: "Every Way You Can Score: Ashton Anderegg Drops 17",
    date: "October 21, 2026",
    excerpt:
      "Ashton Anderegg scored 17 of the River Kings' 20 in a rout of the Fredholers, going 4-for-6 on two-pointers and becoming the first player this season to score a one, a two and a three in the same game.",
  },
  {
    slug: "halloween-1v1-tournament",
    title: "Eight Men, One Dome: NDL Halloween 1v1 Tournament",
    date: "October 16, 2026",
    excerpt:
      "The NDL is running a 1v1 tournament on Halloween, with a field of roughly the league's top eight. No teammates, no captains — every pop up, bobble and shot is yours.",
    image: "/images/news/halloween-tournament.webp",
    imageAlt: "NDL Halloween tournament poster",
  },
  {
    slug: "bdts-edge-river-kings-zach-armijo-debut-game12",
    title: "BDT's Edge River Kings 6-5 in Zachary Armijo's Return From a Broken Kneecap",
    date: "October 14, 2026",
    excerpt:
      "Zachary Armijo scored 2 in his first game since breaking his kneecap, and David Anderegg added 4 as the BDT's held off the River Kings 6-5. Jack Baker went 0-for-15 in defeat.",
  },
  {
    slug: "bdts-sign-zachary-armijo",
    title: "He Asked for the BDT's and Got Them — Zachary Armijo Signs",
    date: "October 14, 2026",
    excerpt:
      "Nine days after returning from a broken kneecap and naming his target, Zachary Armijo got his wish. David Anderegg has signed him to the BDT's, their second free agent signing in three weeks.",
    image: "/images/news/zachary-armijo-returns.jpg",
    imageAlt: "Zachary Armijo",
  },
  {
    slug: "zachary-armijo-returns",
    title: "Zachary Armijo Is Back, and He Wants the BDT's",
    date: "October 5, 2026",
    excerpt:
      "A broken kneecap early this year cost Zachary Armijo his entire 2026 season. He has returned to the free agent pool and made his target clear — he wants David Anderegg to sign him to the BDT's.",
    image: "/images/news/zachary-armijo-returns.jpg",
    imageAlt: "Zachary Armijo",
  },
  {
    slug: "mice-outlast-bdts-triple-overtime",
    title: "Triple Overtime: Mice Outlast BDT's on a Bounce-In Winner",
    date: "September 25, 2026",
    excerpt:
      "Ben Martinsen's only make of the night bounced in to end three overtimes and beat the BDT's 10-9. Adam Swartzfager went 9-for-13 from one and 0-for-18 from everywhere else, and Aiden Shipp debuted for the BDT's days after signing.",
    image: "/images/news/mice-bdts-triple-ot.webp",
    imageAlt: "Play at the dome during the Murray Mice and BDT's triple overtime game",
  },
  {
    slug: "bdts-sign-aiden-shipp",
    title: "Handshake at the Dome: BDT's Sign Free Agent Aiden Shipp",
    date: "September 25, 2026",
    excerpt:
      "David Anderegg has gone to the open market. The BDT's have signed free agent Aiden Shipp, taking him off the 2027 draft board and onto the roster before any other captain made a move.",
    image: "/images/news/aiden-shipp-signing.webp",
    imageAlt: "David Anderegg shaking hands with Aiden Shipp in front of the dome",
  },
  {
    slug: "mice-beat-titans-jameson-bench-debut-game10",
    title: "Swartzfager Scores All 10 as Mice Beat Titans in Rookie Jameson Bench's Debut",
    date: "September 20, 2026",
    excerpt:
      "Adam Swartzfager scored every Murray Mice point in a 10-7 win over the Trampoline Titans to close out Sunday. Finn Anderegg scored all 7 for the Titans, and rookie Jameson Bench made his NDL debut.",
  },
  {
    slug: "finn-anderegg-returns-titans-beat-river-kings-game9",
    title: "Finn Anderegg Returns From Injury With 14 Points as Titans Top River Kings",
    date: "September 20, 2026",
    excerpt:
      "Back from a torn UCL, Trampoline Titans captain Finn Anderegg scored all 14 of his team's points in a 14-11 win over the River Kings. Jack Baker's career-high 8 points weren't enough to stop him.",
  },
  {
    slug: "murray-mice-edge-river-kings-game8",
    title: "Murray Mice Beat River Kings 11-10 in Double Overtime in Their Final Regular-Season Meeting",
    date: "September 20, 2026",
    excerpt:
      "The rivalry got even hotter in the final regular-season meeting between the two teams. Adam Swartzfager scored 10 points and the Murray Mice beat the River Kings 11-10 in double overtime. Ashton Anderegg's 9 points for the River Kings weren't enough.",
  },
  {
    slug: "fredholers-sign-archer-rugh-cut-ben-shapiro",
    title: "Fredholers Sign Free Agent Archer Rugh, Cut Ben Shapiro",
    date: "September 15, 2026",
    excerpt:
      "Grant Bowers has gone to the open market. The Freaky Fredholers have signed free agent Archer Rugh — a 2025 Winterdome veteran of the Jolly Jackrackers — and released Ben Shapiro, reshaping their roster mid-season without touching a draft pick.",
  },
  {
    slug: "jaxon-gladhart-all-star-mvp",
    title: "The Most Controversial MVP in Dooramp History",
    date: "September 12, 2026",
    excerpt:
      "Jaxon Gladhart played a quarter for each team after Ben Hoag's no-show, went 0-for-5 from deep, and walked off with the 2026 All-Star MVP over Adam Swartzfager — on a broken toe.",
  },
  {
    slug: "ndl-all-star-game-2026",
    title: "Adam's Team Edges David's Team 8-7 in the 2026 All-Star Game",
    date: "September 12, 2026",
    excerpt:
      "A buzzer-beating Adam Swartzfager three, a no-show that left the league a player short, and an All-Star who scored for both sides. Adam's Team took the 2026 All-Star Game by a single point.",
  },
  {
    slug: "all-star-roster-confirmed",
    title: "All-Star Roster Confirmed — Draft and Tip-Off Saturday at 11:30",
    date: "September 9, 2026",
    excerpt:
      "Jaxon Gladhart, Ben \"Benny Buckets\" Martinsen, Frank Patrone and Ben Hoag are in as the fan-voted All-Stars, joining all four captains. Eli Huntsman missed out from the IL, and Finn Anderegg is sidelined too. The top two captains draft Saturday morning, then the game begins.",
  },
  {
    slug: "all-star-game-moved-to-saturday",
    title: "All-Star Game Moved to Saturday, September 12",
    date: "September 9, 2026",
    excerpt:
      "The first NDL All-Star Game has been pushed from Wednesday to Saturday, September 12, giving the league its best shot at a full roster and a full crowd. Rosters, captains and format are unchanged.",
  },
  {
    slug: "ndl-all-star-vote",
    title: "NDL All-Star Vote Is Live — Cast Your Ballot Now",
    date: "August 25, 2026",
    excerpt:
      "The first-ever NDL All-Star vote is open. The top 4 fan picks will earn a spot in the game, with David Anderegg and Adam Swartzfager drafting the rest of the rosters as All-Star captains.",
  },
  {
    slug: "murray-mice-avenge-river-kings-game7",
    title: "Five Overtimes — Murray Mice Outlast River Kings 8-7",
    date: "August 23, 2026",
    excerpt:
      "The longest game in dooramp history took five overtimes to settle. Adam Swartzfager scored all 8 Murray Mice points and Frank Patrone debuted minutes after being traded, as the Mice avenged their Game 5 upset by a single point.",
  },
  {
    slug: "frank-patrone-traded-to-murray-mice",
    title: "Deadline Deal — Frank Patrone Traded to Murray Mice for 2027 First-Rounder",
    date: "August 23, 2026",
    excerpt:
      "In a stunning move right before their game with the River Kings, the Murray Mice acquired Frank Patrone from the BDT's in exchange for a 2027 first-round draft pick.",
  },
  {
    slug: "adam-swarzfager-back-to-back-threes",
    title: "Adam Swartzfager Hits Back-to-Back Threes — A Dooramp First",
    date: "August 8, 2026",
    excerpt:
      "Adam Swartzfager drilled two three-pointers in a row in the 4th quarter of Game 6, the first time it's ever been done in dooramp, capping a 3-make day from deep across two games.",
  },
  {
    slug: "murray-mice-rout-fredholers-game6",
    title: "Murray Mice Bounce Back, Rout Freaky Fredholers 12-2",
    date: "August 8, 2026",
    excerpt:
      "Hours after falling to the River Kings, Adam Swartzfager and Ben Martinsen regrouped to blow past Grant Bowers and Isaac Cameron in the Freaky Fredholers' season debut, 12-2.",
  },
  {
    slug: "river-kings-upset-murray-mice-game5",
    title: "River Kings Stun Undefeated Murray Mice 9-6",
    date: "August 8, 2026",
    excerpt:
      "Ashton Anderegg was perfect inside the arc, going 7-for-7 on ones and twos, as the River Kings snapped the Murray Mice's unbeaten streak, winning 9-6.",
  },
  {
    slug: "murray-mice-edge-bdts-game4",
    title: "Martinsen Makes His Debut as Murray Mice Edge BDT's 8-6",
    date: "July 22, 2026",
    excerpt:
      "Adam Swartzfager and first-round pick Ben Martinsen, playing in his first game of the season, teamed up to hold off David Anderegg and the BDT's 8-6, keeping the Murray Mice unbeaten.",
  },
  {
    slug: "captains-clash-game3",
    title: "Captains Clash — Finn and Ashton Nearly Come to Blows in Game 3",
    date: "July 16, 2026",
    excerpt:
      "The River Kings held off the Trampoline Titans 8–4, but the game was overshadowed by a heated altercation between captains Finn Anderegg and Ashton Anderegg after an illegal slap of the ball.",
  },
  {
    slug: "bdts-beat-river-kings",
    title: "Dave's Game-Winner — BDT's Edge River Kings in Thriller",
    date: "June 27, 2026",
    excerpt:
      "David Anderegg hit a clutch one-pointer with five seconds left to give the BDT's a 5–4 victory over the River Kings in one of the most dramatic finishes the NDL has seen.",
    image: "/images/news/dave-game-winner.png",
    imageAlt: "David Anderegg hitting the game-winning shot",
    imagePosition: "object-top",
    imageHeight: "h-72",
  },
  {
    slug: "solo-play-banned",
    title: "Solo Play Banned — NDL Mandates Minimum Two-Man Rosters",
    date: "June 11, 2026",
    excerpt:
      "The NDL has officially banned solo play, requiring all teams to field at least two players per game. The move reshapes strategy league-wide and closes a loophole in the ELO system.",
  },
  {
    slug: "game1-adam-victory",
    title: "Adam Goes Solo — Murray Mice Captain Wins the Season Opener",
    date: "June 9, 2026",
    excerpt:
      "Adam Swartzfager stepped up alone as a solo captain and took down Ashton Anderegg and Jack Baker of the River Kings in the first game of the 2026 NDL season.",
    image: "/images/news/game1-adam-victory.jpg",
    imageAlt: "Players gathered around the dooramp before Game 1",
  },
  {
    slug: "draft-results",
    title: "NDL Draft Results — Captains Stock Their Rosters",
    date: "May 31, 2026",
    excerpt:
      "The inaugural NDL draft is in the books. Captains Grant, Finn, Ashton, Adam, and David traded picks across three rounds to build out the Freaky Fredholers, Trampoline Titans, River Kings, Murray Mice, and BDT's.",
    image: "/images/news/draft-results.png",
    imageAlt: "NDL team logos",
  },
  {
    slug: "finn-ucl-tear",
    title: "Finn Anderegg Suffers Minor UCL Tear Ahead of 2026 Season",
    date: "May 30, 2026",
    excerpt:
      "Finn Anderegg has suffered a minor UCL tear while playing baseball, raising concerns about his availability as the 2026 NDL regular season approaches.",
    image: "/images/news/finn-ucl-injury.jpg",
    imageAlt: "Finn Anderegg down after UCL injury",
  },
  {
    slug: "bret-gold-challenge",
    title: "Bret Gold Issues 2v1 Challenge — \"Beat Me and I'll Let You Quit\"",
    date: "May 28, 2026",
    excerpt:
      "In a stunning development, former 90s pro dooramper Bret Gold has issued a direct challenge to retirees Owen Buckwalter and Max M: face him in a 2v1 match, and if they win, he will formally accept their retirements.",
    image: "/images/news/owen-bret-retirement.png",
    imageAlt: "Owen Buckwalter and Bret Gold",
  },
  {
    slug: "owen-buckwalter-retires",
    title: "Owen Buckwalter Retires — One Week Before Season Opener",
    date: "May 27, 2026",
    excerpt:
      "In a blow to the NDL community, Owen Buckwalter has announced his retirement from competitive dooramp — just one week before the start of the regular season.",
  },
  {
    slug: "ndl-launches",
    title: "The NDL is here.",
    date: "2026",
    excerpt:
      "The National Dooramp League officially launches online. Stay tuned for rules, player stats, and more.",
  },
];
