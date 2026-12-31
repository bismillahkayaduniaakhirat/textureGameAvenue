# Changelog

Dolan Kediri (formerly Grand Tex Avenue – Kediri Stories). Versions follow `MAJOR.MINOR.PATCH`.
The version lives in `VERSION`, `GAME_VERSION` in `main.js` and the `main.js?v=` tag in `index.html`.

## [1.13.0] - 2026-12-27

### Added
- Six places rebuilt from photographs, OpenStreetMap outlines and news sources, each in its own file:
  - Hutan Joyoboyo (`joyoboyo.js`): cone gate, name wall, Panji Galuh corridor, amphitheatre, canopy walk that can be climbed, orchid garden, playground and a 519 m jogging loop.
  - Stadion Brawijaya (`stadion.js`): red Gate F, white arcades, purple stands, orange running track, floodlights and pitch. The gates are open.
  - Tirtoyoso and Pagora (`kolam.js`): two six-lane pools, splash pads, park, duck boats, stage and small zoo.
  - Pondok Wali Barokah (`ldii.js`): mosque, courtyard and the 99 m Menara Asmaul Husna, visible from far away.
  - Stasiun Kediri (`stasiun.js`): station front, hall, platforms and the C1140 locomotive monument.
  - Kodim 0809 and the front of Yonif 521 (`kodim.js`). The Yonif compound stays closed, as in real life.
- Swimming (`renang.js`): walk into a pool to swim. Shift swims faster and uses breath.
- Drag further up to look up at tall buildings; the view comes down again when walking.
- Black and white painted kerbs between road and pavement across the whole city.
- Seven missions at these places: a swimming race at Pagora, rubber ducks to collect in Tirtoyoso, a penalty shoot-out in Stadion Brawijaya, a 519 m running race in Hutan Joyoboyo, a small boy who wants to see the train, a clean-up under Menara Asmaul Husna, and seedlings from Kodim 0809. They appear online once the mission rows are in the live database.
- New mission steps `lomba` (race, swimming or running) and `penalti`, and floating `cari` items with `kolam`; see `MISI.md`.
- Sky (`langit.js`): colours follow the game clock, the sun and moon move, soft clouds drift, stars at night, faint light shafts early and late in the day. Distant fog always matches the horizon.
- Rain: short showers, about one eighth of the time, the same for every player. Clouds close in, streaks fall and asphalt gets wet and shiny. There is no rain sound yet, and rain also falls through awnings.
- Splashes when swimming and behind the jet ski, and faint speed lines with a slightly wider view at high speed (not when the device asks for reduced motion).
- Reflections of the sky and sun on the river, pools, vehicles and windows (`bahan.js`).
- In-game phone (`hp.js`): the HP button or the H key opens a phone with friends, Ojek Dolan and shortcuts to the map, shop search, missions, wallet, invites and leaderboard.
- Friends: a friend is only added after the other player accepts. Friends can be removed or blocked, and "Jangan ganggu" makes you look offline. There is no chat. Open to adults whose account is 7 days old with 10 missions done.
- Friends can send each other coins, up to 50 a day.
- Ojek Dolan (`ojek.js`): a short ride with a driver to 22 well-known places, or to a friend who says yes. The first ride each day is free, after that 10 coins.
- Sign-up asks for the year of birth. The year itself is not stored.
- Shop report: owners open "Laporan" in Tokoku to see the last 30 days: visitors per day, items viewed, WhatsApp taps and confirmed sales. It shows counts only, never player names.
- "Pasang iklan" (`iklan.js`): a public price list with a lower rate for small businesses, and a request form that goes to the admin panel. Open it from the wallet, the phone, or one of five empty billboards in the city. Nothing is paid in the game. Sponsored missions and the night bazaar are listed as coming soon.
- Ride together: ask a friend standing next to their motorbike for a lift. The driver accepts first, and either side can end the ride.
- Custom motorbike and bicycle (`rakit.js`): build them part by part in the Garasi tab, with a preview. Looks only, no extra speed. Friends see your build.
- Sponsored missions: a clearly marked mission that invites players to visit one shop and look at its goods. The admin starts and stops them.
- Night bazaar (`bazar.js`): stalls of real shops in front of Mall Alun-Alun, every Saturday from 18.00 to 22.00 WIB. A stall opens the shop itself.
- Eleven items in Dolan Mart are marked "Khas Kediri", including a new Bandar ikat shirt.
- Players can delete their account from the wallet. A privacy page (`privasi.html`) explains what is stored.

### Changed
- Pigeons and chickens (`unggas.js`) have a smooth body and real wings instead of boxes. Pigeons fold their wings on the ground, spread them and tuck their legs in flight, and vary in colour.
- New jet ski shape (V hull, foot wells, two-level seat, mirrors, jet nozzle) and a real wake: bubbling foam in three trails that spreads and fades, with spray from the hull and the jet.
- New coin prices: clothes, furniture, houses and rare motorbikes cost more. Items already bought stay with their owner. The daily coin limit from missions is now 1,500, and invites count for 5 friends a month.
- Dolan Mart checks the price shown on screen. If it changed in the meantime, nothing is charged and the player is asked to reload.
- Playing together is now only with accepted friends. The public rooms where strangers saw each other are gone.
- The game now starts at Stasiun Kediri: in the opening the player walks out of the station, waves, and starts on the forecourt facing the city. The title page shows the station instead of the first shop.
- The head office of Gudang Garam Unit 1 on Jalan Mayjend. Sungkono (`gudanggaram.js`) replaces a plain green block: leaning glass front with red and blue ornaments, red skirt roofs, a visitor canopy to walk under, white rear block with helipad, garden, pond, covered parking and a red fence with two open entrances. The footprint comes from OpenStreetMap; heights are estimated from photographs and the company logo is deliberately not copied.
- The helicopter (`heli.js`) has a new body with one smooth skin, real windows, a proper tail and skids.
- Missions that accept any land vehicle now have a scooter waiting nearby.
- The mountains on the horizon (`gunung.js`) have ridges and valleys instead of plain cones: Wilis and Klotok to the west, Kelud with its crater to the east. They now darken at night.
- Shadows turn with the sun during the day.
- Dust, steam, leaves and fireworks move on the graphics chip (`partikel.js`). On weak devices the extra effects switch off by themselves.
- Masjid Agung (`masjidagung.js`) is rebuilt from photographs: it faces east to Jalan Panglima Besar Sudirman and the square, with tiered green roofs, arcades, a checkered courtyard and a tall minaret. The houses that stood in front of it are gone.
- The kuda lumping is now a flat woven horse with painted flames, saddle cloth and black fibre mane, held between the legs.
- The balloon floats on its string: it sways in the wind and trails behind when the player walks.
- The umbrella has a curved canopy with ribs and a hooked handle, the wings have layered feathers, and items worn on the back have shoulder straps that fit the body.
- Fountains at the mall, Bundaran Sekartaji and Pagora have moving water with ripples (`airmancur.js`).
- Cats (`kucing.js`) have a more natural body, face and gait.

### Fixed
- Nothing floats over the Brantas any more: the player, grass, bushes and trees stay on land all along the river, and the gap in the stone bank is closed.
- Jet ski piers can be walked: down the stairs, onto the pontoon and back. A jet ski can be boarded from anywhere on its pier, and stepping off next to the pontoon puts you on it.
- The motorcycle workshop no longer shows the same card twice after a purchase.
- Every parked two-wheeler leans on a side stand. The stand folds when someone rides.
- A truck is no longer held up by traffic it does not touch, and lighter vehicles are pushed aside by heavier ones.
- Painted kerbs no longer run across the mouth of a junction like a zebra crossing.

## [1.12.0] - 2026-12-27

### Added
- Hills (`bukit.js`). The west side of the city now rises towards Gunung Klotok, from SRTM elevation data: level by the river, about 23 m at the Selomangleng garden and 34 m at the cave. Roads, houses, poles, vendors, walkers, traffic, vehicles and missions follow the ground. The rest of the city stays flat.
- The Goa Selomangleng complex (`selomangleng.js`), laid out from the OpenStreetMap map and photographs: the roadside garden with the "Selomangleng" letters, heart, white fence, split gate and golden dancer; the parking gate and stalls; the entrance corner with the name wall, three Panji panels, brick gate and ticket booth; Museum Airlangga; the round stage; food stalls and shelters.
- The cave is an andesite outcrop with two openings, reached by a winding stone stairway. Both rooms can be entered and have reliefs and an altar.
- Forest on the slope of Gunung Klotok.
- Admins can jump to any place: click a spot or a pin on the map, or "Pindah ke sana" in the mission list. The landing spot is always free ground, never inside a building or in the river.

### Changed
- Missions and barista shifts now need an account, so the coins are always saved. Without one the player is asked to register or log in, and the mission starts right after. Practice coffee stays open to everyone, without coins. If the session ends during a mission, the player can log in again and still receive the reward.
- The echo mission and the "Goa Selomangleng" destination moved from the roadside garden to the cave. The live database needs the two updates in `supabase/dolan.sql`; until then the mission still starts in the garden.

### Fixed
- Pedestrians and vehicles no longer wait for each other forever at junctions. A vehicle held up by people gives the way ahead back so they can cross; people step back from the road, and turn round after 16 to 26 seconds at the kerb.
- At most three people wait at one kerb, and nobody is pushed onto the asphalt by the others.
- Vehicles on side streets get a turn at busy junctions, and vehicles stop for people by their full body width.
- A driver sounds the horn and a message appears when the player stands in the road and blocks traffic.

## [1.11.0] - 2026-12-27

### Added
- New people (`orang.js`): one continuous skinned body with a sculpted face, photographed skin, hair and fabric textures. Six bodies (young, middle-aged and old men and women) wear T-shirts, shirts, batik, jackets, hijab, sarongs and skirts. Mission characters, riders, shop staff, Dolan Mart and the player all use them. If the files cannot be loaded the game falls back to the old model.
- Three levels of detail for people, chosen by camera distance, and half-size textures on phones.
- `tools/orang/` builds `assets/orang/` from MakeHuman's CC0 assets.
- Cats (`kucing.js`) with a smooth body, jointed legs, whiskers, coat patterns, a four-beat walk and a sitting pose. Street cats and the mission cat share the model.
- Train (`kereta.js`): shaped locomotive and carriages with bogies and couplings, on continuous rails with sleepers and ballast.
- The river lies below the streets (`sungai.js`), with decks, piers and railings on every bridge. Jet skis pass under them.
- McDonald's has its own building.
- Pavements along the main and residential streets (`jalan.js`).
- Underbone motorbike (`bebek`) with spoked wheels, a finned engine, leg shields, twin shocks and a stitched seat. It is parked around town and ridden in traffic.
- Sedan, family car and truck.
- City bus, coach and fire engine (`bus.js`), an old roadster bicycle with turning pedals, a new underbone, a two-stroke, a manual motorbike and a three-wheeled cargo motorbike (`motor2.js`). All can be ridden or driven; most also appear in traffic.
- Horse carriage with a jointed walking horse, a tourist road train whose trailers follow through turns, and a pedal car with light tubes (`wisata.js`).
- Electric commuter train (`krl.js`) that takes turns with the diesel train. The real line through Kediri is not electrified.
- Alun-Alun Kediri is a five-storey mall (`mall.js`) with escalators and 60 units for players who sell online. Each floor holds one category: fashion, beauty, electronics, home and hobby, food.
- Two lifts in the mall serve all five floors and a rooftop with a deck, a garden and a view of the city.
- Players apply for a mall unit in the mall, or for a street shop with "Pasang toko". Once approved they manage their profile and up to 60 products under "Tokoku" (`lapak.js`).
- Admin panel in the wallet for accounts listed in `dolan_admin`: approve or reject applications, choose the unit, close and reopen shops.
- Product search also finds shops in the mall.
- `supabase/mall.sql`: applications, shop owners, admins and their functions. Run on the Dolan Kediri project on 2026-12-26, after the updated `toko.sql`.
- Level crossings (`rambu.js`) at 14 roads that cross the railway: barriers with striped arms, flashing red lamps and a bell. They close about 16 seconds before the train arrives. Vehicles and pedestrians wait, and a lowered arm also stops the player.
- Traffic lights that change and are obeyed, at both ends of Jembatan Brawijaya and at the SMAN 1 junction, with stop lines on the road.
- Character screen (`rupa.js`): on the first visit the player chooses a young or old man or woman, then may change skin, hair, hijab or peci, shirt, trousers, shorts, skirt or sarong, shoes, moustache and glasses. All of it is free and can be changed later from the wallet or Dolan Mart.
- The look is saved to the account, returns on another device and is visible to other players. Guests keep it until the page is closed, and it moves into the account when they sign up.
- Eight missions: spilled gethuk at the station, a food carrier for Lirboyo, the echo of Goa Selomangleng, a lost football supporter, a runaway study group, a blind date, a retired becak driver as passenger, and the last angkot.
- After a guest's first mission the game offers to create an account so the coins are kept.
- A mission that needs a becak or an angkot parks one beside the road near its character.
- `supabase/dolan.sql` has a new column `rupa`, the function `dolan_rupa` and the eight missions. Run on the Dolan Kediri project on 2026-12-26.
- Headlights and tail lights come on at dusk, with pools of light on the road (`sorot.js`). Tail lights brighten when the vehicle brakes.
- Jobs (`kerja.js`), in a new "Kerja" tab of the mission list. Each has five ranks and a uniform that is worn while working. A rank changes the title, not the pay.
  - Ojek: three rides make a shift with a summary. Passengers, parcels and café orders; crashes cost stars.
  - Meatball seller (`pentol.js`): drive the cart to one of four spots and serve six customers the order they ask for before their patience runs out.
  - Barista shift: four orders in a row at a real café in the game, with a faster needle each time.
- "Buku Dolan", a stamp book with five chapters. A finished mission gives a stamp and a full chapter gives a title shown in the wallet.
- Three missions: stand-in bus driver, a kindergarten outing on the tourist road train without spilling the ice cream, and a fire engine call-out.
- Three helmets in Dolan Mart. Any helmet raises the top speed of motorbikes by 5 percent.
- `supabase/dolan.sql` has the jobs, helmets, three missions and the number of times each job was finished. Run on the Dolan Kediri project on 2026-12-26.
- "Hari ini", a new tab in the mission list with three tasks a day: a mission in the city centre, one in another area and a light one (two ojek rides or one work shift). All three give 40 coins, and four finished days in a week give 100 more. The days need not be consecutive.
- "Ajak teman" in the wallet: every account has an invite code and a link to share. A friend who really plays earns the inviter 100 coins, then 100 more, and gets 50 coins. The friends and their progress are listed.
- `supabase/dolan.sql` has the daily tasks and invitations. Run on the Dolan Kediri project on 2026-12-27.
- Shopping earns game coins: 1 coin for every Rp1,000 at a shop whose owner has an account, up to 100 per order and 500 per month. The WhatsApp order carries a code such as DK-7KQ2M; the coins arrive 24 hours after the shop marks it as paid.
- "Pesananku" in the wallet lists a player's orders. "Pesanan" in Tokoku lists the orders of a shop, with buttons for paid and cancelled, and its visits in the last 30 days.
- Admins see which buyers and shops repeat, and can stop the coins of one shop.
- Two missions that visit a real shop: Pak Lidah, a food judge with mouth ulcers, and Pak Lupa, who forgot a present. The shop is drawn at random; the mission is hidden when no shop fits.
- `supabase/dolan.sql`, `supabase/toko.sql` and `supabase/mall.sql` have the shopping coins, orders and shop visits. Run on the Dolan Kediri project on 27 December 2026.
- Fourteen outfits in a new "Baju" tab of Dolan Mart (`busana.js`): rock, cosplay, campus and village styles. They replace the free clothes while worn and are visible to other players. Players in hijab always get long sleeves and long trousers. The band name and all patterns are invented.
- Garage (`motor.js`, `wahana.js`), a new "Garasi" tab in the mission list with three rare vehicles: Jago 150, Vespa Pakdhe and Onthel Kumpeni. Each has its own list of tasks and costs 400 coins to register. The game has no luck draws.
- Owned vehicles can be called from any street with F or the "Panggil" button. A parking attendant leaves it at the roadside, at most once every 20 seconds.
- Helmet checks (`polisi.js`) at one of three streets, changing every hour. Riding past quickly without a helmet starts a chase. Being stopped costs nothing: the officer gives advice and lends a yellow helmet for five minutes. Entering a shop or the mall ends the chase.
- Four missions: Cak Kempling's motorbike, a ride down memory lane with Pakdhe, nine parts of an old bicycle with one clue a day, and an officer who chases the player for a reason.
- `supabase/dolan.sql` has the outfits, the garage and the four missions. Run on the Dolan Kediri project on 27 December 2026.
- Houses (`rumah.js`) in a small estate with a guard post: a boarding room (250 coins), Tipe 36 (1,500) and Tipe 45 (3,000). One house per account; moving up to a larger one deducts the price of the old one. The estate and its layout are invented.
- Twenty pieces of furniture and decoration, sold at the "Dolan Perabot" kiosk on the fourth floor of the mall and in the house itself. The owner drags, turns and stores them, and changes the paint. The game refuses a piece that does not fit.
- Players can visit the houses of others. "Pulang" shows the way to your own house.
- `supabase/dolan.sql` has the houses and furniture (`dolan_rumah`, `dolan_perabot`). Run on the Dolan Kediri project on 27 December 2026.
- Five full-body costumes in Dolan Mart: rooster, goat, orange cat, water gallon, and pocong (800 to 1,200 coins).
  A helmet can still be worn with a costume.
- The leaderboard has a weekly tab. It counts coins from missions and errands only, restarts every Monday,
  shows last week's champion, and shows your own rank when you are outside the top ten.
- Seasonal events: New Year, Kediri's birthday (late July), and Independence Day. Each one brings street banners,
  coloured flags across the city, and its own mission. New Year also has fireworks over Alun-Alun at night
  and gives 1.5 times the coins for every mission.
- People who give missions at the same place now stand apart instead of overlapping.
- `supabase/dolan.sql` has the costumes, the weekly leaderboard and the events. Run on the Dolan Kediri project on 27 December 2026.

### Changed
- Pedestrians (`pejalan.js`) keep to the pavement, turn at corners and wait at the kerb before crossing.
- Traffic (`lalin.js`) follows lanes, curves through turns and takes turns at junctions.
- "Pasang toko" sends the application to the database instead of opening WhatsApp, and needs a Dolan Kediri account.
- All Dolan Mart hats, the barongan mask and the glasses are remodelled and sit on the head of every body. Hair and hijab lie flat under them. The ojek helmet is an open-face helmet with a peak and chin strap.
- Walking and running (`gerak.js`) follow key poses of a real gait: hips and shoulders counter-rotate, the foot rolls from heel to toe, and speed changes blend.
- Motorbikes, vespas and becak (`motor.js`) are remodelled with handlebars, levers and mirrors. Riders hold the grips and put their feet on the footrests; passengers sit behind them. Jet skis have a handlebar and the horse carriage has reins.
- Cars (`mobil.js`) are remodelled at real size: one continuous body with windows, door gaps, wheel arches, lamps and number plates. Paint and glass reflect the sky, on motorbikes too.
- Jumping has a take-off, a tuck and a landing that bends the knees; a running jump becomes a long stride. The jump is slightly lower.
- The greeting wave uses the right arm with a raised forearm and an open palm.
- Aprons have a bib, a pocket, a neck strap and a bow at the back.

### Fixed
- Traffic moves smoothly: no more nodding, twitching between throttle and brake, or snapping to a new direction.
- Umbrellas, balloons and iced tea are held in the hand, with a bent arm and closed fingers, instead of floating beside the body. They are put away while driving.
- The `bebek` side stand folds up while someone rides it and comes down when parked.
- The mall's information clerk stands behind a ring counter, no longer inside a solid table.
- Vehicles fit through gaps that look wide enough. Mirrors no longer count as body width, a grazed corner slides past instead of stopping dead, and city tiles that are still loading are no longer solid.
- Traffic takes about a sixth of the processing time it did.
- People no longer walk through each other or through the player. They step aside, wait or turn round.
- Vehicles the player can take, and mission characters, no longer stand on the road or the railway.
- Houses and shops no longer reach over the pavement: footprints from the map are clipped at its edge. Named buildings and landmarks are never cut.
- Poles, carts, trees and parked vehicles leave the pavement free, and pedestrians walk on it.
- The strap of the shoulder bag is attached to the bag and lies on the clothes.
- Feet stay under the hips while walking and running, so legs no longer cross or spread.
- The yellow ring of a shop moves when a pole or a cart blocks it, and stays off the street where there is room.
- Poles and trees no longer stand on the railway or in the station yard.
- Anyone in a hijab wears long sleeves and a long skirt or trousers.
- Vehicles and people no longer pass through the train.
- Wheels turn at the speed of the vehicle on every wheeled vehicle, and front wheels and handlebars steer into the bend.
- Traffic lights no longer show red, yellow and green together.
- Passengers and missions bound for Stadion Brawijaya stop at its roadside. The old spot was inside a building.
- Wheels rest on the asphalt and feet on the pavement instead of sinking a few centimetres into them.
- Riders put a foot on the ground and the motorbike leans onto it when it stops.
- A mission that needs a vehicle parks it clear of buildings and other vehicles, and finds a street further away when none is near.
- An error in one mission step cancels that mission instead of stopping the game.
- The card of a nearby place no longer covers the mission panel, and the direction pill hides while someone talks.

## [1.10.0] - 2026-12-24

### Added
- Missions, events, places and passengers come from the database, with `assets/misi.json` as fallback. Guide: `MISI.md`. `?koordinat` shows the player's position.
- Jet skis on the Brantas with four docks, and a river mission.
- Texture Coffee, Tropis Coffee and Lastay can be entered, with their real menus (`assets/toko_demo.json`). Tropis prices are from May 2025, Lastay prices from a visitor's photo; Lastay's position is approximate.
- Every business can be entered. One that has not joined shows "Toko ini belum masuk game", has an empty room for its category and no invented goods. Schools, places of worship, banks, offices, police and hospitals stay closed.
- A yellow ring marks the door of every business. Stepping into it on foot opens a joined shop, or a pop-up saying the shop is not registered yet with buttons to look inside or register it. Not shown while riding or on a mission.
- Coffee minigame in the three coffee shops (`kopi.js`). Coins are granted by the server as mission `kopi`.
- Six landmarks modelled after the owner's photos (`landmark.js`): Taman Sekartaji, Bundaran Sekartaji, Gereja Merah, Monumen Kediri Syu, SMAN 1 and SMAN 2. Sizes are estimated from the photos.
- Phones always show the game in landscape, also when held upright and on iPhones. The map sits bottom left, the stick bottom right with the action buttons curving around it; emotes fold into one button.

### Changed
- Dolan Kediri has its own Supabase project. Accounts, coins, missions, shops and rooms no longer share anything with Tex Avenue, whose project is unchanged.
- Dolan Mart has its own building. This supersedes the 1.9.0 note that it replaced Texture Coffee: that building and the partner coffee spots are back.

### Fixed
- Toasts no longer cover each other.
- The partner card no longer opens on top of a coffee shop that is being entered; it appears after leaving.

## [1.9.0] - 2026-12-24

### Added
- Missions (`misi.js`). An endless ojek job with 20 passengers (some in a hurry, some who hate speeding) and 15 story missions given by characters around the city: tofu and pecel deliveries, a runaway cat, escaped chickens, lost sandals, a shy pocong, a jaranan dance, selfies, a late groom, balloons, a bakso run, a street race, a tuyul chase, a helicopter patrol and one secret mission. They pay coins, have a minimum time and a cooldown, and appear on the map and in the new Misi list.
- Dolan Mart (`mart.js`, `busana.js`). Coins buy 25 wearable items with a 3D preview. Trying on is free; buying needs an account. Bought items are visible to other players.
- Dolan Kediri accounts (`akun.js`, `net.js`, `supabase/dolan.sql`): own tables and functions (`dolan_*`), name and password, recovery code. Coins, purchases and cooldowns are decided on the server. A guest's coins (100 at most) move to the new account.
- More vehicles (`wahana.js`): sport bikes, vespas, cars, jeeps, racing cars, pickups, angkot, becak, two helicopters and a hidden horse carriage. Empty vehicles are always parked near the player, and traffic uses the same mix.
- Bandara Gudang Garam with a runway, terminal, tower, hangar and two helipads. Helicopters fly over the whole city and can be left only after landing on open ground. The airport's position in the game is made up.

### Changed
- The Texture Coffee building is now Dolan Mart.

### Removed
- Everything left from Tex Avenue: Tex Wallet, vouchers, milestones, cashier codes, posters, `admin.html`, `kasir.html`, `tools/build_char.py` and the Texture and OutOfTex assets.

### Fixed
- Traffic deadlock at junctions. The braking rule for the vehicle ahead now covers only vehicles going the same way, merging vehicles no longer wait for each other, and a vehicle stuck for 3 s pushes through. In simulations at 38 junctions (90-120 s each) the longest stop was 11.8 s and none was permanent. Vehicles that push through can still overlap for a moment.
- Low hospitals had no front fence and gate (RSUD Dr. Soetomo), and their canopy covered the name board.
- Name boards of other places, grass and bushes no longer appear inside the Mako Polres Kediri Kota yard.
- The "KOTA KEDIRI MAPAN" letters on the Jembatan Brawijaya gateways now have a dark outline and are readable.
- The old railings in the middle of Jembatan Brawijaya are gone; only the outer pair stays.

## [1.8.6] - 2026-12-24

### Fixed
- Interlock at junctions, again — motorbikes (and cars) could still overlap where two paths crossed. The lower-priority vehicle now yields **earlier and stops further back** (from ~4.8 m, before it enters the junction) instead of halting inside the conflict zone where the higher-priority vehicle would drive into it, and the crossing-angle window is wider (catches shallower crossings and vehicles coming from the side). Same-direction and oncoming traffic are untouched, so one-way lanes still flow. Verified at four busy intersections (spawn, Jl. Ronggowarsito, Jl. Dhoho, Jl. Diponegoro): **0 overlapping vehicle pairs** across 18 samples each, 92–100% still moving (no gridlock).
- Gapura sign direction. The "KOTA KEDIRI MAPAN" sign on the Jembatan Brawijaya gateways now spans across the deck and reads facing the oncoming traffic (it had been rotated to run lengthwise along the bridge).

## [1.8.5] - 2026-12-24

### Added
- Jembatan Brawijaya landmark. The iconic divided Brantas bridge on Jl. Brawijaya: a planted central **median** (raised green kerb, lamp posts, shrubs) between the two carriageways — the centre is no longer open road — green outer bike/pedestrian lanes, the golden **"KOTA KEDIRI MAPAN" gateways** at both ends, and **traffic lights at each junction**. NPC walkers on the deck are pushed off the median onto the outer lanes (verified: 161 deck samples all at ±7–8 m off-centre, none in the median).
- One-way streets. Real one-way directions are fetched from OpenStreetMap (`tools/build_oneway.py` → `assets/oneway.json`, 503 directed centrelines in the game frame) and matched to the road graph at load: an edge lying along a one-way centreline, within 5 m and aligned, is driven one way only (NPC cars and riders, not pedestrians) and loses its centre dash. 733 edges flag across the metro (Diponegoro, Brawijaya, and the rest of the streamed city); the hand-made core is matched where geometry agrees. Verified: 0 wrong-direction out of 266 observations on one-way edges, traffic still flowing (24/24 moving).

### Fixed
- Pedestrians no longer spill onto the carriageway on cluttered streets. When no clear pavement spot is found, the walker now steps to the first point simply off the asphalt (even if the pavement is crowded with stalls or props) before ever falling back inward. On-carriageway walkers in the core dropped from ~7–10% to 0% (spawn, Jl. Dhoho, Jl. Ronggowarsito).
- Pedestrians no longer walk down the middle of a bridge. Over water there is no pavement to step onto, so the earlier outward/inward sidewalk search fell back to the deck centre. A bridge now registers its deck (hash of `r.b` road segments with half-width) and walkers hug a lane just inside the railing on their side instead. Verified on Jembatan Lama Kediri: off-centre ratio 0.66–0.79 of the half-deck, none left near the middle.
- Dense one-way lanes no longer gridlock. The cross-traffic yield (1.8.4) was over-triggering on packed single-file traffic — it now fires only for genuinely crossing paths (heading not aligned) that are ahead, so same-lane followers and oncoming traffic are left to the normal rear-end braking.

## [1.8.4] - 2026-12-24

### Added
- Mako Polres Kediri Kota on Jl. Brawijaya — a hand-built landmark compound (the OSM data there was only plain kampung ruko): gate with a "MAKO POLRES KEDIRI KOTA" beam facing the road, parade ground with lane lines, HQ block ("POLRES KEDIRI KOTA", navy + white), two Merah Putih flagpoles, perimeter fence, guard post, and a floating name label. Generic footprints under the compound are cleared (core via `b.cut`, streamed via a new `cleared` rect list passed to `createKota`).

### Fixed
- Shop name board no longer flickers (z-fighting): the interior sign plate sits clear in front of its dark frame, and city name boards get polygon offset + more wall clearance (0.14 → 0.22 m) with mipmaps off to stop the moiré shimmer.
- Vehicles no longer interlock (clip through each other) at junctions. Cross-traffic braking now predicts each pair's position ~0.6 s ahead and the lower-priority vehicle yields; priority is a fixed total order per vehicle, so conflicts always resolve without a deadlock. Measured: 0 overlapping vehicle pairs at a busy junction (24 active), 22/24 still moving. The forward-corridor rear-end braking is kept.
- Pedestrians no longer walk in the middle of the carriageway. They now step OUTWARD off the asphalt (using the road mask) when their graph edge runs beside a wider road, instead of only ever stepping in toward the centre. Deep-on-road NPCs dropped from ~30% to ~3% (remaining cases are at intersections).

### Notes
- On top of `bdf1960` (vehicle braking, cat collision, NPC sidewalk, institutional fences).
- Cars verified to keep their left lane correctly (1.88 m off centre on a 7.5 m road; graph and rendered centrelines coincide). The "car on the centre line" look comes from bends (straight graph edge vs curved dash) or roads that are one-way in reality — the latter needs direction data (not in Overture; available from OSM).
- Institutional fences already respect the road mask (never drawn on the carriageway).

## [1.8.2] - 2026-12-23

### Added
- Street food stands as a tent at the kerb with its name on the banner. Recognised by name ("dpn ...", "emperan", "nasi goreng", "angkringan", "lesehan" ...) or by the category "food truck stand".

### Fixed
- A stall no longer takes the board of the building behind it ("Nasi goreng dpn penataran" hung on Hotel Penataran). Hotels, banks, offices, schools and hospitals carry their own name, on the building of the complex that faces their own street.
- Shop boards face the street of their address, not a side wall.
- The hotel canopy no longer covers the name board.

## [1.8.1] - 2026-12-23

### Fixed
- Street things now follow the buildings around them: laundry stands only right beside a home, never near a school, office, place of worship, hospital, mall, market, hotel, bank, station or factory. The same goes for banana plants and chickens. Public buildings get shrubs and flowers. No food carts in front of offices, hospitals, banks, hotels, malls and petrol stations; schools and mosques keep them.

## [1.8.0] - 2026-12-23

### Added
- Official data: every registered school of Kota Kediri (Kemendikdasmen) and city offices, health and worship places (Satu Peta Kota Kediri). 4,065 places instead of 2,922, duplicates merged; places that could not be checked are marked "belum dicek".
- Buildings by kind (`gedung.js`, `assets/kota/gedung.json`): school, campus, kindergarten, office, mosque, church, temple, hospital, mall, market, hotel, bank, minimarket, petrol station, factory, station, shop, warung. Position and footprint are real, the look is generic per kind.
- "Pasang toko" (`pasang.js`): an owner puts a board on the real building, by walking there or by GPS, and sends the request through WhatsApp. The number goes into `ADMIN_WA`.

### Fixed
- Street names were missing in the middle of long road segments.

## [1.7.0] - 2026-12-23

### Changed
- New look: warm, rounded 3D seen from above (camera 34 degrees, zoom with the wheel or a pinch), daylight with soft shadows, clay-tile roofs with eaves, windows and doors with shutters. Houses that stand in front of the player open up with a soft hole.
- People, scooters, cars and trees are now built in code (`bentuk.js`), original designs without asset packs. The player has a cream shirt, jeans and a red sling bag; the wardrobe still changes the shirt and accessories.
- Indo Perdana: open stall with awning, stocked shelves, glass counter, keeper and customers outside; doll's house view inside, with visitors who walk from table to table.
- Start page shows the live street, new opening (logo, morning flight, first shop, the player waves), new panels, buttons, mini map and map colours. The game starts next to Indo Perdana at 08:00.
- Traffic brakes for the player and only nudges them aside.

### Added
- Street life everywhere (`hidup.js`): door steps, awnings, pots, AC units, water tanks, poles with cables, food carts, laundry, banana and coconut trees, grass and flowers, pigeons, cats, chickens, wind, falling leaves, dust and steam.
- Day and night: lit windows, street lamps and shop light after dark.
- "Sapa" (Q): wave, and people nearby wave back.
- Picture quality steps down by itself on slow devices.
- New background music: an original, relaxed tune with ukulele, gambang, saron, suling, kendang and gong, generated by `tools/build_bgm.mjs` (no samples or licences).

### Removed
- Punching, health, fainting and the respawn screen.

## [1.6.0] - 2026-12-23

### Changed
- New name: Dolan Kediri. New logo and favicon (`tools/build_logo.py`), loading screen with real progress, title picture, opening card and Jl. Dhoho billboard. The Texture coin system (Tex Wallet, cashier and admin pages) keeps its name.
- "CARI" now finds places as well as products, nearest first, with a link to check each place in Google Maps.

### Added
- 2,922 real places (`tempat.js`, `assets/kota/tempat.json`, `tools/build_tempat.py`, corrections in `tools/tempat_koreksi.json`): name boards on the buildings, dots and names on the map, and a card when you stand in front. Sources: OpenStreetMap and Overture Maps (Meta, Foursquare, Microsoft). Google Maps content is not used, as its terms forbid copying it.

### Removed
- Invented shop signs in the city centre.

## [1.5.0] - 2026-12-23

### Added
- Shops (`toko.js`): a name board and door marker in the street, a walkable shop with products on the shelves, product list, cart per shop, and an order or question sent to the shop's admin through WhatsApp.
- "CARI BARANG": search products across every shop, then go inside or follow the arrow.
- Promos and missions per shop (visit, look at products, spend an amount), with a code that goes along with the order.
- The whole of Kota Kediri (`kota.js`, `assets/kota/`): streamed in 256 m tiles around the player, with the city boundary as the edge. The detailed city centre is unchanged. Data: OpenStreetMap and Overture Maps (Microsoft, Google), built by `tools/fetch_kota.py` and `tools/build_kota.py`.
- Example shop Indo Perdana Aksesoris (`assets/toko_demo.json`): products and prices are samples. Used only while the shop tables do not exist on the server.

### Removed
- The built-in Texture missions. The `game_mission_*` functions stay in the database because older clients still use them.

### Supabase (`supabase/toko.sql`, NOT yet run on the live project)
- `game_shops`, `game_shop_products`, `game_shop_promos`, `game_shop_hits` and the functions `game_shops_list`, `game_shop_detail`, `game_shop_search`, `game_shop_hit`.

## [1.4.4] - 2026-11-29

### Added
- Forgot password without email: "Lupa password?" on the login form opens a popup. Step 1 checks the email has an account ("Email ini belum terdaftar" if not). Step 2 asks for the phone number used at sign-up, a new password and the repeat; when the number matches, the password is changed and the player is logged in. Loading spinner, success and error states. After 5 wrong numbers in an hour the email is locked for that hour.
- "ganti password" on the account line: popup with old password, new password and repeat; the old password is checked first.
- Eye button on every password field to show or hide what was typed.
- All fields are required on the sign-up, login and password forms: empty fields get a red outline and "Semua kolom wajib diisi."
- The nickname may not contain "@" or be the part of the email before "@", since it is shown on the leaderboard and to other players (checked in the game and in `game_save_profile`).

### Supabase (`supabase/password_reset.sql`, already run on the live project)
- `game_email_registered(text)`, `game_reset_password(email, phone, password)` and the `game_reset_fails` table (wrong numbers, for the lock).
- `game_save_profile` now rejects bad nicknames (`NAMA_SALAH`, `NAMA_SEPERTI_EMAIL`).
- Trade-off: anyone who knows a player's email and phone number can set a new password. No reset email is sent, so no SMTP is needed.

## [1.4.3] - 2026-11-29

### Fixed
- Players stuck in a sign-up loop: when the first profile save was rejected (wrong or already-used phone number), the account already existed without a profile, and every retry called sign-up again and failed with "Email ini sudah terdaftar". A logged-in player without a profile now gets a "Lengkapi Data" form (name + phone only, no password), and the profile is saved without signing up again.
- The phone number is checked before the account is created, so a bad number no longer leaves an account without a profile. Numbers typed without the leading 0 (`812...`) are accepted.

### Changed
- "Nomor HP sudah dipakai" message now tells players to use another number or contact the OOT admin.

## [1.4.2] - 2026-11-28

### Changed
- Faster first load (about 3.5 MB less before the game is playable):
  - Background music (`assets/bgm.mp3`) re-encoded at 80 kbps (2.1 MB to 1.2 MB) and only downloaded when the music first plays after the game starts, not on the title screen.
  - Notice boards use 640 px copies of the posters (`assets/poster_*_s.jpg`, 38-73 KB each); the full-size poster loads only when it is opened or downloaded.
- New `_headers`: files in `/assets/` are cached by the browser for 1 hour (then revalidated in the background for up to 1 day), so repeat visits do not re-check every asset.

## [1.4.1] - 2026-11-25

### Added
- Automatic milestone winner notification to `hello.texturecoffee@gmail.com` (via FormSubmit / webhook in `main.js` and PostgreSQL trigger `trg_notify_milestone_winner` in `supabase/milestone_notify.sql`), sending the winner's name, phone number, email, earned Tex Coins, prize, and timestamp.
- Winner email display and notification status in `admin.html`.

### Fixed
- Legacy guest saves (`save.tex` in `localStorage`) from before the v1.1.0 coin rescale (e.g. 3,000 coins for T1) are automatically recomputed to the current coin scale on load, with a guard against stale unscaled `game_settings` values.

## [1.4.0] - 2026-11-25

### Added
- Gereja Filadelfia Pantekosta (`GPdI Filadelfia`) on Jl. Dr. Setiabudi: hand-drawn church facade facing east, rooftop name board, map/radar pin, and Mission T5 (`Kediri Heritage Walk`) stage 3 replacing Toko Roti Orion.
- Toko Kopi Rukun Warga and ST 18 along Jl. Stasiun with custom facades, 3D front props, roof boards, and map pins.
- Two-door city EVs parked at Texture Coffee, Stasiun Kediri, Aries Motor, and Setiabudi 6AM / Tropis corner (roadside, clear of NPC traffic lanes).
- 3D merch models on characters (shades, keychains, tumbler, ring, fragrance sparkles) and new Season 1/2 tee & jersey textures.
- Punching (`Q` / `PUKUL`): cartoon jab against NPCs (flinch, knockback, chase & hit back, fall after 3 hits) and other players via the room channel, with safe zones at Texture Coffee and the starting crossroads.

### Changed
- Multiplayer room capacity raised from 20 to 50 players per room (`texcity-N`), with automatic overflow to the next room from player 51 onward.
- Spinning Texture logo in the opening cutscene, updated title screen logo without script text, and two-sided "WELCOME TO TEX CITY" billboard with the red Texture emblem behind the headline.
- Mission T2 (`Poster Drop`) uses 3 Texture Coffee posters at Aries Motor, Hotel Grand Surya, and Texture Coffee; Mission T4 (`Order Delivery`) uses the real Texture Coffee menu (Caffe Latte, Cocoa Berry, Papa Katsu, Indomie ala Cak Su, Chips & Crave).
- Game starts at the north Jl. Dhoho crossroads; respawning after fainting places the player at Texture Coffee.
- Tropis Coffee faces east onto Jl. Dr. Setiabudi; portrait touch controls tidied.

### Fixed
- Footprint corners encroaching onto streets are pulled back to the kerb so buildings no longer block roads.
- Held movement keys and touch stick reset properly on faint, respawn, window blur, and tab hide.

## [1.3.0] - 2026-11-24

Client revision (REVISI GRAND TEX AVENUE).

### Changed
- Opening card shows the animated Texture logo with "TEXTURE COFFEE PRESENT" instead of OutOfTex.
- Texture Coffee: two table sets left and right of the door, small trees instead of the Garage Sale items, brown box removed. Front repainted after the client photo: 2-storey light sandstone with the red emblem.
- Welcome billboard: Texture logo on the left, "WELCOME TO TEX CITY" on the right, "Jelajahi kota, Temukan ceritamu sendiri" on the black bar.
- The game starts at the Jl. Dhoho crossroads with the client's 3 intro slides; the guide is now Teksan Mahendra.
- Map cut down to the client's play area: Jl. Dhoho crossroads (north), Sumur Bor crossroads (south), Stasiun Kediri (east), Warkop Sopo (west).
- Tropis Coffee moved onto the corner of Jl. Dr. Setiabudi x Jl. Kyai Maja; Setiabudi 6AM fronts Jl. Dr. Setiabudi.

### Added
- Named location pins on the map and radar (Aries Motor, Stasiun Kediri, Grand Surya, SKDP, Tropis, Setiabudi, Astonish, Warkop Sopo, Gie Kie Kong Soe, Setono Gedong).
- Name boards on the roofs of the named buildings.
- Gie Kie Kong Soe temple front.
- Brick gate with a MAKAM SETONO GEDONG sign across Jl. Makam Al Wasil.

## [1.2.0] - 2026-11-24

### Added
- OOT Wardrobe is now a full-screen OUTOFTEX shop inside Texture Coffee: catalogue cards with product shots and prices, plus a separate 3D preview of the player (tap an item to try it on, drag to rotate). The menu never covers the player; on a portrait phone the preview sits on top.
- Opening cutscene after PLAY, following the OOT "Garage Sale 11.11" video: OOT logo, sunset fly-in over Kediri, the player walking up to Texture Coffee, then the Grand Tex Avenue title card. SKIP goes straight to the dialogue.

### Changed
- The game now starts at Texture Coffee's front; respawn and the mission 1 marker moved there too.

## [1.1.0] - 2026-11-24

### Changed
- One Tex Coin scale everywhere: Rp15.000 = 10 coins for F&B and merch cashier codes, the same as the physical voucher.
- Mission rewards capped at 5 coins (T1 1 … T7 5, B1–B3 1–2).
- Milestones: Jersey OOT-SS25 at 450 coins, Kaos OOT-SS26 at 550 coins.
- OOT Wardrobe prices scaled to the new coin scale (11–37 coins).
- Cashier preview, admin panel and "nominal terlalu kecil" message use the Rp15.000 unit.
- Grand Surya now faces Jl. Dhoho with podium, tower, canopy and kerb sign.
- Aries Motor moved to its real footprint at Jl. Dhoho x Jl. Untung Suropati.

### Added
- `supabase/rescale_koin.sql`: new settings, cashier function on the new unit, and recompute of existing wallets from `game_coin_log`.
- 3D roofs and front props for Tropis and Stasiun Kediri.
- Aries Motor canopy with name boards, striped kerb and potted plant.
- Power poles and cables along the main roads, across the whole city.
- Big LED billboard on Jl. Dhoho; hand-drawn landmark facades.

### Fixed
- Blocked alleys, unreachable mission targets and NPCs clipping through walls.
- Billboard strut no longer stands on the road.
- Removed the broken single pole and cables at Aries.

## [1.0.0] - 2026-11-22

### Added
- Initial import of the game.
