from pb_common import *

# ============================================================ P21 (340.7-362.7) chattering teeth, climb fender, ceiling groans, sag, pinch, cave-in
B(1131, U('climb', sky='morning', beam=1, z=1.04), 'medium', 'Teeth chattering, Dad reaches toward the narrow beam and starts to climb the tilted fender.')
B(1137, U('climb', sky='morning', beam=1, z=1.16), 'medium', 'Pulling up the bent front fender toward the crack of light.')
B(1147, U('climb', sky='morning', beam=1, z=1.2, sag=0.15), 'medium', 'His weight shifts onto the bent metal.')
B(1160, U('climb', sky='morning', beam=1, z=1.12, sag=0.45, shake=5), 'wide', 'The snow ceiling above groans; a shower of powder drops.')
B(1169, U('climb', sky='morning', beam=1, sag=0.9, shake=11, fallSnow=0.7), 'wide', 'Tons of wet, heavy snow sag down by six inches.')
B(1176, U('brace', sky='morning', beam=0.9, sag=1, shake=5, ceilPress=0.3), 'medium', 'The air pocket pinches tighter; Dad ducks under the pressing snow.')
B(1182, U('brace', sky='morning', beam=0.8, sag=1, ceilPress=0.5), 'medium', 'The roof of the pocket will cave in completely if he climbs any higher.')
B(1192, U('brace', sky='morning', beam=0.8, sag=1, ceilPress=0.75, shake=2), 'wide', 'Cutaway: the sagging ceiling nearly touches the car roof; he freezes.')

# ============================================================ P22 (363.2-388.1) drop back, blocked, break down, "It's over"
B(1203, U('drop', sky='morning', beam=0.8, sag=0.72, z=1.06), 'medium', 'He drops back down against the cold fender, completely out of options.')
B(1211, U('slump', sky='morning', beam=0.8, sag=0.6), 'wide', 'Every way out is blocked: the plow missed him, the snow above is ready to cave in.')
B(1221, U('slump', sky='morning', beam=0.8, sag=0.6, z=1.16), 'medium', 'Above him the sagging ceiling hangs; the beam stays out of reach.')
B(1229, U('slump', sky='morning', beam=0.8, sag=0.6, z=1.26, cx=700, cy=660), 'medium', 'For the first time since the crash, his face breaks.')
B(1236, CL('closeGiveUp', sky='morning', tears=0.3), 'close', 'Close on Dad: eyes wet, jaw trembling.')
B(1242, CL('closeGiveUp', sky='morning', tears=0.5, z=2.9), 'close', 'I can\'t do this anymore, says the quiet voice giving up inside.')
B(1249, CL('closeGiveUp', sky='morning', tears=0.7), 'close', 'Nobody knows where I am.')
B(1252, CL('closeGiveUp', sky='morning', tears=0.85, z=3.0), 'close', 'It\'s over. His eyes go distant.')
B(1260, CL('closeGiveUp', sky='morning', tears=1, z=3.15, blink=1), 'close', 'He stops fighting; he accepts the hole is where it ends.')
B(1265, U('slump', sky='morning', beam=0.7, sag=0.6, z=1.1, dim=0.25), 'wide', 'Cutaway: the small figure slumped in the dark pocket.')
B(1272, U('slump', sky='morning', beam=0.7, sag=0.6, z=1.0, dim=0.4), 'wide', 'The snow ceiling settles; the pocket goes quiet.')

# ============================================================ P23 (388.6-414.2) shivering slows, still, warning sign, below 90, no energy
B(1283, U('shiver', sky='morning', beam=0.7, sag=0.55, z=1.14, dim=0.15), 'medium', 'Time passes; the hard shivering in arms and legs begins to slow.')
B(1289, U('shiver', sky='morning', beam=0.7, sag=0.55, z=1.3, cx=700, cy=660, dim=0.2), 'close', 'The shakes grow smaller, slower.')
B(1298, U('still', sky='morning', beam=0.7, sag=0.55), 'wide', 'Soon his body goes completely still.')
B(1305, CL('closeCalm', sky='morning', z=2.75), 'close', 'To anyone who does not know the cold, stopping shivering feels like relief.')
B(1316, SC('warmth'), 'wide', 'Science: stopping shivering is one of the last warning signs before the body shuts down.')
B(1322, SC('warmth', z=1.08), 'wide', 'Core temperature keeps sliding down the thermometer.')
B(1331, U('still', sky='morning', beam=0.65, sag=0.55, z=1.1, dim=0.25), 'medium', 'Stillness in the pocket; the beam lies across his chest.')
B(1339, SC('warmth', z=1.04), 'wide', 'Inside body temperature has dropped below ninety degrees.')
B(1347, SC('warmth', z=1.15, cx=1750, cy=520), 'close', 'The brain no longer has the energy to make his muscles shake for heat.')

# ============================================================ P24 (414.6-433.8) low oxygen, vessels open, warm blood to hands/feet, brain tricked, tears + memories
B(1360, SC('vessels'), 'wide', 'Science: inside the brain, low oxygen makes nerves misfire.')
B(1364, SC('vessels', z=1.05), 'wide', 'Tiny blood vessels in the skin fail and open wide.')
B(1370, SC('vessels', z=1.09, cx=560, cy=640), 'medium', 'Zoom on the torso: warm blood from the chest rushes out to hands and feet.')
B(1381, SC('vessels', z=1.09, cx=560, cy=640), 'medium', 'Hands and feet flush warm; the core keeps cooling.')
B(1393, SC('falseHeat'), 'wide', 'The brain is tricked into thinking he is overheating.')
B(1402, CL('closeShiver', sky='morning', tears=1, z=2.75), 'close', 'Tears run down his cold cheeks.')
B(1410, CL('closeShiver', sky='morning', tears=1, z=2.95), 'close', 'Every good memory with his family hits him at once.')

# ============================================================ P25 (433.8-446.5) memories: bike, thumb, dinner
B(1421, H('bike'), 'wide', 'Memory: sunny driveway, Dad teaching Leo to ride without training wheels.', 'memory')
B(1428, H('bike', z=1.08), 'wide', 'Leo pedals free for the first time, Dad running behind.', 'memory')
B(1438, H('bike', z=1.24, cx=1040, cy=640), 'medium', 'Leo yelling back: Look Dad, I\'m doing it!', 'memory')
B(1443, H('thumb'), 'close', 'Memory: a small hand holding Dad\'s thumb across the parking lot.', 'memory')
B(1455, H('dinner'), 'wide', 'Memory: dinner, Sarah laughing, Leo beside Dad: you two are joined at the hip.', 'memory')

# ============================================================ P26 (447.0-459.8) missing seventh birthday, "I'm sorry, Leo... broke my promise"
B(1470, H('living', kind='morning'), 'wide', 'Birthday morning: Leo at the window in his pajamas, staring down the empty driveway.', None)
B(1479, H('living', kind='morning', z=1.4, cx=700, cy=640), 'medium', 'He is missing his seventh birthday.', None)
B(1488, H('living', kind='morning', z=1.7, cx=760, cy=760), 'medium', 'He will spend his whole life wondering why his dad never came home.', None)
B(1497, CL('closeSorry', sky='morning', tears=1, z=2.75), 'close', 'Close on Dad: I\'m sorry, Leo.', None)
B(1507, CL('closeSorry', sky='morning', tears=1, z=2.92, blink=1), 'close', 'His eyes begin to close: I\'m so sorry I broke my promise.', None)

# ============================================================ P27 (459.8-482.7) exhaustion, pull off glove, barks, radio, "check fifty yards west"
B(1515, U('pocket', sky='morning', beam=0.6, sag=0.55, wet=0.9, z=1.06), 'medium', 'Heavy exhaustion pins him down in the pocket.', None)
B(1524, U('pocket', sky='morning', beam=0.6, sag=0.55, wet=0.9, z=1.3, cx=700, cy=660), 'close', 'Stiff fingers pull at the wet left glove; the urge to sleep is huge.', None)
B(1535, CL('closeCalm', sky='morning', z=2.8, tears=0.5, blink=0.4), 'close', 'His eyelids droop; he is almost gone.', None)
B(1542, CL('closeCalm', sky='morning', z=3.0, tears=0.5, blink=0.3, look=0.6), 'close', 'Then something changes: his eyes flick up.', None)
B(1552, RS('dog', kind='morning', dogMood='bark'), 'wide', 'Up on the rim: the search dog barking twice, sharp and close.', None)
B(1559, RS('dog', kind='morning', dogMood='bark', z=1.08, cx=900, cy=700), 'medium', 'Two sharp barks from the top edge of the ditch above.', None)
B(1566, RS('radio', kind='morning', talk=0.45, turn=0.4), 'medium', 'A radio clicks on in a rescue worker\'s glove.', None)
B(1576, RS('radio', kind='morning', talk=1, turn=0.8, say='NOTHING ON THIS STRETCH!'), 'medium', 'Voice through the trees: Nothing on this stretch!', None)
B(1585, RS('radio', kind='morning', talk=1, turn=1, say="LET'S CHECK 50 YARDS WEST\nBEFORE WE CALL IT"), 'medium', 'Let\'s check fifty yards west before we call it.', None)

# ============================================================ P28 (483.1-505.6) Sarah called troopers, dog has scent, wheeze, handler "head west", boots move away
B(1595, RS('search', kind='morning', say='SAR TEAM CALLED AT 8:00'), 'wide', 'Sarah called the state troopers the moment he missed eight o\'clock.', None)
B(1608, RS('dog', kind='morning', dogMood='sniff', z=1.04, cx=980, cy=700, say='SCENT: BROKEN GUARDRAIL'), 'medium', 'The search-and-rescue dog sniffs hard at the snow near the broken guardrail.', None)
B(1622, CL('closeWheeze', sky='morning', tears=0.4, z=2.75), 'close', 'He opens his mouth to yell, throat swollen and stiff from the cold.', None)
B(1629, CL('closeWheeze', sky='morning', tears=0.4, z=3.0, o=1), 'close', 'Only a weak, quiet wheeze comes out.', None)
B(1638, U('lookUp', sky='morning', beam=0.6, z=1.3, cx=700, cy=620, breath=1), 'close', 'A thin puff of breath rises from his lips: barely a sound.', None)
B(1645, RS('search', kind='morning', say='ALRIGHT, PACK IT UP'), 'wide', 'Above the trees the handler calls to his partner.', None)
B(1655, RS('search', kind='morning', say="LET'S HEAD WEST."), 'wide', 'Alright, pack it up. Let\'s head west.', None)
B(1663, RS('boots', kind='morning', drift=0, say='BOOTS + BARKING MOVE WEST'), 'medium', 'Boots and paws break through the snow, heading away to the west.', None)

# ============================================================ P29 (506.1-519.2) less than thirty seconds, out of reach, body done on paper
B(1679, RS('search', kind='morning', walk=1, say='TOO FAR TO HEAR YOU'), 'wide', 'The team walks along the ridge; less than thirty seconds before they disappear.', None)
B(1694, RS('search', kind='morning', walk=1, z=1.12, cx=1000, cy=600, say='OUT OF REACH'), 'wide', 'They are about to walk over the hill and out of reach.', None)
B(1702, SC('bodyOffline'), 'wide', 'On paper, the body is completely done.', None)
B(1706, SC('bodyOffline', z=1.03, cx=960, cy=520), 'wide', 'Status board: core 88.9, shivering stopped, muscles locked.', None)
B(1717, SC('bodyOffline', z=1.08, cx=930, cy=560), 'medium', 'Zero physical energy left to burn; time left under thirty seconds.', None)
