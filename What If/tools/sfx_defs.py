"""Clip manifest for the snow-buried sound mix (local fallback: reused library clips + numpy-synthesised effects).

secs is the clip length requested in the `sound.clips` spec; clip_path() hashes prompt|secs, so the synth/copy step
must use exactly these values.  'lib' means: copy the cached ElevenLabs clip with that prefix from library/sfx.
"""
from synth_lib import SR  # noqa: F401

CLIPS = {
    # ---------- reused real clips already in library/sfx (copied to this episode's cache keys, 0 new credits) ----------
    'title_boom':   dict(secs=2, lib='title_boom',   prompt='deep cinematic title boom with a cold sub drop and dark tail, short'),
    'glass_shatter': dict(secs=1, lib='shatter',     prompt='car side window glass smashing and shattering into pieces, crash, short'),
    'ice_crack':    dict(secs=1, lib='crack',        prompt='sharp loud crack of packed snow and ice splitting, short'),
    'fall_whoosh':  dict(secs=1, lib='fall_whoosh',  prompt='long falling rush of air as a car drops off the road, whoosh'),
    'land_thud':    dict(secs=1, lib='land',         prompt='heavy thud of a car slamming into deep snow, short impact'),
    'tumble_crash': dict(secs=1, lib='tumble',       prompt='car tumbling and crashing down into a ditch, crunching roll, cartoon'),
    'drone_hit':    dict(secs=3, lib='drone_hit',    prompt='dark cinematic low drone hit, ominous, ringing tail, 3 seconds'),
    'sparkle':      dict(secs=1, lib='sparkle',      prompt='magical bright sparkle shimmer, short, cartoon'),
    'pop':          dict(secs=1, lib='pop',          prompt='soft cartoon pop, short'),
    'big_step':     dict(secs=1, lib='big_step',     prompt='heavy boot step on snow, thump, short'),
    'paper_land':   dict(secs=1, lib='paper_land',   prompt='paper sheet unfolding and rustling, short'),
    'gasp':         dict(secs=1, lib='gasp',         prompt='short sharp startled gasp of breath, cartoon'),
    'laugh':        dict(secs=2, lib='laugh',        prompt='warm family laughter around a dinner table, short, cartoon'),
    'clink':        dict(secs=1, lib='clink',        prompt='ceramic mug clinking softly on a kitchen table, short'),
    'ding':         dict(secs=1, lib='ding',         prompt='soft small bell ding, bright, short'),
    'power_down':   dict(secs=2, lib='power_down',   prompt='electronic device powering down, screen dying with a falling tone, short'),
    'roof_wind':    dict(secs=7, lib='roof_wind',    prompt='wind and snow pressing on a car roof, low rushing pressure, loopable ambience'),
    'room_tone':    dict(secs=12, lib='room_tone',   prompt='quiet indoor room tone, soft air, loopable ambience'),
    'steam':        dict(secs=1, lib='class_murmur', prompt='soft warm kitchen simmer and faint murmur, short room bed'),

    # ---------- local synthesis: ambiences ----------
    'wind_storm':  dict(secs=48, prompt='howling blizzard wind on a mountain road at night, gusting hard with blowing snow, deep low roar, no voices'),
    'cab_heater':  dict(secs=48, prompt='car cabin heater fan humming warmly with a soft engine idle underneath, steady cosy road noise, no voices'),
    'kitchen_warm': dict(secs=22, prompt='cosy family kitchen room tone in the early morning, soft fridge hum, faint sizzling pan, calm and warm, no voices'),
    'cold_pocket': dict(secs=48, prompt='deep muffled quiet inside a snow cavity, low hollow cold air tone, faint ice creaks and settling snow, dark and still, no voices'),
    'morning_air': dict(secs=48, prompt='clear cold morning breeze over a snowy mountain pass, light airy wind, gentle and open, no voices'),
    'forest_air':  dict(secs=48, prompt='light wind moving through snowy pine trees, soft swaying branch hiss, calm winter forest, no voices'),
    'plow_engine': dict(secs=14, prompt='heavy diesel snowplow truck engine rumbling and grinding through deep snow, metal blade scraping, passing from a distance, no voices'),
    'radio_static': dict(secs=3, prompt='handheld two-way radio static hiss and crackle, squelch noise, no voices'),
    # ---------- local synthesis: one-shots ----------
    'wind_gust':    dict(secs=2, prompt='sudden cold wind gust whooshing past, rising and falling swirl'),
    'snow_slide':   dict(secs=4, prompt='heavy snow avalanche sliding and rumbling down a slope, low thunderous hiss of moving powder, cartoon'),
    'snow_burst':   dict(secs=2, prompt='soft heavy thud of snow caving in, muffled whump with powder spray'),
    'snow_pour':    dict(secs=3, prompt='granular snow pouring and pattering down, loose powder sliding in fine grains'),
    'thud_soft':    dict(secs=1, prompt='soft muffled body thud landing in deep snow'),
    'metal_creak':  dict(secs=2, prompt='heavy car roof metal groaning and creaking under pressure, slow low metallic strain, cartoon'),
    'metal_bang':   dict(secs=1, prompt='sharp metal tool banging hard on a car roof, resonant clang with rattle, short'),
    'plastic_snap': dict(secs=1, prompt='sharp plastic bracket snapping off with a brittle crack and small clatter'),
    'ice_chip':     dict(secs=1, prompt='metal blade chipping hard packed ice, short sharp tink and crumble'),
    'ice_crunch':   dict(secs=1, prompt='hard crusted snow crunching and breaking apart under a boot, crisp'),
    'snow_step':    dict(secs=1, prompt='boot stepping in fresh snow, crisp crunch, short'),
    'shovel_dig':   dict(secs=1, prompt='shovel plunging into packed snow and tossing it aside, scrape and soft spray'),
    'pole_punch':   dict(secs=1, prompt='metal pole stabbing hard through packed snow and ice, sharp impact and powder burst'),
    'glove_rustle': dict(secs=1, prompt='stiff wet jacket cloth and leather glove rustling as fingers pull, short'),
    'door_thump':   dict(secs=1, prompt='shoulder thumping hard against a stuck car door from inside, dull hollow boom with rattle'),
    'phone_tap':    dict(secs=1, prompt='smartphone touchscreen tap click, short and soft'),
    'phone_dial':   dict(secs=1, prompt='three quick touch-tone keypad beeps of a phone being dialled, cartoon'),
    'battery_beep': dict(secs=1, prompt='low battery warning double beep from a smartphone, small and tinny'),
    'dog_bark':     dict(secs=1, prompt='two sharp close dog barks, search-and-rescue dog alerting, cartoon'),
    'radio_on':     dict(secs=1, prompt='walkie-talkie radio button click with a burst of static squelch, short'),
    'wheeze':       dict(secs=2, prompt='weak thin wheeze of breath, dry raspy exhale, short and quiet'),
    'bike_bell':    dict(secs=1, prompt='bicycle bell ringing twice, bright cheery ding-ding, cartoon'),
    'flash_chime':  dict(secs=1, prompt='bright magical mirror reflection flash, shimmering glassy chime sparkle, cartoon'),
    'mirror_shine': dict(secs=2, prompt='soft glassy twinkle and rising shimmer of sunlight catching a mirror, magical'),
    'drip':         dict(secs=1, prompt='single icy water drop falling and plinking on fabric, short, cartoon'),
    'whoosh_cut':   dict(secs=1, prompt='short soft airy whoosh transition, quick swish, cartoon'),
    'heartbeat':    dict(secs=1, prompt='slow strong heartbeat, lub-dub, deep low thumps, close and muffled'),
    'zipper':       dict(secs=1, prompt='coat zipper pulling down quickly, metallic zip, short'),
    'car_horn':     dict(secs=1, prompt='short distant car horn honk, single, cartoon'),
    'scarf_pull':   dict(secs=1, prompt='thick scarf and coat fabric yanked quickly, soft whoosh of cloth'),
}

MUSIC = dict(name='score', secs=639, prompt='cold cinematic ambient score for a survival story, slow pads, soft piano, pulsing tension, warm family theme, hopeful finale, no voices')
