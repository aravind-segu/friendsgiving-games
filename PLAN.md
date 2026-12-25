# 🦃 THE FRIENDSGIVING GAMES

A game-show night for 12 friends: two teams, one TV, one laptop, one host (you).
Built as a Databricks App, and it also runs fully offline on the laptop as a fallback.

---

## 1. Theme: Game Show × Friendsgiving

| Element | Direction |
|---|---|
| Show name | **THE FRIENDSGIVING GAMES** |
| Palette | Cranberry `#8E1B2E`, pumpkin `#E8772E`, harvest gold `#F2B33D`, cream `#FFF4E0`, deep brown stage `#2A1810` |
| Type | Chunky retro display font for titles (Bowlby One or Bungee), rounded sans for body (Fredoka). Fonts are bundled so they work offline |
| Stage look | Gold marquee-bulb border that chases around the title, spotlight vignette, wood-grain "podium" score panels |
| Mascot | **Gobbles**, an original cartoon turkey host in a bow tie, drawn as SVG. Pops in on reveals and correct answers |
| Motion | Card flips for reveals, score count-up with a bounce, falling **maple and autumn-leaf confetti** for wins, slide and zoom transitions between games |
| Sound | Synthesized in the browser (no licensing): ding, drumroll, sad trombone. Mute toggle `M` |

## 2. Tech Stack

**React + Vite + TypeScript + Framer Motion**, plus `canvas-confetti`.

- **Served by:** a small FastAPI `app.py` that serves the built `dist/` folder, deployed with `databricks apps deploy`.
- **State:** team names, player names, scores and which tiles have been used live in `localStorage`, so a refresh doesn't wipe the night. There's a "New Game" reset in settings.
- **Content:** every question, word and image lives in `src/content/*.json`, so edits don't touch code.
- **Offline fallback:** `npm run preview` on the laptop runs the exact same app.
- **Display:** built for 1920×1080, with big type readable from the couch. Fullscreen with `F`.

## 3. Flow

```
Team Setup ──▶ Home (game board) ──▶ pick a game tile ──▶ game ──▶ back to Home
                     ▲                                                │
                     └──────────────── scores persist ◀───────────────┘
                                         ...
                                  Final Results (confetti + winner)
```

**Persistent scoreboard bar** on every screen: team name, score, and `+1 / +5 / −1` buttons.
Hotkeys: `Q/W` for Team 1 +/−, `O/P` for Team 2 +/−, `H` for Home.

### Team Setup (start of night)
- Two team names (type them, or press shuffle for a suggestion: *The Gravy Boats*, *Stuffed & Dangerous*, *Turkey Lurkeys*, *Mashed Potatoes Mashed Feelings*).
- Six player names under each team. These are used on the Side Quest Points screen.

### Home Screen
- **Scoreboard front and centre:** a big podium for each team above the tiles. Whenever you come back to Home, the scores count up to their current values with any change since you left highlighted (e.g. `+12`).
- **Every game is optional.** Play them in any order and skip any of them (like Feud if time runs short).
- A big **🏁 DONE: Final Reveal** button (bottom-right) jumps straight to Final Results whenever you're ready. It asks "End the show?" first so a stray click can't trigger it.
- A game-show board of big tiles. Played tiles get a "✔ PLAYED" stamp but stay clickable.

| Tile | Game |
|---|---|
| 🖼️ | **Blurry Reveal** |
| 🔐 | **Password** |
| 🎯 | **Close Enough** (the precision games, including the 10-second timer) |
| ❓ | **Reverse Quiz** |
| 🤸 | **Hold My Gravy** (the physical challenges) |
| 📋 | **Feud** |
| 🗺️ | **Side Quest Points** |

(Final Results isn't a tile. It's the **DONE** button.)

---

## 4. The Games

### 4.1 🖼️ Blurry Reveal
- 10 images. Each starts **heavily blurred and zoomed in 4× on a random point**, then slowly sharpens and zooms out over about **a minute**.
- **Space** pauses or resumes. **Enter** reveals the full image and answer. **→** goes to the next image.
- The host awards points with the scoreboard buttons.
- Images go in `public/images/blur/` with `blur.json` (`{file, answer, focusX, focusY}`).

**Images:** your uploaded set (`uploaded-zip/BlurImages/`, contact sheet `uploaded_sheet.png`). All 10 are in, listed in play order:

| # | Image | File |
|---|---|---|
| 1 | Erling Haaland (Norway) | `haaland.jpeg` |
| 2 | Elizabeth Holmes | `elizabethHolmes.jpeg` |
| 3 | Kendrick Lamar, *Not Like Us* cover (Drake's house) | `notLikeUs.jpeg` |
| 4 | Lazeez (storefront) | `Lazeez.png` |
| 5 | Raygun, the Australian Olympic breakdancer | `australiaBreakDancer.jpeg` |
| 6 | Bad Bunny, Super Bowl halftime | `badBunny.webp` |
| 7 | Dana Porter Library | `Dana_Porter_Library_2.jpg` |
| 8 | Jensen Huang + the "Chinese spy" | `jensenHuang.webp` |
| 9 | Trump sleeping | `trumpSleeping.jpeg` |
| 10 | Justin Bieber watching YouTube at Coachella | `bieber.jpg` |

Notes:
- The two Waterloo images (#4, #7) are kept apart.
- #3 sets up Reverse Quiz #3 (Drake's real name).
- Spares: Danny DeVito and the classic memes in `meme-candidates/`.
- Raygun, Haaland, *Not Like Us*, Trump and Holmes are small (400–700 px), so they'll look a little soft at full reveal on the TV. That's fine for this game, but swap in bigger versions if you find them.

### 4.2 🔐 Password
- Words stay **hidden** on the TV. You show the clue-givers the word on your phone.
- Screen shows: "Word 3 of 10", a face-down card, and buttons:
  - **Reveal** flips the card to show the word (after it's guessed, or when everyone gives up)
  - **Guessed by Team 1** / **Guessed by Team 2** / **Nobody** (awards points)
  - **Next →**
- No timer.

**Words (10).** Most have more than one meaning, so the one-word clues send guessers the wrong way:
Crush · Pitch · Draft · Spring · Seal · Trunk · Jam · Shadow · Toast · Date

**Spares:** Bolt · Crane · Scale · Pupil · Organ · Bank · Squash · Mercury · Ruler · Match

📱 **`password_words.pdf`**: phone-sized, one word per page in big text (10 words + 10 spares), so you can swipe through it on your phone to show the clue-givers.

### 4.3 🎯 Close Enough: 6 Mystery Tiles
Six numbered gift boxes. Click one and it shakes, pops open, and reveals the challenge name, rules and target.
Each challenge has a **Results panel**: type both teams' measurements, it works out the error, highlights the winner, and adds points with **Award**.

| # | Revealed as | Challenge | Target / Scoring |
|---|---|---|---|
| 1 | **Banana Split** 🍌 | Cut a banana exactly in half, then weigh both pieces | Smallest weight difference wins |
| 2 | **Taste the Precision** 🌈 | Grab one handful of Skittles, no counting | Closest to 15 |
| 3 | **Cut the Deck** 🃏 | Cut a deck in one cut | Closest to 26 cards |
| 4 | **Half-Doh** 🟡 | Split Play-Doh in half by eye, then weigh both | Smallest difference wins |
| 5 | **Pour Decisions** 💧 | Pour 250 ml into a cup by eye | Closest to 250 ml |
| 6 | **The Turkey Timer** ⏱️ | Blindfolded, stop the clock at a **random target** | Closest to the target (see below) |

**The Turkey Timer** (everyone plays)
- **New Contestant** picks a **random whole-number target between 6 and 20 seconds** (e.g. "STOP AT 13 SECONDS") with a slot-machine spin, shown huge. Read it out to the blindfolded player.
- The contestant is **blindfolded**. A **giant clock is visible to the audience the whole time** so the room can react as it gets close.
- **Space** starts and **Space** stops. The result is shown big: `12.87 s, 0.13 off!`
- Buttons: **Add to Team 1**, **Add to Team 2**, **Reset** (same target, retry if they weren't ready), **New Contestant** (new random target).
- A side panel keeps each attempt (`Team · target · time · off by`), sorted by closest, so the best players stand out.

### 4.4 ❓ Reverse Quiz: the answer is shown, guess the question
- The answer is shown big. Teams shout a question. **Enter** reveals the official question. **→** goes to the next one.
- 🎯 **Specific** = only one question works, and these are hard. 🌀 **Generic** = many questions work. Any correct one scores, and the funniest gets a bonus point.
- The 20 below are already mixed in play order.

| # | On screen | Type | Official question |
|---|---|---|---|
| 1 | Blue, yellow, black, green, red | 🎯 | What are the colours of the Olympic rings? |
| 2 | Seven | 🌀 | How many continents / days in a week / Harry Potter books / deadly sins…? |
| 3 | Aubrey Drake Graham · Abel Makkonen Tesfaye · Jacques Bermon Webster II | 🎯 | What are the real names of Drake, The Weeknd and Travis Scott? (All three for full points) |
| 4 | Venezuela, Colombia, Ecuador, Peru, Bolivia, Chile, Argentina | 🎯 | Which countries does the Andes (the world's longest continental mountain range) run through? |
| 5 | Eggs, flour, milk, butter | 🌀 | What goes into pancakes? (Also crêpes, cake, Yorkshire pudding…) |
| 6 | Kevin | 🌀 | Who got left behind in *Home Alone*? (Also: *The Office*, the Minions…) |
| 7 | Spain, Argentina, France, Germany, Spain | 🎯 | Who won the last 5 men's World Cups (2026 → 2010)? |
| 8 | Park Place · Boardwalk | 🎯 | What are the dark-blue properties on a Monopoly board? |
| 9 | *Ne Zha 2* · *Zootopia 2* · *Demon Slayer: Infinity Castle* | 🎯 | What were the 3 highest-grossing **animated** movies of 2025? |
| 10 | Bad Bunny · Kendrick Lamar · Usher | 🎯 | Who were the last 3 Super Bowl halftime headliners (2026 → 2024)? |
| 11 | Harry Kane · Ousmane Dembélé · Rodri | 🎯 | Who won the last 3 Ballon d'Ors (2026 → 2024)? |
| 12 | *How to Be* · *Little Ashes* · *Twilight* | 🎯 | What were Robert Pattinson's first three lead roles (all 2008)? |
| 13 | *One Battle After Another* · *Anora* · *Oppenheimer* | 🎯 | What were the last 3 Best Picture winners (2026 → 2024)? |
| 14 | Avocado, cucumber, crab | 🎯 | What's in a California roll? |
| 15 | Heath Ledger · Joaquin Phoenix · Jared Leto | 🎯 | Who are three actors who've played the Joker? |
| 16 | Sean Connery · George Lazenby · Roger Moore | 🎯 | Who were the first three actors to play James Bond? |
| 17 | LeBron James · Kareem Abdul-Jabbar · Karl Malone | 🎯 | Who are the NBA's top 3 all-time scorers? |
| 18 | Burj Khalifa · Merdeka 118 · Shanghai Tower | 🎯 | What are the 3 tallest buildings in the world? |
| 19 | Instagram · WhatsApp · Oculus | 🎯 | Which companies did Facebook buy? |
| 20 | Snap · Crackle · Pop | 🎯 | Who are the Rice Krispies mascots? |

**Alternates** (swap any of these into a slot):
- Novak Djokovic · Rafael Nadal · Roger Federer: who has the most men's Grand Slam titles?
- Bad Bunny · Beyoncé · Taylor Swift: who won the last 3 Album of the Year Grammys (2026 → 2024)? (Overlaps Bad Bunny in #10, so use one or the other)
- Tall · Grande · Venti · Trenta: what are the Starbucks cup sizes?
- Hemsworth · Evans · Pratt · Pine: who are the four Hollywood Chrises?
- Bulbasaur · Charmander · Squirtle: what were the original Pokémon starters?
- Tobey Maguire · Andrew Garfield · Tom Holland: who has played Spider-Man in live action?
- YouTube · Fitbit · Waze: which companies did Google buy?
- Alvin · Simon · Theodore: who are the Chipmunks?

**Spares:** Onika Tanya Maraj · Farrokh Bulsara · Austin Richard Post → the real names of Nicki Minaj, Freddie Mercury and Post Malone (same 3-in-1 format)

### 4.5 🤸 Hold My Gravy (physical challenges)
Three mystery tiles. Each reveals the challenge name and rules. No timer or buzzer, so use the scoreboard to award points.

| Tile | Challenge | Props |
|---|---|---|
| **Rubber Band Pyramid** | Using only a rubber band with strings attached (each player holds a string), stack Solo cups into a pyramid | Rubber band, string, Solo cups |
| **Chopstick Drop** | A chopstick hangs on a string from your waist. Lower it into a water bottle while watching only through your phone's selfie camera | 2 water bottles, chopsticks, string |
| **Blind Delivery** | A blindfolded player carries a ball to a bucket and drops it in, guided only by their team's shouting | Blindfold, ball, bucket |

### 4.6 📋 Feud
- A board of 6 hidden answers with a flip animation. Keys **1–6** reveal answers, **X** shows a big red ✖ strike, and **S** steals.
- The round total builds up, then **Award to Team 1 / Team 2** adds it to the scoreboard.
- My own visual design (wood and gold Friendsgiving board), not a copy of the TV show's.
- **12 rounds: 6 real-data trivia + 6 funny.** Alternate them and play however many you have time for.

**📊 Real-data rounds** (answers ranked by actual figures; the source is shown on the board after the round)
1. **Name one of the most populous countries:** India 30 · China 25 · USA 18 · Indonesia 12 · Pakistan 9 · Nigeria 6 *(UN, 2024)*
2. **Name one of the tallest mountains on Earth:** Everest 30 · K2 25 · Kangchenjunga 18 · Lhotse 12 · Makalu 9 · Cho Oyu 6
3. **Name one of the busiest airports in the world:** Atlanta 30 · Dubai 25 · Tokyo Haneda 18 · Dallas/Fort Worth 12 · Shanghai Pudong 9 · Chicago O'Hare 6 *(ACI, 2025 passengers)*
4. **Name an NBA team with the most championships:** Celtics (18) 30 · Lakers (17) 25 · Warriors (7) 18 · Bulls (6) 12 · Spurs (5) 9 · Knicks / Heat / Pistons / 76ers (3 each, any one counts) 6 *(through the Knicks' 2026 title)*
5. **Name one of the best-selling video games of all time:** Minecraft 30 · GTA V 25 · Red Dead Redemption 2 18 · Wii Sports 12 · Mario Kart 8 9 · PUBG 6 *(Tetris is the host's call: it's 520M, but across many versions)*
6. **Name one of the most-followed people on Instagram:** Cristiano Ronaldo 30 · Messi 25 · Selena Gomez 18 · Kylie Jenner 12 · The Rock 9 · Ariana Grande 6 *(Nov 2026)*
- Spare: **Name one of the longest rivers in the world:** Nile · Amazon · Yangtze · Mississippi–Missouri · Yenisei · Yellow River

**😂 Funny rounds** (my estimates; swap in real survey numbers if you run one)
7. **Name something you never want to hear your pilot say:** "Oops" 30 · "Uh oh" 22 · "Is anyone here a pilot?" 16 · "Brace for impact" 13 · "We're low on fuel" 10 · "First time flying one of these" 9
8. **Name something you should never say on a first date:** "I'm married" 30 · Your ex's name 22 · "I love you" 15 · "My mom's going to love you" 12 · "So, how many kids do you want?" 11 · "Can you get this?" 10
9. **Name something your mom always asks when she calls:** "Did you eat?" 34 · "When are you coming home?" 22 · "Are you seeing anyone?" 18 · "How's work?" 12 · "Are you sleeping enough?" 8 · "Did you call your grandma?" 6
10. **Name something people lie about on dating apps:** Height 40 · Age 22 · Job 14 · Photos 12 · Weight 7 · Hobbies 5
11. **Name something you'd find in a junk drawer:** Batteries 30 · Rubber bands 20 · Takeout menus 15 · Tape 13 · Pens 12 · Random keys 10
12. **Name something you do when the Wi-Fi goes down:** Restart the router 38 · Use phone data 25 · Complain 14 · Read a book 9 · Go outside 8 · Talk to family 6

### 4.7 🗺️ Side Quest Points
You already have the quests and handouts. This screen is just for scoring:
- **Two columns, Team 1 | Team 2**, each listing its 6 player names (from Setup) with a number box next to each.
- Go around the room and type each person's quest points, then press **Submit**.
- Each column's total animates into that team's score (a count-up and a ding), and the boxes clear.

### 4.8 🏆 Final Results
Opened by the **DONE** button on Home, whatever games have been played.
Drumroll → the scores count up side by side → the winner's podium rises → leaf confetti storm → Gobbles takes a bow.

---

## 5. Controls Cheat Sheet (also shown with `?`)
| Key | Action |
|---|---|
| `H` | Home |
| `Space` | Pause blur / start-stop Turkey Timer |
| `Enter` | Reveal |
| `→` / `←` | Next / previous item |
| `1–6`, `X`, `S` | Feud reveal / strike / steal |
| `Q`/`W`, `O`/`P` | Team 1 / Team 2 score +1 / −1 |
| `M` | Mute |
| `F` | Fullscreen |

## 6. Project Layout
```
friendsgiving-games/
  app.py               # FastAPI: serves dist/ (Databricks App entry)
  app.yaml             # command: uvicorn app:app
  requirements.txt
  web/
    src/
      screens/         # Setup, Home, Blur, Password, CloseEnough, Reverse, HoldMyGravy, Feud, SideQuests, Final
      components/      # Scoreboard, Marquee, Gobbles, FlipCard, Confetti, TurkeyTimer
      content/         # blur.json, password.json, close-enough.json, reverse.json, feud.json
      sound.ts         # WebAudio ding/drumroll/trombone
    public/images/blur/
```

## 7. Build Plan
1. **Scaffold:** Vite + React + TS + Framer Motion, the theme, fonts, marquee, scoreboard, and Team Setup (teams + players) → Home routing.
2. **Games:** Close Enough (+ Turkey Timer) → Password → Blurry Reveal → Reverse Quiz → Feud → Hold My Gravy → Side Quest Points → Final.
3. **Polish:** sounds, Gobbles reactions, transitions, the `?` overlay.
4. **Verify:** run locally, screenshot every screen at 1920×1080, and play through each game with the keyboard.
5. **Deploy:** `databricks apps create friendsgiving-games` → `databricks apps deploy`.
6. **Dry run (you):** the day before, on the actual TV.

## 8. Needed From You
- [ ] **Workspace** to deploy to (with Apps enabled)
- [ ] The 5 ⬇️ meme images saved into `meme-candidates/` (or tell me to build with placeholders for now)
- [ ] A thumbs-up or edits on the words, questions and Feud boards
