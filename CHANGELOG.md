# Changelog

Dolan Kediri (formerly Grand Tex Avenue – Kediri Stories). Versions follow `MAJOR.MINOR.PATCH`.
The version lives in `VERSION`, `GAME_VERSION` in `main.js` and the `main.js?v=` tag in `index.html`.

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
