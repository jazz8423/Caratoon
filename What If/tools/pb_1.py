from pb_common import *

# ============================================================ P0 (0-14.8) storm, heater, drive, title, gift
B(0,  R('storm'), 'wide', 'Night mountain pass in a heavy snowstorm; the SUV pushes through falling snow.')
B(8,  C('heater', outside='road', clock='2:00', temp='72°'), 'medium', 'Cab: heater set to 72 degrees, storm streaming past the windshield.')
B(15, R('drive'), 'wide', 'The SUV drives north through the pass, headlights cutting the snow.')
B(17, R('drive', title=1, z=1.02), 'wide', 'Title, stage 1: WHAT IF YOU WERE.')
B(23, R('driveTitle', title=2, z=1.06), 'wide', 'Title, stage 2: BURIED IN SNOW WITH NO WAY OUT?')
B(32, C('gift', outside='road', clock='2:00'), 'medium', 'Passenger seat: a wrapped box with a bow, snow sliding past the window.')
B(40, C('gift', outside='road', clock='2:00', z=2.55, cx=1500, cy=760), 'close', 'Close on the wrapped toy-train set riding beside the driver.')

# ============================================================ P1 (15.4-30.2) breakfast, promise, the call, Leo waiting
B(51, H('family', kind='dawn', clock='7:05'), 'wide', 'Warm kitchen: Dad at the griddle, Leo at the table, Sarah with her coffee.')
B(59, H('family', kind='dawn', clock='7:45', z=2.3, cx=720, cy=250), 'insert', 'Insert the wall clock: 7:45, forty-five minutes to breakfast.')
B(66, H('sarahPhone', kind='dawn', clock='6:15', line='DRIVE SLOW ON THAT PASS', z=1.04), 'medium', 'Sarah on the kitchen phone an hour ago, telling him to drive slow on that pass.')
B(82, H('sarahPhone', kind='dawn', clock='6:15', z=1.35, cx=700, cy=560), 'close', 'Sarah, phone to her ear: Leo already has his train tracks out on the living-room rug.')
B(93, H('living', kind='dawn'), 'wide', 'Living room: Leo on the window seat watching the driveway for headlights.')
B(98, H('living', kind='dawn', z=1.5, cx=770, cy=700), 'medium', 'Leo in profile at the big window, snow falling past the empty driveway.')

# ============================================================ P2 (30.4-45.5) the curve, loose wheel, black ice science
B(109, R('curve'), 'wide', 'Halfway through a mountain curve at speed, snow drifting across the bend.')
B(117, C('wheel', outside='road', clock='2:08'), 'insert', 'Both hands on the wheel: the steering goes light and loose, no feel at all.')
B(123, R('slide'), 'wide', 'No screech, no shake: the SUV slides wide toward the guardrail.')
B(131, SC('blackice'), 'wide', 'Science: cross-section of fresh snow, black ice and a thin water film on the asphalt.')
B(144, SC('blackice', z=1.34, cx=1280, cy=410), 'insert', 'Magnified tyre on the water film: tread grooves with nothing to grip.')
B(151, SC('blackice', z=1.08), 'wide', 'The whole road in one card: ice, water film, NO GRIP.')

# ============================================================ P3 (46.1-68.1) turn, guardrail, fall, slam, burial
B(158, R('curve'), 'wide', 'You turn left; the car keeps sliding straight toward the rail.')
B(170, R('slide'), 'medium', 'Sliding straight at the guardrail, brake lights red, panic rising.')
B(176, C('panic', outside='road', clock='2:09'), 'close', 'Panic at the wheel, snow filling the windshield.')
B(187, R('guardrail'), 'wide', 'The front bumper smashes through the metal guardrail, sparks flying.')
B(193, R('fall'), 'wide', 'Two seconds of falling: the SUV tumbles off the road edge over the dark drop.')
B(206, R('edge'), 'close', 'The last tyres leave the road lip, nose already over the dark.')
B(211, R('ditch', z=1.05), 'wide', 'Nose-first into the steep ditch below, snow bursting up around the hood.')
B(220, R('buried'), 'wide', 'Tons of loose snow slide down the hill and swallow the whole car.')

# ============================================================ P4 (68.5-89.5) silence, chest, cracked window, phone
B(233, R('buried', z=1.28, cx=960, cy=560), 'wide', 'Quiet after the slide: only a rounded mound of snow above the ditch.')
B(241, C('dark', outside='dark', cold=1, clock='2:14'), 'medium', 'Black cab: engine ticking as it cools, flat tyre hissing somewhere below.')
B(246, R('ditch', z=1.42, cx=960, cy=640), 'medium', 'The ditch exterior: snow packed tight against the car, the front tyre flat.')
B(254, C('chest', outside='snowwall', cold=0.9, clock='2:15'), 'close', 'Seatbelt across the chest; a hand pressed to the bruise.')
B(263, S(hitAt=9999, z=1.0), 'medium', 'Driver window spider-webbed with cracks, a wall of packed snow behind it.')
B(271, S(hitAt=9999, z=1.42, cx=1180, cy=440), 'close', 'The web of glass holding back the snow wall, frost creeping inward.')
B(277, C('phoneReach', outside='snowwall', cold=0.9, clock='2:15'), 'medium', 'Reaching down into the footwell for the dropped phone.')
B(285, PH('lock'), 'insert', 'Lock screen: one bar of signal, 12 percent battery, photo of Sarah and Leo.')
B(293, PH('lock', zoom=1.5, cx=960, cy=700), 'insert', 'Zoom on the battery: 12 percent, red.')
B(301, PH('lock', zoom=2.2, cx=960, cy=560), 'close', 'The lock-screen photo: Sarah and Leo smiling together.')

# ============================================================ P5 (90.1-105.0) swipe 911, battery drains, black
B(305, PH('dial', zoom=1.25), 'insert', 'Phone unlocked, dialling 911: COME ON, PLEASE WORK.')
B(318, PH('dial', zoom=1.55), 'close', 'Thumb hovers over the green call button.')
B(324, PH('dial', zoom=1.85, cx=900), 'close', '911 typed in, thumb pressing down.')
B(327, PH('drain', zoom=1.3), 'insert', 'Cold air hits; the battery icon starts to fall from 12.')
B(338, PH('drain', zoom=1.65, cx=960, cy=700), 'close', 'Battery drops 8... 4... 1... frost racing across the glass.')
B(347, PH('black'), 'insert', 'Screen goes black; the call never leaves.')

# ============================================================ P6 (105.6-123.8) warm air leaks, push the door, packed snow like concrete
B(352, C('dark', outside='snowwall', cold=0.8, clock='2:16'), 'medium', 'Warm air steaming out through the cracked glass into the cold.')
B(365, C('push', outside='snowwall', cold=0.8, clock='2:16'), 'medium', 'Shoulder into the driver door, shoving with everything.')
B(375, C('push', outside='snowwall', cold=0.8, clock='2:17', z=1.7, cx=470, cy=560), 'close', 'The door budges not a hair; packed snow presses back from outside.')
B(382, S(hitAt=9999, z=1.18), 'medium', 'Outside the door: heavy packed snow banked high against the glass like poured concrete.')
B(393, C('push', outside='snowwall', cold=0.85, clock='2:18', z=1.9, cx=500, cy=580), 'close', 'Another shove at the door, still locked shut.')
B(400, C('resolve', outside='snowwall', cold=0.85, clock='2:18', z=2.1), 'close', 'If I stay in this seat, I freeze. I have to get out now.')
B(408, C('resolve', outside='snowwall', cold=0.85, clock='2:18', z=2.35, cx=560, cy=470), 'close', 'Eyes harden: get out now.')

# ============================================================ P7 (124.3-137.2) flashlight smash, crawl out, drop into gap
B(417, S(hitAt=44, z=1.05), 'medium', 'Metal flashlight swings in and smashes the cracked side window.')
B(431, S(hitAt=-100, z=1.3, cx=1140, cy=470), 'medium', 'Glass gone; snow and night air pour through the hole in the window.')
B(432, U('crawlOut', sky='night'), 'medium', 'Crawling sideways out through the window into the narrow gap beside the car.')
B(441, U('gapDrop', sky='night'), 'medium', 'Instead of ground, a drop: into the waist-deep gap between car and rock wall.')
B(448, U('standGap', sky='night', z=1.04), 'wide', 'Cutaway: the SUV nose-down in the ditch, Dad squeezed upright in the gap beside it.')
B(457, U('standGap', sky='night', z=1.36, cx=900, cy=560), 'medium', 'Pressed between the cold car door and the steep rock wall.')

# ============================================================ P8 (137.5-154.7) snow packs legs, lift fails, crystals freeze
B(465, U('snowLegs', sky='night', z=1.06), 'medium', 'Loose snow pours into the gap and packs hard around his legs.')
B(476, U('liftBoot', sky='night', z=1.12), 'medium', 'He tries to lift his right foot; it will not move an inch.')
B(488, SC('crystals'), 'wide', 'Science: loose powder snow, 90 to 95 percent air.')
B(500, SC('crystals', z=1.04), 'wide', 'Weight and body heat press the snow; crystals pack close together.')
B(508, SC('crystals', z=1.16, cx=1250, cy=560), 'medium', 'Panel 2: weight and 37 degree body heat pressing the crystals.')
B(513, SC('crystals', z=1.2, cx=1400, cy=560), 'close', 'Panel 3: crystals freeze into one cement-hard block around the boots.')

# ============================================================ P9 (155.3-170.8) seatbelt cutter, chip ice, boots free
B(520, U('pocket', sky='night'), 'medium', 'He pulls a folding seatbelt cutter from his coat pocket.')
B(531, U('pocket', sky='night', z=1.34, cx=760, cy=650), 'close', 'Bending forward in the tight gap, folding the cutter open.')
B(542, U('chip', sky='night'), 'medium', 'The metal tip chips at the ice crust around his ankles.')
B(551, U('chip', sky='night', z=1.36, cx=760, cy=720), 'close', 'Chips flying: MOVE. JUST MOVE.')
B(563, U('liftBoot', sky='night', z=1.32, cx=740, cy=650), 'medium', 'Breaking off hard chunks until his boots finally pull free.')

# ============================================================ P10 (171.2-185.5) knees on side step, crack, snow wall, buried legs
B(573, U('restStep', sky='night', z=1.06), 'medium', 'Knees pulled up onto the car side step to rest, shaking.')
B(588, U('restStep', sky='night', z=1.14, shake=4), 'medium', 'The shaking travels up through the rock wall.')
B(598, U('restStep', sky='night', avalanche=0.35, shake=8), 'wide', 'A loud crack above: the snow wall on the hillside shifts.')
B(604, U('restStep', sky='night', avalanche=0.85, shake=14, fallSnow=0.6), 'wide', 'The heavy wall of snow breaks loose and crashes down to the car roof.')
B(614, U('kneesBuried', sky='night', avalanche=0.5, shake=8, collapse=0.3), 'medium', 'Snow thunders over the car; his legs disappear under the slide.')
B(621, U('kneesBuried', sky='night', collapse=0.35, dil=0), 'wide', 'Cutaway: legs buried, the pocket plunged into total darkness.')
