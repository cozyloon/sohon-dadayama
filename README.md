# Hunters Valley (දඩයක්කරුවන්ගේ මිටියාවත)

(Its first name was Sohon Dadayama; the address still carries it.)

A first-person hunt for computer and phone browsers. Sri Lanka, 1896: the dead of Sohon Ela no longer lie still.

**Play it: https://sohon-dadayama.stormfist.workers.dev** (free, no download, as a guest or with Google)

A game by **Chathumal Sangeeth**: idea, design and development.

## Found a bug?

[Report it here](https://github.com/cozyloon/hunters-valley/issues/new?template=bug.yml), in English or Sinhala. In the game the same link is under **Help**, also while a hunt is paused. What is already known: [all reports](https://github.com/cozyloon/hunters-valley/issues). You need a free GitHub account, and everybody can read the reports.

## What is in the game

**The hunt**
- *Bounty Hunt* (45 minutes): find three traces, kill the demon, banish it and bring out one of two bounties. *Bounty Clash* (15 minutes): the demon is already dead, and there is one bounty.
- Solo, duo or trio, against other players: up to six hunters, or twelve in trios. Bots take empty places and are always marked as bots.
- Four demons from Sri Lankan folk belief, who take turns from hunt to hunt, and eight kinds of the dead. Mahasohona is the giant of the graveyards. Riri Yaka splits into copies, and only the real one leaves footprints. Mohini fades from sight and calls with false voices; only her weeping tells where she is, and fire hurts her most. Kalu Kumaraya sinks into the shadows and puts out lamps; light holds him still, and bleeding hurts him most.
- A valley one kilometre wide with 16 places, among them a tea factory (Kandewatta), a Dutch fort (Kotugoda), a gem mine (Menikdeniya) and a railway halt (Dumriyagama). The map shows their Sinhala village names, which are made up for the game, with English letters under them. Day, dusk and rain take turns: every new hunt has the next sky, so each comes equally often. In the rain lightning strikes trees and hills, lights up the valley, and the thunder comes as late as it is far away: a sharp crack when it strikes near, a slow roll from afar, both from real recordings (`js/storm.js`, `tools/thunder.py`).
- Demon Sight for the traces and, in red, for the bounty. Lightning strikes an enemy who carries one. With a bounty it also shows hunters who are near, and each fallen enemy you search gives a second back.
- Blue lightning around a bounty that is ready. A team leaves together: one clock at each way out.
- Bullets go through wood. Hard (full metal jacket) rounds and long rifles keep most of their strength; only hard rounds go through thin mud walls, and they lose more there. Stone and thick trunks stop everything.
- The dead that catch fire stop, scream, beat at the flames, sink to their knees and die; they come no nearer.
- The dead stand all over the valley in small groups, not only around the demon; more of them walk in a bounty clash.
- Wounded horses lie in the open. Come near without creeping and they scream. Only what is around them hears it: hunters up to about 48 m away, the dead up to 32 m. One shot from any gun ends it, as do a blade, thrown knife, fire or blast (`js/rules/steeds.js`, `js/steeds.js`).
- Traces are alive: flames, smoke and ash turn above them and are drawn in while you search (`js/traces.js`). A trace burns red while hunters of two teams are near it, and a searched one keeps a burnt hole.
- The boatman and the cart horse give the alarm only for other hunters, never for the dead.
- Jumping and climbing over things costs breath, and one hears it: a short effort in the voice, heavier when tired. Other hunters near by hear it too (`tools/leap.py`).
- Two beetles to fly. The key takes the beetle into the open hand, where it buzzes and beats its wings; the left button lets it fly. The spy beetle shows the valley from above, up to 150 metres away, while the hunter's own body stands still and unprotected. The fire beetle bursts beside an enemy, who burns until the fire is put out. Others hear and see them, and one bullet brings them down. At 150 metres the picture breaks up and it gets hardly any further; after ten seconds out there it drops. A beetle never comes back to the hand by itself: leave it, and it lies where it was until somebody walks there and takes it, and the finder can be an enemy. Water brings it down too. To burst the fire beetle, hold the button for a second; burst or shot, it is gone (`js/beetles.js`).
- A compass at the top shows where you look, with a door for the ways out. The nearest one shows its distance and waits at the edge when it is not in view. Demon Sight hides the doors, and the compass can be switched off.
- Rain that lamps, gunfire and lightning light up, that leans with the gusts, runs down walls and trees and makes rings in puddles that mirror the lamps (Medium and High), with a soft light round lamps in the rain (High).
- Settings on four pages with a sentence for each: brightness with a test picture, width of view, softer flashes, left-handed mouse, and every key can be changed. Help, hints and lessons then show the keys you chose.
- Show your team a place with the middle mouse button (the key can be changed in Settings) or the pin on a phone: a mark with its distance, a sound only the team hears, and a diamond on the map. Two quick presses, or looking at an enemy, make it a red warning (`js/pings.js`, `js/rules/pings.js`).
- Every gun has its own range. Small rounds lose strength from 20 m, medium from 30 m, long from 40 m, hard rounds 10 m later. A bullet flies straight for 65 m from a revolver and up to 160 m from a rifle, then it drops; it can still hit at 500 m. One whole bullet in a hunter's head kills at any distance.
- Throwing knives: hold to raise the arm and aim, let go to throw.
- Fire has to be put out by holding a button, and burnt health does not come back. Poison blurs the sight and stops healing for a few seconds. Bleeding has three strengths.
- A ping display at the top right. The server judges a shot by what the shooter saw, up to a ping of about 450 ms. A hunt is started in the part of the world where most of its players are, and on a steady line the others are shown with less delay.
- Crows, dogs and hens give away whoever is careless.
- Leaving by an exit takes a countdown, and an enemy nearby stops it.

**Hunters and weapons**
- Six hunters to hire, and three free ones who come by chance, with weapons by chance. Whoever dies is gone, with what they carried. The player then chooses or hires another one, and a new free hunter takes an empty place.
- Eleven guns, seven kinds of special rounds, a knife, axe and hammer, throwing knives, three traps, five things to throw and two beetles. Each is modelled in code (`js/smith.js`, `js/armory.js`): engraved and worn steel, checkered walnut, turned barrels and bound handles, without any downloaded model.
- Physics for everything that falls: the dead and fallen hunters drop with real weight, pile up, and are moved again by bullets and explosions. Splinters, shards, empty cases and dropped guns tumble. Tins, bottles, clay pots, buckets and coconuts lie about to be kicked, shot and broken. It is picture only and never changes the rules (`js/weight.js`, `js/loose.js`, `js/fall.js`).
- The dead come apart as they are hit: a head bursts or is cut off, an arm or a leg comes away, a rifle opens the chest. Whoever lost a leg crawls, whoever lost an arm strikes weaker. It can be switched off in Settings.
- The fallen can be searched, and teammates can raise each other.
- Fallen hunters burn: a railway fusee, a lamp, a fire bottle, the fire beetle or a burning round sets fire to them. The fire eats one bar of health after the other. A teammate can beat it out and raise them with what is left; after one to one and a half minutes nobody can. Whoever lies there sees a warning.
- Rupees are earned in hunts only. Nothing can be bought with real money.
- Levels: every hunt gives experience, also a lost one. The player's level opens better guns, rounds and traps step by step, and each hunter has a level of their own (`js/levels.js`, numbers in `data/shop.json`). Until level 5 a dead hunter and the guns are not lost.
- Four places to save a set of equipment, and buy all of it with one press.
- The dead break through the earth hand first and climb out, leaving a hole behind (`js/dead.js`, `js/graves.js`). A blade sticks for a moment, throws the body aside and comes back bloody.

**Playing together**
- Teams meet by a code or a link. Strangers who search for a duo or trio meet in one lobby, see each other, talk, and press Ready.
- Chat in the lobby: everybody reads it, players who are signed in write. Call for teammates with one press, and others join with one press. Rough words are covered, links and phone numbers refused; mute, report, or switch it off in the settings (`js/chat.js`, `server/chat.js`, `server/words.js`).
- Voice: speak to your team only, or to everybody within about 30 metres as well, enemies included (J, or the button beside the microphone). The speaker plays both, and a stranger is heard from where they stand. Hearing strangers can be turned off in Settings.
- A screen that says who killed you and how, and watching teammates after death.

**For everybody**
- Sinhala and English.
- Practice in three short lessons: moving, shooting and traces; the demon, the bounty and the way out; knives, lamps, traps, beetles, wounded horses and burning bodies. The first is offered after the first login.
- Keyboard and mouse, or touch buttons that can be moved and resized. Aim help on touch screens, and a choice to meet only the same kind of device.
- Full screen on browsers that allow it, with a button in the menu and in the pause screen.
- Picture quality that adapts to the device.

Still to come: traits and a leaderboard. See `docs/PENDING.md`.

## Technologies

| Part | Made with |
|---|---|
| 3D picture | [three.js](https://threejs.org) r186 on WebGL. Bodies, buildings, plants and textures are made by the game's own code |
| Physics | [Rapier](https://rapier.rs) 0.21 (WebAssembly), loaded after the title screen. Without it, simpler falls are used |
| Page | Plain HTML, CSS and JavaScript modules. No framework and no build step |
| Heavy work | Web Workers. What they made is kept in the browser for the next visit |
| Sound | Web Audio, with recorded and generated sounds |
| Online hunts | WebSockets. The server decides every hunt, and the page runs ahead of it so that moving feels immediate |
| Team voice | WebRTC, directly from player to player |
| Voice close by | Small pieces of sound through the game's own server, so that strangers never learn each other's address. Nothing is kept (`js/near.js`) |
| Server | JavaScript on Cloudflare Workers and Durable Objects, with SQLite for accounts |
| Tests | Node's own test runner |
| Tools | Python with NumPy, and FFmpeg, to cut the sounds and compose the music |

## Services

| Service | What for |
|---|---|
| [Cloudflare Workers](https://workers.cloudflare.com) and Durable Objects | The published game, accounts, lobbies and hunts |
| Cloudflare STUN | Helps the browsers of a team find each other for voice. The team voice itself does not go through the server |
| [Google Identity Services](https://developers.google.com/identity) | Optional sign-in |
| [GitHub](https://github.com/cozyloon/hunters-valley) and GitHub Pages | The code, and an old address that forwards to the game |
| ElevenLabs | Only prepared, for spoken story lines. The game does not use it |

## Free material and licences

Many thanks to everybody who shared these. The full list, with every recording and its author, is in [`vendor/CREDITS.md`](vendor/CREDITS.md) and in the game under [Credits](https://sohon-dadayama.stormfist.workers.dev/credits).

| What | From | Licence |
|---|---|---|
| three.js | three.js authors | [MIT](vendor/THREE-LICENSE.txt) |
| Rapier (physics) | Dimforge, its file split in two for this game | [Apache-2.0](vendor/RAPIER-LICENSE.txt) |
| The bodies, heads and skin of the six hunters and of the dead, the bodies of the two demons, and the steps of their walk and run | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), changed and dressed for this game | [MIT](vendor/ROCKETBOX-LICENSE.txt) |
| Walls, wood, roofs, bark, ground, grass, ferns, weeds and rocks of the valley, made from photographs and scans | [Poly Haven](https://polyhaven.com), changed for this game | CC0 1.0 |
| The boats | [Old Rowboat](https://sketchfab.com/3d-models/old-rowboat-9922d5678af84adeb1c9b479856446ca) by TooManyDemons, recoloured for this game | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| The horse | [Horse](https://sketchfab.com/3d-models/horse-6d0f9c1ce82f41048a282b6c47a50684) by MAXDESIGN-3D, harnessed and recoloured for this game | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Leaves of the trees and on the ground | [ambientCG](https://ambientcg.com), LeafSet022 and LeafSet023, changed for this game | CC0 1.0 |
| Letters: Abhaya Libre | Abhaya Libre project | [SIL Open Font License](vendor/ABHAYA-LIBRE-LICENSE.txt) |
| Instruments in the music | VSCO 2 Community Edition, Sam Gossner and Versilian Studios | CC0 1.0 |
| Guns, steps, voices of the dead, dogs, insects, rain, glass and other effects | OpenGameArt.org, several authors | CC0 1.0 |
| Crows, owls, koel, magpie-robin, coucal and one of the hen recordings | Wikimedia Commons, several authors | CC BY-SA 4.0 |
| Lapwing | Wikimedia Commons, Manojk | CC BY-SA 3.0 |
| Frogs | Wikimedia Commons, ElemePodcast | CC BY 4.0 |
| Hornets | Wikimedia Commons, Free Sounds Library User Spanac | CC BY 3.0 |
| The other hen recording | OpenGameArt.org, IMadeIt | CC BY 3.0 |
| Horse | Wikimedia Commons, Hü. | Public domain |

Sound files made from CC BY-SA recordings are under the same licence as those recordings. The other 3D models, the pictures, story and music were made for this game. No licence has been chosen for the game's own code and art yet.

## For developers

- `npm start` runs the game and its server with Cloudflare's Wrangler at http://127.0.0.1:8120/ (`npm run plain` does without it, but shows no online count), `npm test` checks the rules and the accounts.
- The pictures of the valley in `art/place` are made by `tools/place` from the photographs. If they do not load, the game paints its own patterns (`js/paint.js`).
- No build step. `docs/PLAN.md` holds the plan and its stages, `docs/PENDING.md` what is still to do. The numbers of every fight are in `data/hunt.json`. Prices, hunters, guns and which rounds fit them are in `data/shop.json`. The money is earned in hunts only. A guest's money is kept in the browser, everybody else's on the server.
- `tools/body/` turns a Rocketbox model into a hunter on our own bones (`art/people/`, `js/steps.js`). `js/real.js` says which hunters have such a body. `tools/body/dead.mjs` and `dead.py` make the dead in the same way for `js/rot.js`; when a file cannot be had, the older bodies of `js/bodies.js` appear. `tools/body/beast.mjs` swells or starves the same body for Mahasohona and Riri Yaka and sculpts their heads, and `tools/body/hound.mjs` sculpts the dog. `tools/body/spirits.mjs` dresses Mohini and Kalu Kumaraya, which `js/spirits.js` moves; `tools/spirits.py` makes their voices. `js/beast.js` shows them all, again with the older bodies behind them.
- `js/rules/` holds the rules without graphics or sound, and the match server runs the same files.
- `server/` is the game's own Cloudflare Worker: Google sign-in, records and money (`accounts.js`), teams and the search (`gate.js`), where a hunt should run (`near.js`), and the hunts themselves (`room.js`). Guests are kept only in their browser.
- Online: `js/net.js` holds the lines, `js/online.js` shows a hunt as the server tells it, `js/match.js` runs the screens from "Hunt found" to the end, `js/party.js` the lobby and team voice. When page and server no longer fit together, raise `VERSION` in `js/rules/wire.js`.

- Languages: the page is written in English and `js/tongue.js` puts in the Sinhala of `data/si.json`. A new text needs a line there; `sd.missing` in the console lists what has none.
- The blood bar of the loading screen is painted by `tools/bar.py` into `art/bar`.
- Loading: made shapes and sounds are kept in the browser (`js/made.js`). When `tests/made.test.mjs` fails, raise `MADE` as it says, or players keep the old shapes.
- Speed: `js/grass.js` lights the grass per blade, `js/place.js` draws everything that grows in a few calls, hidden figures cost nothing (`js/gfx.js`), the search of the dead for a way is shared out over the steps (`js/rules/space.js`), the fog is worked out in one pass over the finished picture (`js/haze.js`), and `js/quality.js` makes the picture coarser before it gets jerky, also when the quality was chosen by hand. On chips inside the processor high quality smooths its edges only once and draws the shadows every second picture. The large pictures of skin and cloth are only for high quality: on chips that share the computer's memory they take too much of it. Less sharpness draws into a corner of the canvas and stretches it, because a canvas of another size makes the browser stand still for half a second.
- `js/lessons.js` holds the three practice lessons and `js/coach.js` leads through them, `js/layout.js` moves the touch buttons. `_headers` and `ratelimits` in `wrangler.jsonc` protect the published game.

## Signing in with Google

1. https://console.cloud.google.com/projectcreate - make a project.
2. https://console.cloud.google.com/auth/branding - name and contact address.
3. https://console.cloud.google.com/auth/clients - a client of the kind *Web application*, with the game's addresses (and `http://localhost`, `http://localhost:8120`) under *Authorized JavaScript origins*. No redirect address.
4. https://console.cloud.google.com/auth/audience - *External*, then *Publish app*.

Put the client ID from Google Cloud Console into `GOOGLE` in `js/config.js`. It is public. While it is empty, everybody is a guest. `FAKE=1 node tests/serve.mjs 8121` stands in for Google, for tests.

## Spoken story lines

The lines are in `data/story.json`. `node tools/speak.mjs` lists the ones without a voice; with your own `ELEVENLABS_KEY`, `VOICE` and `MODEL` in the environment it makes them once as files. Never put the key in a file here.

## Useful addresses

`?q=low`, `?q=medium` or `?q=high` picks the quality, `?seed=4` repeats the same hunt, `?boss=mahasohona`, `riri`, `mohini` or `kalu` picks the demon. The key left of 1 shows performance numbers.

## Addresses

- The game: https://sohon-dadayama.stormfist.workers.dev
- https://cozyloon.github.io/hunters-valley/ (GitHub Pages, from `main`) only forwards to it: see the first script in `index.html`. The privacy page is readable at both.
