"""Build the full cinematic episode data: studio/src/episodes/snow-cine/{timeline,shotdefs,episode}.json

The whole 638.23 s (19,147 frames @ 30 fps) is re-cut from the old 242-micro-shot timeline into ~100 longer
shots (target ~9-10 cuts/min). The VO clock is unchanged (words.json), so the real voiceover and the existing
local SFX/score stems are used as-is (0 ElevenLabs credits). Captions are word-timed from the script + words.json.

python tools/build_cine.py
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-cine'
OLD = ROOT / 'studio' / 'src' / 'episodes' / 'snow-buried'
FPS = 30
TOTAL = 19147

# ------------------------------------------------------------------------------------------------
# HUD helper
def H(title, *rows, danger=False):
    d = {'title': title, 'rows': [list(r) for r in rows]}
    if danger: d['danger'] = True
    return d

def C(at, hold, title, sub=None, size=120, y=420, x=None):
    d = {'at': at, 'hold': hold, 'title': title, 'size': size, 'y': y}
    if sub: d['sub'] = sub
    if x is not None: d['x'] = x
    return d

# ------------------------------------------------------------------------------------------------
# THE SHOT LIST.  (start frame, end frame, scene, params, note)  — frames are global 0..19147.
# Scene names: those of snow-pilot/scenes (pass cab road seat tag pocket diagram crystals layers
# brace mirror hold aim pole shovels voice hole pull) + the new snow-cine scenes.
SHOTS = [
 # ================= ACT 1 — THE DRIVE AND THE PROMISE (0-911) =================
 (0, 167, 'cab', dict(hud=H('ROUTE HOME', ('TIME', '2:00 AM'), ('CAB', '72 F'), ('OUTSIDE', '-14 F')),
                      card=C(18, 44, '2:00 AM', 'HEATER 72 F', 84, 150, 860)),
  'Cab: heater at 72 F, storm streaming past the windshield.'),
 (167, 292, 'pass', dict(hud=H('ROUTE HOME', ('TIME', '2:00 AM'), ('MILES TO GO', '18 MI'), ('ROAD', 'ICY')),
                          card=C(10, 58, 'MONTANA', 'MOUNTAIN PASS - 2:00 AM', 104, 400)),
  'Storm pass: the SUV pushes north through the snow; title card.'),
 (292, 368, 'seat', dict(hud=H('ROUTE HOME', ('TIME', '2:00 AM'), ('PASSENGER SEAT', 'GIFT'))),
  'Passenger seat: the wrapped box for Leo.'),
 (368, 459, 'tag', dict(hud=H('ROUTE HOME', ('TIME', '2:00 AM'), ('TAG', 'FOR LEO'))),
  'The gift tag: FOR LEO, 7 TODAY.'),
 (459, 579, 'kitchen', dict(mode='family', weather='none', flakes=0,
                             hud=H('HOME', ('TIME', '7:05 AM'), ('OCCASION', 'LEO TURNS 7'))),
  'Kitchen at dawn: birthday breakfast set out for eight o clock.'),
 (579, 778, 'kitchen', dict(mode='phone', weather='none', flakes=0,
                             hud=H('HOME', ('TIME', '6:15 AM'), ('CALL', 'SARAH'))),
  'Kitchen: Sarah on the phone with Dad - "Drive slow on that pass."'),
 (778, 911, 'living', dict(mode='tracks', weather='none', flakes=0,
                            hud=H('HOME', ('TIME', '7:40 AM'), ('RUG', 'TRAIN TRACKS'))),
  'Living room rug: Leo s train tracks laid out, waiting.'),

 # ================= ACT 2 — BLACK ICE AND THE CRASH (911-2055) =================
 (911, 1055, 'slide', dict(mode='loose', hud=H('ROUTE HOME', ('ROAD', 'CURVE'), ('STEERING', 'LOOSE'))),
  'Curve: the steering goes loose; the SUV slides wide, no tyre screech.'),
 (1055, 1380, 'ice', dict(weather='none', flakes=0, hud=H('ROUTE HOME', ('ROAD', 'BLACK ICE'), ('GRIP', '0.1 VS 0.7'))),
  'Black-ice diagram: fresh snow over ice, a film of water, tyre contact patch, grip meter.'),
 (1380, 1541, 'slide', dict(mode='turn', hud=H('ROUTE HOME', ('WHEEL', 'LEFT'), ('CAR', 'STRAIGHT'))),
  'Wheel turned left, car keeps sliding straight for the guardrail.'),
 (1541, 1616, 'close', dict(mode='panic', weather='night', flakes=0, hud=H('ROUTE HOME', ('PANIC', 'GRAB THE ROAD'))),
  'Close-up: panic as the guardrail fills the windscreen.'),
 (1616, 1688, 'slide', dict(mode='rail', hud=H('ROUTE HOME', ('GUARDRAIL', 'IMPACT'))),
  'The front bumper smashes through the metal guardrail.'),
 (1688, 1842, 'fall', dict(mode='fall', hud=H('ROUTE HOME', ('HEIGHT', '20 FT'), ('TYRES', 'AIRBORNE'))),
  'The SUV tips off the road edge, headlights sweeping the dark ditch.'),
 (1842, 2055, 'bury', dict(mode='slide', hud=H('ROUTE HOME', ('DITCH', 'NOSE-FIRST'), ('SNOW', 'SLIDING'))),
  'Nose-first into the ditch; tons of loose snow slide down the hill and bury the car.'),

 # ================= ACT 3 — BURIED: THE PHONE AND THE DOOR (2055-3728) =================
 (2055, 2270, 'bury', dict(mode='quiet', hud=H('BURIED', ('DEPTH', '15 FT'), ('ENGINE', 'COOLING')),
                            card=C(24, 108, 'BURIED', '15 FEET UNDER THE SNOW', 132, 410)),
  'Quiet: the snow mound settles, steam off the hood, flat tyre hissing. Hero card BURIED.'),
 (2270, 2464, 'crack', dict(hud=H('BURIED', ('DEPTH', '15 FT'), ('WINDOW', 'CRACKED'))),
  'Inside: seatbelt bruise; the driver s window is a web of cracked glass holding back a wall of snow.'),
 (2464, 2700, 'phone', dict(mode='lock', weather='night', flakes=0,
                             hud=H('PHONE', ('SIGNAL', '1 BAR'), ('BATTERY', '12%'))),
  'Phone lights up: one bar, 12 percent, lock-screen photo of Sarah and Leo.'),
 (2700, 2869, 'phone', dict(mode='dial', weather='night', flakes=0,
                             hud=H('PHONE', ('SIGNAL', '1 BAR'), ('BATTERY', '12%'), ('CALL', '911'))),
  'Swipe to call 911 - the dial pad, the thumb hovering over CALL.'),
 (2869, 3165, 'phone', dict(mode='drain', weather='night', flakes=0,
                             hud=H('PHONE', ('SIGNAL', '1 BAR'), ('BATTERY', '0%'), ('CALL', 'FAILED'))),
  'Cold drains the battery: 12 to 0 percent, frost, black screen.'),
 (3165, 3407, 'cave', dict(mode='push', hud=H('BURIED', ('DEPTH', '15 FT'), ('DOOR', 'SEALED'))),
  'Cab: warm air leaks out; he throws his shoulder into the driver s door - it does not move.'),
 (3407, 3592, 'bury', dict(mode='locked', hud=H('BURIED', ('DEPTH', '15 FT'), ('DOORS', 'ALL LOCKED'))),
  'Cross-section: packed snow presses on every door like dry concrete.'),
 (3592, 3728, 'close', dict(mode='determined', weather='night', flakes=0,
                             hud=H('BURIED', ('DEPTH', '15 FT'), ('DECISION', 'GET OUT'))),
  'Close-up: "If I stay in this seat, I freeze. I have to get out now."'),

 # ================= ACT 4 — OUT INTO THE GAP (3728-4656) =================
 (3728, 3852, 'gap', dict(mode='break', hud=H('BURIED', ('WINDOW', 'SMASHED'), ('TOOL', 'FLASHLIGHT'))),
  'He smashes out the rest of the cracked side window with the metal flashlight.'),
 (3852, 4059, 'gap', dict(mode='crawl', hud=H('BURIED', ('EXIT', 'SIDE WINDOW'), ('GAP', 'WAIST-DEEP'))),
  'Cross-section: he crawls out and drops into the tight waist-deep gap between car and rock wall.'),
 (4059, 4230, 'gap', dict(mode='fill', hud=H('GAP', ('SNOW', 'PACKING'), ('FEET', 'TRAPPED'))),
  'Loose snow pours into the gap and packs around his legs.'),
 (4230, 4323, 'gap', dict(mode='liftboot', hud=H('GAP', ('RIGHT FOOT', 'STUCK'))),
  'He tries to lift his right foot - it will not move.'),
 (4323, 4656, 'crystals', dict(weather='none', flakes=0, banner='PACKED SNOW = SOLID', l1='ICE CRYSTALS', l2='TRAPPED AIR',
                                hud=H('SNOW SCIENCE', ('PACKED', 'UNDER WEIGHT'), ('RESULT', 'HARD BLOCK'))),
  'Macro: weight and body heat fuse the crystals; powder becomes a cement-like block around his boots.'),

 # ================= ACT 5 — CHIPPING FREE, THE SECOND AVALANCHE, THREE HOURS (4656-6159) =================
 (4656, 4835, 'gap', dict(mode='cutter', hud=H('GAP', ('TOOL', 'SEATBELT CUTTER'), ('ICE', 'CRUST'))),
  'He pulls a folding seatbelt cutter from his pocket and bends forward in the tight gap.'),
 (4835, 5133, 'gap', dict(mode='chip', hud=H('GAP', ('CHIPPING', 'ICE CRUST'), ('BOOT', 'WORKING FREE'))),
  'He chips the ice crust around his ankles - chunks fly, boots finally pull free.'),
 (5133, 5379, 'gap', dict(mode='rest', hud=H('GAP', ('REST', 'SIDE STEP'), ('ABOVE', 'CREAKING'))),
  'He pulls his knees onto the side step to rest; a tremor runs up the rock wall; a loud crack above.'),
 (5379, 5583, 'avalanche', dict(hud=H('GAP', ('ABOVE', 'BREAKING LOOSE'), ('LEGS', 'BURIED'))),
  'A heavy wall of snow breaks loose from the hill, crashes over the car and buries his legs in darkness.'),
 (5583, 5882, 'cave', dict(mode='shiver', hud=H('BURIED', ('TIME BURIED', '3 HR'), ('BODY', 'SHIVERING')),
                            card=C(20, 92, '3 HOURS LATER', 'COLD IN THE BONES', 104, 400)),
  'Three hours later: in the dark he shivers uncontrollably.'),
 (5882, 5996, 'warmth', dict(mode='shiver', weather='none', flakes=0,
                              hud=H('HYPOTHERMIA', ('CORE TEMP', '97 F'), ('BURNING', 'STORED ENERGY'))),
  'Diagram: shivering muscles burn stored energy to hold core temperature up.'),
 (5996, 6159, 'cave', dict(mode='creak', hud=H('BURIED', ('TIME BURIED', '3 HR'), ('ROOF', 'CREAKING'))),
  'Above him the metal roof creaks under the weight of snow; he looks up.'),

 # ================= ACT 6 — THE LIST, SARAH, THE PLOW (6159-7944) =================
 (6159, 6290, 'cave', dict(mode='pocket', hud=H('BURIED', ('TIME BURIED', '3 HR'), ('POCKET', 'PAPER LIST'))),
  'He reaches into his jacket pocket and feels the folded paper list.'),
 (6290, 6488, 'list', dict(weather='none', flakes=0, hud=H('THE LIST', ('WRITTEN', 'WITH LEO'), ('ITEMS', '3'))),
  'Insert: the handwritten list - pancakes, bacon, open the train set before school.'),
 (6488, 6635, 'kitchen', dict(mode='dadleo', weather='none', flakes=0,
                               hud=H('MEMORY', ('PLACE', 'KITCHEN TABLE'), ('VOICE', 'LEO'))),
  'Memory: Leo at the kitchen table - "Dad, promise you won t miss pancakes on my birthday."'),
 (6635, 6855, 'kitchen', dict(mode='sarah', weather='none', flakes=0,
                               hud=H('HOME', ('TIME', '8:05 AM'), ('PHONE', 'VOICEMAIL'))),
  'Memory: Sarah with her coffee, checking the stove clock; his phone goes to voicemail.'),
 (6855, 6974, 'cave', dict(mode='trying', hud=H('BURIED', ('TIME BURIED', '3 HR'), ('PROMISE', 'GET HOME'))),
  '"I m trying, Sarah. Just hold on, I m trying to get home."'),
 (6974, 7092, 'cave', dict(mode='rumble', hud=H('BURIED', ('ABOVE', 'VIBRATION'), ('SOURCE', 'ENGINE?'))),
  'A steady shake hums through the metal roof above his shoulder; snow trickles.'),
 (7092, 7332, 'plow', dict(mode='over', hud=H('SURFACE', ('VEHICLE', 'STATE PLOW'), ('DISTANCE', '20 FT ABOVE'))),
  'Cross-section: plow and patrol truck drive up the highway right above him, less than twenty feet over his head.'),
 (7332, 7423, 'pound', dict(mode='shout', hud=H('BURIED', ('PLOW', 'OVERHEAD'), ('ACTION', 'YELL'))),
  'He pulls down his scarf and yells as loud as he can.'),
 (7423, 7706, 'pound', dict(mode='bang', hud=H('BURIED', ('PLOW', 'OVERHEAD'), ('ACTION', 'POUND ROOF'))),
  'He slams the metal tool against the car roof over and over: RIGHT HERE! STOP THE TRUCK! LOOK DOWN!'),
 (7706, 7944, 'plow', dict(mode='pass', hud=H('SURFACE', ('PLOW', '25 MPH'), ('STOPPING', 'NO'))),
  'Up on the road the plow s yellow lights sweep the snowbank; the truck keeps driving without stopping.'),

 # ================= ACT 7 — WHY HE WAS NOT HEARD (7944-8858) =================
 (7944, 8101, 'diagram', dict(mode='cutaway', weather='none', flakes=0,
                               hud=H('SOUND IN SNOW', ('CAR', '15 FT DEEP'), ('DID THEY HEAR?', 'NO')),
                               card=C(2, 40, 'WHY?', 'SOUND IN SNOW', 80, 138, 1290)),
  'Cutaway: the buried car, sound leaving the roof and dying in packed snow.'),
 (8101, 8355, 'crystals', dict(weather='none', flakes=0, banner='MILLIONS OF AIR POCKETS', l1='ICE CRYSTALS', l2='TRAPPED AIR',
                                hud=H('SOUND IN SNOW', ('FRESH SNOW', '90-95% AIR'), ('BLOCKER', 'TOP-TIER'))),
  'Macro: millions of tiny air pockets trapped between ice crystals make snow a natural sound blocker.'),
 (8355, 8562, 'diagram', dict(mode='meter', weather='none', flakes=0,
                               hud=H('SOUND IN SNOW', ('OPEN AIR', 'WAVE LEAVES'), ('PACKED SNOW', 'SOAKED UP'))),
  'Wave meter: in open air the wave leaves; in packed snow it is soaked up.'),
 (8562, 8752, 'layers', dict(weather='none', flakes=0, hud=H('SOUND IN SNOW', ('OPEN AIR', 'WAVE LEAVES'), ('PACKED SNOW', 'SOAKED UP'))),
  'Macro strata: the wave enters the snow and dies out in the air pockets.'),
 (8752, 8858, 'plow', dict(mode='away', hud=H('SURFACE', ('PLOW', 'DRIVING AWAY'), ('BURIED', 'ALONE'))),
  'The plow drives away down the mountain, tail lights fading; "He didn t hear me."'),

 # ================= ACT 8 — MORNING: BEAM, DRIPS, WATER, THE CLIMB, GIVE UP (8858-11659) =================
 (8858, 9045, 'morning', dict(hud=H('MORNING', ('TIME', '8:40 AM'), ('SKY', 'CLEARING')),
                               card=C(12, 62, 'MORNING', 'SUN ON THE SNOW PILE', 112, 390)),
  'Clouds clear above the mountain; weak winter sun warms the snow pile.'),
 (9045, 9232, 'cave', dict(mode='beam', hud=H('MORNING', ('TIME', '8:40 AM'), ('LIGHT', 'THROUGH THE CRACK'))),
  'Fifteen feet down, a thin beam of daylight finds a crack near the bent front hood.'),
 (9232, 9482, 'cave', dict(mode='drip', hud=H('MORNING', ('TIME', '8:45 AM'), ('DRIPS', 'ON HIS NECK'))),
  'Icy drops of meltwater hit his neck, shoulder, chest; he flinches and shivers.'),
 (9482, 9664, 'melt', dict(weather='none', flakes=0, hud=H('MELTWATER', ('SUN', 'WARMING TOP'), ('WATER', 'TRICKLING DOWN'))),
  'Cross-section: the sun melts the top layer and freezing water trickles down through cracks onto him.'),
 (9664, 9749, 'cave', dict(mode='wet', hud=H('MORNING', ('HOODIE', 'SOAKED'), ('JACKET', 'WET'))),
  'His cotton hoodie and winter jacket soak up the cold water.'),
 (9749, 10110, 'water25', dict(weather='none', flakes=0, hud=H('WATER DANGER', ('WATER', '25X HEAT LOSS'), ('VS AIR', '1X'))),
  'Diagram: water pulls heat from skin about 25 times faster than cold air.'),
 (10110, 10220, 'cave', dict(mode='drain', hud=H('WATER DANGER', ('BODY WARMTH', 'DRAINING'), ('CORE TEMP', '96 F'))),
  'His remaining body warmth drains away in moments.'),
 (10220, 10470, 'cave', dict(mode='climb', hud=H('MORNING', ('GOAL', 'THE CRACK'), ('CLIMB', 'FRONT FENDER'))),
  'Teeth chattering, he reaches toward the beam and climbs the tilted front fender.'),
 (10470, 10697, 'cave', dict(mode='sag', hud=H('MORNING', ('CEILING', 'GROANING'), ('POCKET', 'PINCHING'))),
  'Weight on the bent metal: the snow ceiling groans and drops.'),
 (10697, 10894, 'cave', dict(mode='pinch', hud=H('WARNING', ('SAG', '6 INCHES'), ('ROOF', 'CAVE-IN RISK'), danger=True)),
  'Tons of wet snow sag six inches; the air pocket pinches tighter - climbing higher will cave it in.'),
 (10894, 11099, 'cave', dict(mode='drop', hud=H('BURIED', ('OPTIONS', 'NONE'), ('ROOF', 'CAVE-IN RISK'))),
  'He drops back down against the cold fender, out of options.'),
 (11099, 11279, 'cave', dict(mode='slump', hud=H('BURIED', ('PLOW', 'MISSED HIM'), ('HOPE', 'FADING'))),
  'The snow above his head hangs ready to cave in; he stops fighting.'),
 (11279, 11508, 'close', dict(mode='giveup', weather='night', flakes=0,
                               hud=H('BURIED', ('VOICE', 'QUIET'), ('HOPE', 'GONE'))),
  'Close-up: "I can t do this anymore. Nobody knows where I am. It s over." Tears well.'),
 (11508, 11657, 'cave', dict(mode='still', hud=H('BURIED', ('FIGHT', 'STOPPED'), ('TIME', 'PASSING'))),
  'He accepts it: he stops fighting; the pocket dims and holds still.'),

 # ================= ACT 9 — SHIVERING STOPS, VESSELS, MEMORIES, SORRY (11659-13795) =================
 (11659, 11907, 'cave', dict(mode='slow', hud=H('BURIED', ('SHIVERING', 'SLOWING'), ('CORE TEMP', '94 F'))),
  'Time passes; the hard shivering in his arms and legs slows down, then goes completely still.'),
 (11907, 12045, 'close', dict(mode='calm', weather='night', flakes=0,
                               hud=H('BURIED', ('SHIVERING', 'STOPPED'), ('LOOKS LIKE', 'RELIEF'))),
  'Close-up: the face goes calm - to someone who does not know cold, stopping shivering looks like relief.'),
 (12045, 12437, 'warmth', dict(mode='stop', weather='none', flakes=0,
                                hud=H('HYPOTHERMIA', ('CORE TEMP', '89 F'), ('SHIVERING', 'STOPPED'), danger=True)),
  'Diagram: stopping shivering is a last warning sign; core temperature drops below 90 F; the brain has no energy to shiver.'),
 (12437, 12662, 'vessels', dict(mode='open', weather='none', flakes=0,
                                 hud=H('HYPOTHERMIA', ('OXYGEN', 'LOW'), ('SKIN VESSELS', 'OPENING'))),
  'Diagram: low oxygen misfires nerves; tiny skin vessels fail and open up.'),
 (12662, 12864, 'vessels', dict(mode='rush', weather='none', flakes=0,
                                 hud=H('HYPOTHERMIA', ('WARM BLOOD', 'TO SKIN'), ('BRAIN', 'TRICKED'), danger=True)),
  'Warm blood rushes from chest to hands and feet; the brain thinks the body is overheating.'),
 (12864, 13013, 'close', dict(mode='tears', weather='night', flakes=0,
                               hud=H('MEMORY', ('TEARS', 'COLD CHEEKS'), ('MEMORIES', 'ALL AT ONCE'))),
  'Close-up: tears run down his cold cheeks as every good memory hits at once.'),
 (13013, 13227, 'memory', dict(mode='bike', weather='none', flakes=0, hud=H('MEMORY', ('DAY', 'SUMMER'), ('BIKE', 'NO TRAINING WHEELS'))),
  'Memory: Dad teaching Leo to ride in the driveway - "Look Dad, I m doing it!"'),
 (13227, 13333, 'memory', dict(mode='thumb', weather='none', flakes=0, hud=H('MEMORY', ('PARKING LOT', 'HAND IN HAND'))),
  'Memory: Leo s small hand wrapped around Dad s thumb crossing a parking lot.'),
 (13333, 13408, 'memory', dict(mode='dinner', weather='none', flakes=0, hud=H('MEMORY', ('SUNDAY', 'DINNER'))),
  'Memory: Sarah laughing at dinner - "You two are joined at the hip."'),
 (13408, 13636, 'living', dict(mode='wait', weather='none', flakes=0, hud=H('HIS BIRTHDAY', ('TIME', '8:10 AM'), ('DRIVEWAY', 'EMPTY'))),
  'Imagined: Leo in pyjamas at the front window, staring down the empty driveway.'),
 (13636, 13795, 'close', dict(mode='sorry', weather='night', flakes=0,
                               hud=H('BURIED', ('PROMISE', 'BROKEN'), ('EYES', 'CLOSING'))),
  'Close-up: "I m sorry, Leo. I m so sorry I broke my promise." His eyes start to close.'),

 # ================= ACT 10 — THE DOG, THE RADIO, LEO AT THE WINDOW (13795-16032) =================
 (13795, 14132, 'cave', dict(mode='glove', hud=H('BURIED', ('STATE', 'EXHAUSTION'), ('FINGERS', 'PULLING GLOVE'))),
  'Heavy exhaustion; his stiff fingers are already pulling at his left glove.'),
 (14132, 14253, 'surface', dict(mode='dog', hud=H('RIDGE', ('TIME', '8:15 AM'), ('SOUND', 'TWO BARKS'))),
  'Two sharp barks from the top edge of the ditch above.'),
 (14253, 14490, 'surface', dict(mode='radio', hud=H('RIDGE', ('RADIO', 'ON'), ('SEARCH', 'GOING WEST'))),
  'Radio clicks on: "Nothing on this stretch! Let s check fifty yards west before we call it!"'),
 (14490, 14699, 'surface', dict(mode='search', hud=H('RIDGE', ('CALLED', '8:00 AM BY SARAH'), ('DOG', 'ON SCENT'))),
  'Sarah called state troopers at eight; the search-and-rescue dog has picked up his scent near the broken guardrail.'),
 (14699, 14916, 'close', dict(mode='wheeze', weather='night', flakes=0,
                               hud=H('BURIED', ('TRY', 'TO YELL'), ('VOICE', 'WHEEZE'))),
  'Close-up: he opens his mouth to yell - throat swollen and stiff; only a weak wheeze comes out.'),
 (14916, 15181, 'surface', dict(mode='turnaway', hud=H('RIDGE', ('HANDLER', 'PACK IT UP'), ('TEAM', 'HEADING WEST'))),
  '"Alright, pack it up, let s head west." Boots and barking start moving away.'),
 (15181, 15426, 'surface', dict(mode='leaving', hud=H('RIDGE', ('TIME LEFT', '30 SEC'), ('TEAM', 'DISAPPEARING'), danger=True)),
  'Less than thirty seconds before the team walks over the hill and disappears out of reach.'),
 (15426, 15589, 'body', dict(mode='offline', weather='none', flakes=0,
                              hud=H('BODY', ('MUSCLES', 'LOCKED'), ('ENERGY', '0%'), danger=True)),
  'Diagram: on paper the body is done - muscles locked, systems shutting down, zero energy left.'),
 (15589, 15870, 'living', dict(mode='wait', weather='none', flakes=0,
                                hud=H('HIS BIRTHDAY', ('TIME', '8:20 AM'), ('DRIVEWAY', 'EMPTY'))),
  'He pictures Leo by the front window in his pyjamas, staring down the empty driveway, waiting.'),
 (15870, 16032, 'close', dict(mode='snap', weather='night', flakes=0,
                               card=C(30, 60, 'GET UP', 'HE WILL NOT GROW UP WITHOUT HIS DAD', 96, 170),
                               hud=H('BURIED', ('VOICE', 'NO'), ('DECISION', 'GET UP'))),
  'Close-up: "No. Get up. He is not growing up without his dad." Eyes snap open; the card stamps GET UP.'),

 # ================= ACT 11 — ADRENALINE, FOCUS, THE MIRROR (16032-17654) =================
 (16032, 16259, 'body', dict(mode='adrenaline', weather='none', flakes=0,
                              hud=H('ADRENALINE', ('TRIGGER', 'LOVE + REFUSAL'), ('HEART', 'POUNDING'))),
  'Diagram: love and refusal hit his chest; the heart starts to pound.'),
 (16259, 16470, 'body', dict(mode='surge', weather='none', flakes=0,
                              hud=H('ADRENALINE', ('SURGE', 'EMERGENCY'), ('POWER', 'ARMS + LEGS'))),
  'A massive rush of adrenaline floods the body - will overrides every warning signal.'),
 (16470, 16650, 'cave', dict(mode='pushup', hud=H('ADRENALINE', ('ARMS', 'MOVING'), ('LEGS', 'MOVING'))),
  'A sudden burst of power into arms and legs that could barely move two seconds ago; he pushes upright.'),
 (16650, 16802, 'close', dict(mode='resolve', weather='night', flakes=0,
                               hud=H('ADRENALINE', ('HEART', 'POUNDING'), ('FOCUS', 'CLEAR'))),
  'Close-up: heart pounding, clear focus cuts through the fog in his head.'),
 (16802, 16918, 'cave', dict(mode='focus', hud=H('BURIED', ('AIR', 'SAVED'), ('EYES ON', 'THE BEAM'))),
  'He stops wasting air trying to yell and locks his eyes onto the thin beam of afternoon sun.'),
 (16918, 17116, 'cave', dict(mode='crawl', hud=H('BURIED', ('GOAL', 'THE BEAM'), ('MOVE', 'FORWARD'))),
  'He pulls himself forward past the hood with everything he has left.'),
 (17116, 17190, 'brace', dict(hud=H('PLAN', ('STEP 1', 'BRACE SHOULDER'), ('TARGET', 'SIDE MIRROR'))),
  'Bracing his shoulder against the bent metal frame.'),
 (17190, 17348, 'mirror', dict(hud=H('PLAN', ('STEP 2', 'GRAB + SNAP'), ('MIRROR', 'TWISTED BRACKET'))),
  'He grabs the twisted side mirror and snaps it off its plastic bracket.'),
 (17348, 17523, 'hold', dict(hud=H('PLAN', ('STEP 3', 'TILT INTO BEAM'), ('HANDS', 'BOTH BRUISED'))),
  'Holding the glass with both stiff bruised hands, he tilts it into the sunlight.'),
 (17523, 17654, 'aim', dict(hud=H('PLAN', ('STEP 4', 'AIM UP THE GAP'), ('TARGET', 'PINES ON TOP')),
                             card=C(34, 36, 'SIGNAL', 'THROUGH THE GAP', 84, 168)),
  'The reflection climbs the narrow gap toward the pine trees along the top edge. Card SIGNAL.'),

 # ================= ACT 12 — THE FLASH: THE SEARCH TEAM TURNS (17654-18483) =================
 (17654, 17988, 'flash', dict(mode='triple', hud=H('RIDGE', ('TIME', '3:10 PM'), ('LIGHT', '1 - 2 - 3 FLASHES'))),
  'A sharp flash of light hits the dark tree trunks - once, twice, three times, a pattern that is not natural.'),
 (17988, 18144, 'flash', dict(mode='shout', hud=H('RIDGE', ('HANDLER', 'LOOK DOWN'), ('BELOW', 'GUARDRAIL'))),
  '"Hold on! Look down by the guardrail - something s flashing through the snow!"'),
 (18144, 18251, 'flash', dict(mode='turn', hud=H('RIDGE', ('SPOTTED', 'BROKEN GUARDRAIL'), ('DISTANCE', '50 YARDS'))),
  'He turns, spots the broken metal guardrail fifty yards back, still flashing.'),
 (18251, 18483, 'flash', dict(mode='radio', hud=H('RIDGE', ('RADIO', 'DISPATCH'), ('DOG', 'PULLING TO DROP-OFF')),
                               card=C(40, 70, 'SHOVEL TEAM', 'SEND THEM NOW', 88, 800)),
  '"Dispatch, we have a mirror flash in the ditch! Send the shovel team right now!" The dog pulls toward the drop-off.'),

 # ================= ACT 13 — THE RESCUE (18483-19147) =================
 (18483, 18675, 'pole', dict(hud=H('RESCUE', ('DISTANCE', '15 FT'), ('POLE', 'THROUGH THE ROOF'))),
  'Seconds later a long metal search pole punches through the snow ceiling three inches from his face.'),
 (18675, 18849, 'shovels', dict(hud=H('RESCUE', ('TEAM', 'ABOVE HIM'), ('SHOVELS', 'DIGGING FAST'))),
  'Cutaway: three rescuers dig fast into the packed snow overhead; Dad looks up from the shaft.'),
 (18849, 18945, 'voice', dict(hud=H('RESCUE', ('VOICE', 'THROUGH THE ICE'), ('TEAM', 'COMING DOWN')),
                               card=C(6, 38, 'WE SEE YOU', 'HANG ON, BUDDY', 84, 168)),
  '"Hang on, buddy, we see you! We re coming down!" - the voice rings through the ice. Card WE SEE YOU.'),
 (18945, 19060, 'hole', dict(hud=H('RESCUE', ('HOLE', 'OPEN TO SKY'), ('HANDS', 'REACHING DOWN'))),
  'A hole breaks open to the blue sky and two gloved hands reach down into the pocket.'),
 (19060, 19147, 'pull', dict(hud=H('RESCUE', ('GRIP', 'LOCKED'), ('OUT', 'PULLED FREE')),
                              card=C(16, 44, 'PULLED FREE', 'HE IS COMING HOME', 88, 650)),
  'Gloved hands clamp his wrists and haul him up out of the snow into the light. Card PULLED FREE.'),
]

# ------------------------------------------------------------------------------------------------
# word-timed captions from the script + words.json
def build_captions():
    ep = json.loads((OLD / 'episode.json').read_text(encoding='utf-8'))
    words = json.loads((OLD / 'words.json').read_text(encoding='utf-8'))
    norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
    W = [norm(w['w']) for w in words]
    # align every script display token to one or more spoken word tokens
    disp, widx = [], []
    p = 0
    apos = {'\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2014': ' - ', '\u2013': ' - '}
    for b in ep['script']:
        text = b['text']
        for k, v in apos.items():
            text = text.replace(k, v)
        # split off punctuation to treat as separate display tokens
        raw = re.findall(r"[A-Za-z0-9']+|[^\sA-Za-z0-9']+", text)
        # merge closing punctuation into the preceding word and leading quotes into the next word
        toks = []
        for t in raw:
            if re.fullmatch(r"[A-Za-z0-9']+", t):
                toks.append([t, []])
            elif t in ('"', "'") or (t in ('-',) and toks and False):
                toks.append([t, []])
            else:
                if toks and toks[-1][0] not in ('"', "'"):
                    toks[-1][0] += t
                else:
                    toks.append([t, []])
        for t, _ in toks:
            parts = [norm(x) for x in re.findall(r"[A-Za-z0-9]+", t)]
            parts = [x for x in parts if x]
            if not parts:
                # pure punctuation: glue to previous display token
                if disp:
                    disp[-1] += t
                continue
            # consume spoken words
            got = W[p:p + len(parts)]
            if got != parts:
                # try to re-sync: search forward a little for the first part
                found = None
                for j in range(max(0, p - 4), min(len(W), p + 30)):
                    if W[j:j + len(parts)] == parts:
                        found = j
                        break
                if found is not None:
                    p = found
                else:
                    # fall back: consume len(parts) words regardless
                    pass
            disp.append(t)
            widx.append(list(range(p, min(len(W), p + len(parts)))))
            p += len(parts)
    # group display tokens into caption phrases
    phrases = []  # (start_s, end_s, text)
    cur, cur_start, cur_end, cur_prev_e = [], None, None, None
    def flush():
        nonlocal cur, cur_start, cur_end, cur_prev_e
        if not cur:
            return
        txt = ' '.join(cur).replace(' "', ' "').strip()
        txt = re.sub(r'\s+', ' ', txt)
        txt = txt.strip(' ,;')
        phrases.append((cur_start, cur_end, txt.upper()))
        cur, cur_start, cur_end, cur_prev_e = [], None, None, None
    for t, idxs in zip(disp, widx):
        if not idxs:
            continue
        ws = words[idxs[0]]['s']
        we = words[idxs[-1]]['e']
        if cur:
            gap = ws - cur_prev_e
            if gap > 0.42:
                flush()
        if not cur:
            cur_start = ws
        cur.append(t)
        cur_end = we
        cur_prev_e = we
        body = ' '.join(cur)
        ends_sentence = bool(re.search(r'[.!?]"?$', t)) or t in ('.', '!', '?')
        ends_clause = t.endswith(',') or t.endswith(';') or t.endswith(':')
        if ends_sentence or (len(body) >= 30 and ends_clause) or len(body) >= 44:
            flush()
    flush()
    # phrases -> per-shot clipped caps
    shots_caps = []
    for (f0, f1, scene, p, note) in SHOTS:
        caps = []
        for i, (s, e, txt) in enumerate(phrases):
            nxt = phrases[i + 1][0] if i + 1 < len(phrases) else e + 0.35
            a = int(round(s * FPS))
            b = int(round(max(e + 0.28, min(nxt - 0.02, e + 0.9)) * FPS))
            if b <= a:
                b = a + 6
            if b <= f0 or a >= f1:
                continue
            caps.append([max(0, a - f0), min(f1 - f0, b - f0), txt])
        # make contiguous within the shot (no blank flicker between adjacent phrases)
        for i in range(len(caps) - 1):
            caps[i][1] = max(caps[i][1], caps[i + 1][0])
        for c in caps:
            if c[1] > c[0]:
                c[1] = max(c[1], min(f1 - f0, c[0] + 8))
        shots_caps.append(caps)
    return shots_caps, phrases

def main():
    EP.mkdir(parents=True, exist_ok=True)
    caps, phrases = build_captions()
    segments, shots, fx, defs = [], [], [], {}
    assert SHOTS[0][0] == 0 and SHOTS[-1][1] == TOTAL, (SHOTS[0][0], SHOTS[-1][1])
    for i, (f0, f1, scene, p, note) in enumerate(SHOTS):
        sid = f'S{i + 1}'
        if i > 0:
            # tiny (1-3 frame) gaps between old beat boundaries are snapped to a hard cut
            f0 = SHOTS[i - 1][1]
        assert f1 > f0, f'{sid}: {f0}..{f1}'
        p = dict(p)
        p['caps'] = caps[i]
        dur = f1 - f0
        key = int(dur * 0.55)
        segments.append({'shot': sid, 'a': f0, 'b': f1, 't0': 0, 't1': dur, 'line': ' '.join(c[2] for c in caps[i]).lower()[:90]})
        shots.append({'id': sid, 'size': 'wide', 'key': key, 'len': dur, 'first': f0,
                      'line': ' '.join(c[2] for c in caps[i]).lower()[:90], 'note': note})
        defs[sid] = {'scene': scene, 'p': p, 'vo': 0}
    # fx: light card flashes + physical shakes (global frames)
    def flash(f, o=0.5, color='#FFF0C8'):
        fx.append({'kind': 'flash', 'color': color, 'o': o, 'f': int(f)})
    def shake(f, amp=10, ln=10):
        fx.append({'kind': 'shake', 'amp': amp, 'len': ln, 'f': int(f)})
    flash(167 + 10); flash(2055 + 24, 0.6); flash(8858 + 12, 0.6); flash(15589 + 10, 0.45); flash(18849 + 6, 0.55)
    shake(1616 + 36, 12, 10)      # guardrail smash
    shake(1842 + 24, 14, 12)      # nose-first slam
    shake(5379 + 40, 14, 18)      # avalanche hits the car
    shake(7332 + 50, 5, 8)        # shout
    # every hammer blow in pound-bang (hits are defined in the scene: 22 + k*40)
    for k in range(6):
        shake(7423 + 22 + k * 40, 7, 6)
    shake(10470 + 48, 10, 14)     # ceiling drops
    shake(18483 + 16, 10, 8)      # pole through the roof
    fx.sort(key=lambda e: e['f'])
    timeline = {
        'slug': 'snow-cine', 'title': 'SNOW CINE', 'fps': FPS, 'total': TOTAL,
        'segments': segments, 'shots': shots, 'fx': fx,
        'audio': {'voice': 'snow-buried/voice.wav', 'sfx': 'snow-buried/sfx.wav', 'music': 'snow-buried/music.wav',
                  'voiceVol': 0.8, 'sfxVol': 0.6731, 'musicVol': 0.1578},
    }
    (EP / 'timeline.json').write_text(json.dumps(timeline, indent=1), encoding='utf-8')
    (EP / 'shotdefs.json').write_text(json.dumps({'shots': defs}, indent=1), encoding='utf-8')
    old_ep = json.loads((OLD / 'episode.json').read_text(encoding='utf-8'))
    episode = {'id': 'SnowCine', 'slug': 'snow-cine', 'topic': old_ep['topic'], 'title': old_ep['title'],
               'fps': FPS, 'lead': 0, 'tail': 0, 'end': TOTAL, 'script': old_ep['script'],
               'science': old_ep['science'], 'cast': old_ep['cast'], 'shots': shots, 'edit': [], 'fx': fx, 'sound': old_ep['sound']}
    (EP / 'episode.json').write_text(json.dumps(episode, indent=1), encoding='utf-8')
    lens = [(s['b'] - s['a']) / FPS for s in segments]
    lens_sorted = sorted(lens)
    print(f'snow-cine: {TOTAL} frames = {TOTAL / FPS:.2f} s, {len(SHOTS)} shots, {len(phrases)} caption phrases')
    print(f'cuts/min {len(SHOTS) / (TOTAL / FPS) * 60:.1f}  median {lens_sorted[len(lens_sorted) // 2]:.2f}s  min {min(lens):.2f}s  max {max(lens):.2f}s  p10 {lens_sorted[len(lens_sorted)//10]:.2f}  p90 {lens_sorted[int(len(lens_sorted)*0.9)]:.2f}')
    long = [(s['shot'], s['a'], round((s['b'] - s['a']) / FPS, 1)) for s in segments if (s['b'] - s['a']) / FPS > 10.5]
    print('shots over 10.5 s:', long)
    from collections import Counter
    print('scenes:', dict(Counter(s[2] for s in SHOTS)))

if __name__ == '__main__':
    main()
