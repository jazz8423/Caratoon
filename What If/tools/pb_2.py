from pb_common import *

# ============================================================ P11 (186.1-204.8) three hours, shivering, energy burn, roof creaks
B(627, U('shiver', sky='night'), 'medium', 'Three hours later: Dad curled in the pocket, shaking uncontrollably.')
B(640, U('shiver', sky='night', z=1.34, cx=700, cy=660), 'close', 'Muscles locked in hard shakes; cold gone deep into the bones.')
B(649, SC('warmth'), 'wide', 'Science: core temperature thermometer, hypothermia stages.')
B(654, SC('warmth', z=1.04, cx=990, cy=520), 'wide', 'Early hypothermia: the body burns stored fuel to hold its core temperature.')
B(667, U('shiver', sky='night', z=1.2, cx=900, cy=380, sag=0.28, shake=2), 'wide', 'Overhead the metal roof of the car creaks under the weight of snow.')
B(671, U('shiver', sky='night', z=1.28, cx=880, cy=430, sag=0.36, shake=3), 'medium', 'The roof bows a little more; snow dust sifts down.')

# ============================================================ P12 (205.3-220.7) the paper list, pancakes, bacon, train set, promise
B(684, U('pocket', sky='night', z=1.3, cx=720, cy=660), 'close', 'His hand finds the folded paper list in his jacket pocket.')
B(694, U('list', sky='night'), 'medium', 'He unfolds the list he wrote with Leo two days ago.')
B(702, H('dadleo', kind='day', clock='5:30'), 'medium', 'Memory: Dad and Leo at the table over the birthday list: pancakes, bacon, a train set.')
B(707, H('living', kind='day', expr='happy', clock='5:40'), 'wide', 'Memory: Leo on the living-room rug laying out his new train tracks before school.')
B(712, U('list', sky='night', z=1.4, cx=680, cy=680), 'close', 'Back in the dark, the list shakes in his fingers.')
B(718, H('dadleo', kind='day', clock='5:45', z=1.3, cx=860, cy=620), 'close', 'Leo at the kitchen table: Dad, promise you won\'t miss pancakes on my birthday.')
B(726, H('dadleo', kind='day', clock='5:45', z=1.45, cx=880, cy=590, expr='smile'), 'close', 'Leo nods, solemn: promise? Dad smiles back over the paper list.')

# ============================================================ P13 (221.2-232.0) Sarah with coffee, stove clock, voicemail
B(733, H('sarah', kind='dawn', clock='8:05'), 'medium', 'Sarah standing in the kitchen with her coffee, looking toward the window.')
B(743, H('sarah', kind='dawn', clock='8:05', z=2.15, cx=720, cy=290), 'insert', 'The stove and wall clock: past eight; the phone goes straight to voicemail.')
B(752, H('sarah', kind='dawn', clock='8:05', z=1.22), 'medium', 'Sarah\'s worried face, mug held tight.')
B(764, U('shiver', sky='night', z=1.2, cx=720, cy=660), 'close', 'In the dark pocket: I\'m trying, Sarah. Just hold on.')

# ============================================================ P14 (232.5-244.5) steady shake, snowplow and patrol truck overhead
B(778, U('shiver', sky='night', z=1.08, shake=3, sag=0.3), 'wide', 'A steady hum through the metal roof above his shoulder.')
B(792, R('plow'), 'wide', 'Up on the ridge road: a heavy state snowplow with yellow beacons, grinding through the snow.')
B(800, R('plow', z=1.16, cx=1220, cy=560), 'medium', 'Plow blade throwing spray; a patrol truck following behind.')
B(812, U('lookUp', sky='night', truck=1, z=1.02, sag=0.3, shake=3), 'wide', 'Cutaway: the plow and patrol truck pass directly over the snow above the pocket.')

# ============================================================ P15 (244.5-264.4) pull scarf, yell, bang tool, plow keeps going
B(823, U('pullScarf', sky='night', z=1.06, sag=0.3), 'medium', 'He hauls down his scarf and drags in a breath to yell.')
B(835, U('bang', sky='night', z=1.04, sag=0.3, shake=3), 'medium', 'He slams his metal tool against the car roof over and over.')
B(847, U('bang', sky='night', z=1.3, cx=700, cy=680, sag=0.3, shake=5), 'close', 'RIGHT HERE! STOP THE TRUCK! LOOK DOWN!')
B(851, U('bang', sky='night', z=1.42, cx=720, cy=620, sag=0.3, shake=6), 'close', 'Every hit rings through the roof; he screams in his head.')
B(864, R('plow'), 'wide', 'Up on the road the plow\'s yellow lights sweep across the snowbank.')
B(874, R('plow', z=1.26, cx=1250, cy=560), 'medium', 'Beacons flashing, blade spraying: the truck rolls on at twenty-five miles an hour.')
B(884, R('plow', z=1.14, cx=1240, cy=580), 'wide', 'Without slowing, without stopping, the plow passes over the buried car.')

# ============================================================ P16 (264.8-284.8) snow blocks sound: air pockets, waves absorbed
B(891, SC('snowpack'), 'wide', 'Science: cutaway of the snowpack, the tiny air pockets drawn as bubbles.')
B(900, SC('snowpack', z=1.04), 'wide', 'How can the driver miss that much noise? Deep fresh snow is full of air pockets.')
B(909, SC('snowpack', z=1.26, cx=520, cy=560), 'medium', 'Zoom: millions of tiny air pockets trapped between ice crystals.')
B(915, SC('snowpack', z=1.3, cx=520, cy=530), 'close', 'Air pocket inset: snow is one of the best natural sound blockers on earth.')
B(922, SC('soundwaves'), 'wide', 'The pocket up to the plow: sound waves rising from Dad, dying in the snow.')
B(934, SC('soundwaves', z=1.1, cx=960, cy=560), 'wide', 'Air spaces trap and soak up the noise before it reaches the road.')
B(943, SC('soundwaves', z=1.18, cx=900, cy=520), 'medium', 'The plow driver hears none of it; the road is twenty feet away.')

# ============================================================ P17 (285.5-294.9) screams cut to nothing, truck drives away, dark again
B(954, U('bang', sky='night', z=1.16, sag=0.3, shake=5), 'close', 'The screams are cut down to nothing before they ever reach the top.')
B(960, U('bang', sky='night', z=1.4, cx=720, cy=640, sag=0.3, shake=2), 'close', 'He didn\'t hear me.')
B(967, R('plowAway'), 'wide', 'Dawn: the plow truck drives away down the mountain, beacons shrinking.')
B(976, R('plowAway', z=1.14, cx=1300, cy=560), 'medium', 'Tail lights and yellow beacons fade along the ridge road.')
B(982, U('low', sky='night', z=1.04), 'wide', 'Cutaway: darkness settles back over the ditch, Dad slumped against the rock.')

# ============================================================ P18 (295.3-307.3) morning clears, weak sun, beam through the crack
B(988, R('sunrise'), 'wide', 'Morning: the clouds clear and weak winter sun lays gold across the mountain pass.')
B(997, R('sunrise', z=1.1), 'wide', 'Sunlight warms the top of the snow pile; the buried mound steams faintly.')
B(1007, U('still', sky='morning', beam=0.25), 'wide', 'Cutaway: fifteen feet down, a thin line of daylight appears at the top.')
B(1011, U('lookUp', sky='morning', beam=0.65), 'medium', 'A thin beam of daylight shines through a crack near the bent front hood.')
B(1019, U('lookUp', sky='morning', beam=1, z=1.16), 'medium', 'The beam lands on Dad\'s face; his eyes open.')

# ============================================================ P19 (307.8-321.6) icy drips, sun melts the top layer
B(1028, U('lookUp', sky='morning', beam=1, drips=0.2, z=1.28), 'close', 'An icy drop of water hits the back of his neck.')
B(1040, U('shiver', sky='morning', beam=0.85, drips=0.5), 'medium', 'More cold water drips onto his shoulder and chest.')
B(1050, U('shiver', sky='morning', beam=0.85, drips=0.75, z=1.08), 'wide', 'Cutaway: morning sun melting the top layer of snow.')
B(1057, U('shiver', sky='morning', beam=0.8, drips=1, z=1.2), 'medium', 'Meltwater runs down through the cracks in the ceiling.')
B(1066, U('shiver', sky='morning', beam=0.8, drips=1, z=1.38), 'close', 'Freezing water splashes onto his jacket and hoodie.')

# ============================================================ P20 (322.2-340.1) wet clothes, water carries heat ~25x faster, warmth drains
B(1075, U('shiver', sky='morning', beam=0.8, drips=0.6, wet=0.45, z=1.12), 'medium', 'Cotton hoodie and winter jacket soak dark with cold water.')
B(1085, SC('water25'), 'wide', 'Science: heat loss from skin, air versus water, the comparison bars.')
B(1093, SC('water25', z=1.03), 'wide', 'Same temperature, same skin: water pulls heat away about twenty-five times faster.')
B(1099, SC('water25', z=1.08, cx=1000, cy=560), 'medium', 'Zoom on the water body: heat streaming out of the soaked clothes.')
B(1109, SC('water25', z=1.1, cx=960, cy=620), 'medium', 'The water bar runs off the scale: 1x air, 25x water.')
B(1119, U('shiver', sky='morning', beam=0.8, wet=0.9, z=1.18), 'medium', 'Remaining body warmth starts draining away in moments.')
