/* 외형 표 옮기기 — game-atelier 의 lib/prompt-spec.js 에서 외형 선택지·얼굴·실루엣 어휘를 글자 그대로 읽어 lib/look-spec.js 로 쓴다(2026-10-30).
   게임 말(「게임 설계표」)만 「나라 설계표」로 바꾸고, 원소 몫 색(팔레트에서 뽑은 머리·눈 색)을 더한다 — 더하는 것은 여기 EXTRA 에만 적는다.
   Run: node tools/port-look-spec.cjs [../game-atelier]   → lib/look-spec.js 를 다시 쓴다. tests/look-spec.cjs 가 game 표와 같은지 본다. */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const GAME = process.argv[2] || path.join(__dirname, '..', '..', 'game-atelier');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(GAME, 'lib/prompt-spec.js'), 'utf8'), ctx);
const G = ctx.window.AtelierSpec;

/* 원소 몫 어휘 — 나라·가문 팔레트에서 뽑은 색. game 어휘에 없는 것만(머리색에 검정·쇠빛이 없다) */
const EXTRA = {
  hair_color: {
    iron_grey: 'iron-grey hair with a brushed-steel sheen', tempered_steel: 'brushed-steel silver hair with a tempered-blue sheen', rust_orange: 'rust-orange hair',
    soot_black: 'soot-black hair with a graphite sheen', violet_white: 'pale violet-white hair that dissolves into light at the ends',
    rain_blue: 'clear rain-blue hair', pale_aqua: 'pale aqua hair', cream: 'cream-blonde hair', rose_gold: 'rose-gold hair', salt_white: 'salt-white hair',
    /* 주민의 물건 재질 색(2026-10-31 — 주민 머리색은 물건, 눈 색은 가문) */
    mirror_steel: 'mirror-polished steel-silver hair with a cold blue glint', dark_iron: 'dark wrought-iron grey hair', cast_iron_black: 'cast-iron black hair with a dull sheen',
    rust_brown: 'rust-streaked dark brown-black hair', old_brass: 'tarnished old-brass brown hair', verdigris: 'sea-weathered verdigris-teal hair streaked with rust',
    brass_gold: 'polished brass-gold hair', pole_tipped: 'silver-grey hair dipped red on one side and blue on the other', deep_blood: 'deep translucent blood-red hair',
    glass_clear: 'clear glass-blue hair with bright highlights', stone_grey: 'mossy stone-grey hair', rain_grey: 'rain-grey hair with a wet sheen', pastel_sky: 'pale pastel sky-blue hair',
    ice_white: 'frost-white hair with pale blue tips', white_gold: 'white-gold hair that glows at the edges', plasma_blue: 'white-blue plasma-bright hair', copper: 'polished copper hair',
    prism_white: 'diamond-white hair with prism-rainbow glints', cedar: 'cedar-brown hair', terracotta: 'glazed terracotta-brown hair', bright_gold: 'bright cast-gold hair',
    /* 근본 여덟의 팔레트(2026-11-03) */
    helium_peach: 'pale peach-pink hair glowing softly like a gas-discharge tube', wafer_iridescent: 'blue-grey hair with a rainbow silicon-wafer sheen',
    basalt_sulfur: 'volcanic basalt-black hair tipped with crystalline sulfur-yellow', chlorine_green: 'pale yellow-green hair with a misty translucency',
    pearl_white: 'lustrous pearl-white hair with a pink-and-silver nacre sheen', moon_silver: 'liquid mirror-silver hair reflecting cold blue moonlight',
    uranium_green: 'hair glowing the eerie green of uranium glass',
    /* 2026-11-10 우라늄 색감을 검정 · 은 · 에메랄드로(사용자) */
    lead_silver: 'dark lead-grey hair with a soft silver sheen',
    /* 근본 여덟 더(2026-11-11 — 질소 · 네온 · 인 · 리튬 · 아연 · 주석 · 납 · 수은) */
    nitrogen_frost: 'frost-blue hair trailing a pale mist like liquid-nitrogen vapor', neon_red: 'glowing neon red-orange hair like a lit sign tube', phosphor_white: 'pale ivory-white hair with a faint green phosphorescent glow', lithium_crimson: 'soft silver-white hair tipped with crimson flame-red', zinc_spangle: 'blue-grey hair with a crystalline galvanized-spangle sheen', pewter: 'soft pewter-silver hair with a satin sheen', lead_blue: 'heavy dull blue-grey lead hair with a soft sheen', quicksilver: 'flowing liquid-quicksilver hair beading into mirror droplets at the tips',
    /* 근본 여덟(A) — 알루미늄 · 마그네슘 · 타이타늄 · 니켈 · 백금 · 텅스텐 · 크로뮴 · 코발트 */
    anodized_silver: 'bright satin aluminium-silver hair with soft anodized pastel blue and rose tints', flare_white: 'brilliant silver-white hair flaring blinding white at the tips, streaked with fresh chlorophyll green', titanium_tint: 'dark gunmetal-grey hair blooming at the ends into titanium heat-tint bands of straw gold, purple and blue', meteor_nickel: 'warm nickel silver-grey hair with a fine criss-cross sheen like a polished meteorite slice', platinum_white: 'cool satin platinum-white hair with a soft untarnished sheen', tungsten_ember: 'dark tungsten-grey hair glowing white-hot gold at the tips like a lit filament', chrome_prism: 'mirror-chrome silver hair streaked with chrome yellow, ruby red and viridian green', cobalt_blue: 'deep cobalt-blue hair with a glassy smalt sheen',
    /* 근본 여덟 B(2026-11-13 — 플루오린 · 아이오딘 · 브로민 · 아르곤 · 제논 · 붕소 · 비소 · 셀레늄) */
    fluorite_violet: 'violet hair banded with sea-green like a fluorite crystal', iodine_violet: 'lustrous blue-black hair dissolving into violet vapor at the tips', bromine_red: 'deep red-brown hair rippling like a heavy liquid, breathing orange-red fumes at the tips', argon_lilac: 'drowsy lilac-grey hair with a soft lavender discharge glow', xenon_flash: 'silver-white hair flashing pale ion-blue at the ends like a strobe', boron_green: 'dark brown-black hair licked with vivid green flame at the tips', arsenic_green: 'vivid poison-emerald Scheele\'s-green hair with a cold steel-grey sheen', selenium_ruby: 'dark metallic-grey hair glowing ruby-red where light strikes it',
    /* 근본 여덟 C(2026-11-13 — 칼륨 · 망가니즈 · 비스무트 · 라듐 · 플루토늄 · 이리듐 · 네오디뮴 · 베릴륨) */
    potash_lilac: 'ash-silver hair flaring into pale lilac flame at the tips', permanganate: 'deep permanganate-violet hair fading to rhodochrosite rose-pink at the tips', bismuth_rainbow: 'pinkish-silver hair banded with stepped iridescent gold, rose and blue like a bismuth crystal', radium_glow: 'pale ivory hair glowing a faint ghostly blue at the edges', plutonium_ember: 'dark gunmetal hair with tips glowing ember red-orange as if warmed from within', iridium_white: 'bright platinum-white hair with a faint rainbow iris sheen along the edges', neodymium_lavender: 'lavender hair that shifts to cool blue in shadow, like neodymium glass', beryl_aqua: 'pale aquamarine hair with clear crystal-faceted highlights',
    /* 근본 스물넷 더(2)(2026-11-14 — 갈륨 … 아메리슘) */
    gallium_violet: 'silky silver-lavender hair glossy as warm liquid metal, with two fine bright violet streaks', germanium_frost: 'pale frost-grey hair with a brittle crystalline sheen and fine gold-wire highlights', vanadium_quartet: 'hair banded in four soft ion colours, violet, green, blue and yellow, over a steel-grey sheen', molybdenum_blue: 'slate-grey hair with a smooth greasy silver sheen, deepening to an intense molybdenum blue at the tips', osmium_blue: 'hard, glinting blue-white metal hair darkening to ink black at the roots', palladium_owl: 'soft silver-white hair banded with warm dove grey like owl feathers', tantalum_slate: 'dark slate blue-grey hair with a cool wet sheen, rippling like water drawing away', niobium_tear: 'pale weeping-stone grey hair streaked with vivid anodized blue and violet like rainbow tears', caesium_gold: 'pale liquid-gold hair with two thin sky-blue streaks', rubidium_red: 'silvery-white hair deepening into dark spectral red toward the ends', strontium_flare: 'crimson-red hair whose tips keep a soft aqua-green afterglow in shadow', barium_spar: 'heavy ivory-white hair with a pale apple-green sheen', krypton_hidden: 'smoky silver-white hair with a hidden underlayer glowing soft orange', radon_mist: 'translucent mist-grey hair that trails downward like heavy smoke, faintly glowing pale yellow at the ends', tellurium_earth: 'warm earth-brown hair with a silvery metallic sheen and fine gold glints', antimony_kohl: 'kohl-black hair with streaks of bluish-silver metallic needle sheen', cerium_wheat: 'ripe wheat-gold hair scattered with tiny bright spark-white glints like struck flint', europium_scarlet: 'pale cream-silver hair whose edges fluoresce vivid phosphor red as if under ultraviolet light', gadolinium_blush: 'cool silver hair with a faint rosy warmth at the roots that cools to icy pale blue at the tips', thorium_storm: 'storm-cloud slate-grey hair lit by thin branching streaks of white-blue lightning', technetium_silver: 'smooth satin silver-grey hair with a machined lustre and a cool cyclotron-violet sheen in the shadows', polonium_banner: 'two-tone hair, snow white from the crown to mid-length and deep crimson below, like a white-over-red banner', curium_dust: 'pale champagne-blonde hair dusted rust-red at the tips like windblown Martian sand', americium_rose: 'soft dusky mauve-rose hair with a warm, steady glow at the tips like a tiny night-light',
    /* 2026-11-16 삼국지 공방에서 옮김 */ jet_black: 'glossy jet-black hair', blue_black: 'blue-black hair with a cold indigo sheen', ink_blue: 'deep ink-blue hair', ink_green: 'ink-black hair with a deep green sheen', jade_green: 'pale jade-green hair', chestnut: 'warm chestnut-brown hair', dark_brown: 'dark brown hair', dark_auburn: 'dark auburn hair with red highlights', plum_black: 'plum-black hair with a violet sheen', platinum_blonde: 'platinum-blonde hair', strawberry_blonde: 'strawberry-blonde hair', honey_brown: 'honey-brown hair', caramel: 'caramel-brown hair', burgundy: 'deep burgundy hair', cherry_pink: 'cherry-blossom pink hair', magenta: 'vivid magenta hair', lavender: 'soft lavender hair', smoky_lilac: 'smoky lilac-gray hair', indigo: 'deep indigo hair', sky_blue: 'pale sky-blue hair', mint: 'pale mint-green hair', emerald_green: 'deep emerald-green hair', ombre_crimson: 'black hair fading to crimson at the tips', ombre_azure: 'silver hair fading to azure at the tips',
    /* 근본 스물넷 더(3)(2026-11-16 사용자 「원소공방 근본원소 추가해줘」 → 「응 진행해줘」) */ scandium_floodlight: 'pale silver-white hair bright as a stadium floodlight, with a faint pale-yellow tarnish at the tips', yttrium_garnet: 'silvery-white hair with a soft pale garnet-lilac sheen and one fine bright green streak like a laser beam', zirconium_hyacinth: 'honey-gold hair with deep hyacinth red-brown lowlights and a hard, diamond-bright sparkle', hafnium_shadow: 'cool gunmetal-silver hair, darker underneath as if cast in its own shadow, with a faint blue-black sheen', ruthenium_nib: 'hard bright silver-white hair with wine-red dyed tips like a freshly inked pen nib', rhodium_rose: 'brilliant mirror-white platinum hair with a warm rose-pink glow in its depths', cadmium_yellow: 'vivid cadmium-yellow hair deepening to cadmium orange-red at the tips', rhenium_turbine: 'dense dark silver hair with a heat-tempered sheen of blue and straw-gold like a turbine blade', lanthanum_veil: 'soft silvery-white hair veiled in a faint mist, as if seen through frosted glass', praseodymium_leek: 'fresh leek-green hair whose ends fade into a clean bright yellow', samarium_topaz: 'velvety black hair with pale topaz-yellow glints like warmed metal', terbium_phosphor: 'dark umber hair whose ends glow a brilliant yellow-green like a lamp phosphor', dysprosium_haze: 'bright silver hair rippling with a heat-haze shimmer and faint pale-lime glints', holmium_shift: 'pale straw-yellow hair that blushes soft pink under lamplight', erbium_rose: 'rose-pink hair as clear and glossy as tinted glass, with a faint sea-blue sheen', thulium_frost: 'pale silver-grey hair frosted with a faint sea-green at the tips', ytterbium_lattice: 'soft bright silver hair crossed by fine threads of steady yellow light like a lattice', lutetium_crystal: 'silver-white hair with a cool slate sheen and tiny blue flashes like a scintillating crystal', indium_indigo: 'soft pale silver hair deepening into rich indigo toward the tips', thallium_sprout: 'soft lead-grey hair with fresh spring-green tips like new shoots', astatine_scatter: 'jet-black metallic hair with a faint violet sheen, scattered with a few tiny white pinpoints that wink in and out', francium_fuse: 'bright molten-gold hair burning to vivid red-orange at the tips like a short fuse', actinium_beam: 'silver hair streaked with straight fine beams of pale blue light radiating from the crown', protactinium_ore: 'lustrous silver-grey hair with a pitch-black underlayer, like a vein of metal in dark ore',
    /* 근본 합성 스물셋 A(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ promethium_lantern: 'warm rose-copper hair whose ends glow a soft pale blue-green on their own, like self-luminous paint', neptunium_deepsea: 'deep ocean-blue hair as dark as the open sea, with pale sea-green glints at the ends like a distant wave', berkelium_tassel: 'deep scholar\'s navy hair threaded with fine bright gold strands like a graduation tassel', californium_sunstreak: 'deep honey-gold hair streaked with brilliant sun-white strands, as if bleached by a coastal sun', einsteinium_ash: 'soft ash-white hair dusted with tiny specks glowing soft blue, like luminous falling ash', fermium_graphite: 'glossy graphite-black hair with a warm ember-red glow banked deep inside, like coals kept alive overnight', mendelevium_ledger: 'ink-black hair streaked with neat parallel fine silver strands, like the ruled lines of a ledger', nobelium_laurel: 'deep laurel-green hair with a gleaming medal-gold sheen at the ends',
    /* 근본 합성 스물셋 B(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ lawrencium_spiral: 'deep burnished-copper hair with a faint blue-violet glow spiralling outward from the crown like a particle beam', rutherfordium_leaf: 'smoky walnut-brown hair overlaid with thin crinkled gold-leaf highlights that catch the light in tiny bright flashes', dubnium_river: 'steel-blue hair flowing like a wide river current, with pale birch-white streaks where two streams meet', seaborgium_row: 'deep fjord-blue hair with one bright band of fresh green running across the ends, like a new row added beneath a chart', bohrium_shell: 'deep navy-black hair circled by thin separate rings of light in pure red, cyan and violet, like nested orbits', hassium_beech: 'deep beech-forest green hair with red-sandstone lowlights and warm autumn-gold glints like turning beech leaves', meitnerium_split: 'snow-silver hair divided by one clean parting of soft blue-violet light, each half curling away from the other at the ends', darmstadtium_mosaic: 'deep plum hair scattered with tiny glinting gold-mosaic flecks and one straight turquoise streak',
    /* 근본 합성 스물셋 C(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ roentgenium_film: 'cool blue-grey hair translucent as X-ray film on a lightbox, traced with fine bone-white strands', copernicium_orbit: 'pale liquid-silver hair with a bright sun-gold crown, circled by thin rings of light like orbits', nihonium_dawn: 'dawn-gradient hair, ink-indigo at the roots brightening through rose to sunrise vermilion-gold at the tips', flerovium_atoll: 'deep ocean-blue hair with a silvery sheen and a single bright ring of shallow lagoon turquoise around the crown', moscovium_frost: 'deep brick-red hair rimed frost-white at the tips as if by winter cold', livermorium_vine: 'deep grape-purple hair shot through with fine straight threads of ruby laser light', tennessine_ridge: 'smoky blue hair layered in receding bands like ridge after ridge of hazy mountains, darkening to deep slate at the tips'
  },
  eye_color: { violet: 'pale violet eyes', graphite_grey: 'graphite-grey eyes', rust_amber: 'rust-amber eyes', sodium_yellow: 'sodium-yellow eyes',
    /* 2026-11-03 근본 여덟(헬륨 · 규소 · 황 · 염소 · 칼슘 · 구리 · 은 · 우라늄)과 앞으로 — 사용자 「머리 스타일이나 눈색이 부족하면 더 추가해도 괜찮아」 */
    hazel: 'warm hazel eyes', storm_grey: 'storm-grey eyes', silver_grey: 'pale silver-grey eyes', honey: 'honey-gold eyes', rose: 'dusty rose-pink eyes',
    lilac: 'soft lilac eyes', mint: 'pale mint-green eyes', chartreuse: 'yellow-green chartreuse eyes', blue_flame: 'eerie blue-flame eyes',
    cherenkov_blue: 'luminous Cherenkov-blue eyes', peach: 'pale peach-pink eyes',
    /* 2026-11-11 수은 */ cinnabar: 'cinnabar-red eyes',
    /* 근본 여덟(A) — 알루미늄 · 마그네슘 · 타이타늄 · 니켈 · 크로뮴 */ sapphire: 'clear sapphire-blue eyes', chlorophyll_green: 'fresh chlorophyll-green eyes', anodized_violet: 'anodized violet-blue eyes with a gold rim', nickel_green: 'clear apple-green eyes like nickel salts', ruby: 'ruby-red eyes',
    /* 2026-11-13 근본 여덟 B — 플루오린 · 브로민 · 제논 */ pale_citrine: 'pale citrine-yellow eyes', tyrian_purple: 'deep Tyrian-purple eyes', ion_blue: 'glowing pale ion-blue eyes',
    /* 2026-11-13 비스무트 · 라듐 · 네오디뮴 */ iridescent: 'iridescent eyes shifting gold, rose and blue', radium_blue: 'eyes glowing a faint ghostly blue', dichroic: 'dichroic eyes shifting between lavender and blue',
    /* 근본 스물넷 더(2)(2026-11-14 — 갈륨 … 아메리슘 — 2026-11-16 머리 칸에서 제자리로) */ gallium_led: 'vivid blue-violet eyes like a lit LED', germanium_infrared: 'dark grey eyes with a faint warm infrared-red glow at the centre', niobium_blue: 'vivid anodized-blue eyes, bright as if wet with tears', krypton_ring: 'smoky silver eyes with a thin hidden ring of orange light', cerium_flint: 'flint-grey eyes flecked with bright spark-gold', europium_violet: 'deep ultraviolet blue-violet eyes with a red fluorescent glint', thorium_bolt: 'bright lightning-blue eyes with a white-hot inner ring',
    /* 2026-11-16 삼국지 공방에서 옮김 */ dark_brown: 'dark brown eyes', magenta: 'magenta eyes', aqua: 'clear aqua eyes', jade: 'jade-green eyes', indigo: 'deep indigo-blue eyes', silver: 'silver-grey eyes', obsidian: 'near-black obsidian eyes',
    /* 2026-12-02 core v13 갈색 넷(사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 — 글은 core 가 덮는다) */ chestnut_brown: 'warm chestnut-brown eyes, not amber or gold', black_brown: 'deep black-brown eyes', soft_brown: 'soft medium-brown eyes, not amber or gold', grey_brown: 'taupe grey-brown eyes',
    /* 근본 스물넷 더(3)(2026-11-16 사용자 「원소공방 근본원소 추가해줘」 → 「응 진행해줘」) */ phosphor_amber: 'warm amber-yellow eyes around a small cool blue centre, like the glowing phosphor of a white LED', zircon_fire: 'clear pale-honey eyes that throw tiny rainbow sparkles like a cut gem', cadmium_red: 'deep cadmium-red eyes with a warm orange glint', lanthanum_lens: 'clear grey eyes with a faint violet-green glint like a coated camera lens', dysprosium_mirage: 'pale gold eyes that shimmer like heat haze over sand', ytterbium_tick: 'pale silver eyes with a fine steady ring of yellow light', lutetium_scint: 'clear crystal-grey eyes with tiny blue flashes', thallium_shoot: 'bright spring-green eyes like a single green spectral line', actinium_ray: 'pale silver eyes with fine rays of soft blue light around the pupil', /* 근본 합성 스물셋 B(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ bohrium_level: 'deep blue eyes with thin concentric rings of red and violet light around the pupil, like energy levels' },
  /* 머리 윤곽 — game 어휘 열은 열다섯 나라 · 세 세계에 모자라 돌려쓰게 된다(2026-11-03 사용자 「머리스타일은 지금 수가 제한적이라 계속 돌려쓰는 추세」).
     위로 올려 묶는 것은 updo_bun 하나뿐 — 스팀펑크 올림머리 금지(element-design.py)가 그대로 듣게 새 것은 다 내리거나 반만 묶는다 */
  hair: {
    pixie_cut: 'a short tousled pixie cut', wolf_cut: 'a shaggy layered wolf cut', hime_cut: 'long straight hair with blunt cheek-length sidelocks',
    long_curly: 'long spiral curls', half_up: 'long hair worn half-up, half-down', side_braid: 'a single thick braid over one shoulder',
    finger_waves: 'glossy chin-length finger waves', asymmetric_bob: 'an asymmetric bob, longer on one side', undercut_sweep: 'long hair swept to one side over a shaved undercut',
    slicked_back: 'sleek slicked-back hair', mermaid_waves: 'very long loose mermaid waves to the waist', flipped_shoulder: 'shoulder-length hair with outward-flipped ends',
    low_ponytail: 'a long low ponytail at the nape', shag_layers: 'a layered shag with face-framing pieces',
    /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ side_ponytail: 'a side ponytail over one shoulder', braided_crown: 'a braided crown with the rest flowing long', pixie: 'a pixie cut', double_buns: 'twin buns high on the head', chignon: 'an elegant low chignon', long_layered: 'long layered hair', lob: 'a shoulder-length lob', messy_bun: 'a loose messy bun with fallen strands', topknot_tails: 'a high topknot with long tails falling from it', twin_loops: 'two hair loops pinned high on the crown', cloud_updo: 'a tall, swept cloud-shaped updo', tilted_bun: 'a bun tilted to one side with loose strands', ribbon_low_tail: 'very long hair tied low with long flowing ribbons', segmented_tail: 'a very long tail bound at intervals by hair rings', drill_curls: 'glossy spiral drill curls', giant_twin_tails: 'huge voluminous twin tails reaching past the knees', giant_braid: 'one enormous thick braid down to the knees', floor_length: 'floor-length loose hair trailing behind her', spiky_wild: 'big, wild spiky hair', lion_mane: 'a huge mane of voluminous curls', jellyfish_cut: 'a jellyfish cut — a short rounded top layer over long straight lower hair', windswept_long: 'very long hair streaming sideways in the wind', triple_tails: 'three high ponytails fanning out', horn_locks: 'two stiff locks rising from her head like horns',
    /* 2026-11-29 core v11 — 헤어스타일 열둘(사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고」) */ high_ponytail: 'a high, swinging ponytail tied at the crown', braided_pigtails: 'two long braided pigtails', french_braid: 'a single French braid running down the back', bubble_ponytail: 'a long bubble ponytail tied off into rounded sections', bun_tails: 'two buns high on the head with long tails falling from them', butterfly_layers: 'long butterfly-layered hair with feathered face-framing layers', blunt_long: 'long blunt-cut straight hair with a sharp, even hemline', crimped_waves: 'long crimped hair in tight zigzag waves', bob_tails: 'a chin-length bob with two long, thin locks falling in front of the shoulders', wavy_bob: 'a tousled, wavy bob', half_up_buns: 'long hair worn down with two small half-up buns', side_shaved_braid: 'long hair with one side shaved and a tight braid running along the shaved edge'
  },
  /* 글래머러스한 체형 — SILHOUETTE 줄이 뒤에 「 build」 를 붙이니 그 꼴로 읽히게(사용자 2026-11-01 「hourglass, voluptuous 등 글래머러스한 몸매가 더 많았으면」) — game 어휘의 일곱(아담·슬렌더·마른 장신·애슬레틱·글래머·장신·건장)에 더한다 */
  body: {
    hourglass: 'hourglass-figured — full bust and hips, distinctly narrow-waisted',
    voluptuous: 'voluptuous, generously curved at bust, hips and thighs',
    busty_slender: 'slender and full-busted, narrow-waisted',
    curvy_athletic: 'toned athletic-curvy, full-busted with rounded hips',
    /* 2026-11-12 화풍공방 core v6 — 삼국지에서 만든 두 체형(사용자 「공통으로 다 넣어주면 돼」). 글은 core 블록이 덮는다 */
    lean_toned: 'lean and toned — a slim, firm waist with softly defined vertical abs and lightly sculpted arms and shoulders, a full bust',
    petite_voluptuous: 'petite and short in stature yet voluptuous — a very full, heavy bust, a narrow waist and generously rounded hips on a small, compact frame, with realistic thighs and legs',
    /* 2026-11-16 삼국지 공방에서 옮김 — 굴곡 다섯 */ tall_curvy: 'tall and statuesque with long legs and a full, curvaceous figure — full bust and hips, narrow waist', strong_curvy: 'strong and broad-shouldered with firm muscle, yet full-busted with wide rounded hips and a defined waist', petite_curvy: 'petite and compact yet curvaceous — full bust and rounded hips on a small frame', pear_curvy: 'pear-shaped and curvaceous — slimmer shoulders over a narrow waist, full rounded hips and thick thighs, a full bust', willowy_curvy: 'willowy and long-limbed with soft curves — a full bust, rounded hips and a slender waist',
    /* 2026-11-29 core v11 — 체형 여섯 */ athletic_hourglass: 'athletic hourglass — toned shoulders and arms, a full bust, a sharply narrow waist and strong, rounded hips', soft_plush: 'softly plush and curvy — a full bust, a soft, gently rounded tummy, wide soft hips and full thighs', long_legged_curvy: 'long-legged and curvy — a compact torso over very long legs, a full bust and rounded hips', muscular_curvy: 'muscular and curvy — visibly muscled shoulders, arms and thighs with defined abs, a full bust and wide hips', wasp_waist: 'wasp-waisted — a full bust, an extremely narrow waist and dramatically wide, rounded hips and thighs', top_heavy_slim: 'slim and top-heavy — a very full, heavy bust and broad chest over slim hips and slender legs'
  },
  /* 얼굴 낱말 — 2026-11-16 삼국지 공방에서 옮김(사용자 「원소공방은 외형정보나 실루엣이 삼국지나 pkm에 비해 적은거 같은데」 → 「응 다 옮겨주고」) */
  face_shape: { v_line: 'delicate V-line face with a small, soft chin', inverted_triangle: 'softly tapered face narrowing to a small, soft chin', angular: 'refined face with a clean, softly tapered outline',
    /* 2026-11-29 core v9 */ baby_face: 'youthful round face with full baby cheeks and a short chin' },
  eyes: { phoenix: 'long phoenix eyes with lifted outer corners', hooded: 'hooded eyes', cat: 'feline cat eyes', peach_blossom: 'peach-blossom eyes with a soft, curved lower lid',
    /* 2026-11-29 core v9 */ fox: 'fox eyes — long and narrow, slanting upward at the outer corners', doe: 'large, round doe eyes with a soft lower lid', sleepy: 'sleepy, half-lidded eyes', double_lid: 'bright eyes with a pronounced double-eyelid crease' },
  brows: { feathered: 'soft feathered brows', straight_thin: 'thin straight brows', high_arched: 'gracefully arched brows',
    /* 2026-11-29 core v9 */ straight_short: 'short, straight brows', thick_arched: 'thick, boldly arched brows', faint: 'faint, pale brows' },
  nose: { high_bridge: 'slim, delicate nose with a refined bridge', petite_straight: 'petite straight nose',
    /* 2026-11-29 core v9 */ snub: 'a short snub nose', pointed_tip: 'a slim nose with a delicately pointed tip' },
  lips: { plush_pout: 'soft, full lips', thin_bow: 'thin lips with a defined cupid\'s bow', soft_medium: 'soft medium lips',
    /* 2026-11-29 core v9 */ m_lip: 'an M-shaped upper lip with a sharp cupid\'s bow over a fuller lower lip', downturned: 'lips with softly downturned corners', cat_mouth: 'a cat-like mouth with upturned corners' }
};
const KO = {   // 설계표의 얼굴·실루엣 열쇠 → 화면 이름(lib/words.js 의 look.* 와 같다 — 검사가 맞춰 본다)
  face: { face_shape: '윤곽', eyes: '눈', brows: '눈썹', nose: '코', lips: '입', eye_color: '눈 색' },
  sil: { body: '체형', hair: '머리 윤곽', hair_color: '머리색' }
};

const neutral = s => s.replace(/게임 설계표/g, '나라 설계표').replace(/게임 팔레트/g, '나라 팔레트');
const J = v => neutral(JSON.stringify(v, null, 1));
const vocab = {};
for (const k of ['body', 'hair', 'hair_color', 'eye_color', 'face_shape', 'eyes', 'brows', 'nose', 'lips']) vocab[k] = Object.assign({}, G.VOCAB_EN[k], EXTRA[k] || {});
/* 노출 — game 의 FORM_EXPOSURE 에서 「FORM costume」 을 「the costume WORLD describes」 로. 과감은 세계로 겉옷 꼴을 고른다(판타지·메카는 겉옷, 스팀펑크는 열린 재단) */
const exposure = JSON.parse(JSON.stringify(G.FORM_EXPOSURE).replace(/the FORM costume/g, 'the costume WORLD describes').replace(/FORM costume/g, 'costume WORLD describes'));
const out = `/* 외형 표 — game-atelier lib/prompt-spec.js 의 외형 선택지(PARAM_DEFS)·얼굴 다섯 묶음·실루엣 어휘를 글자 그대로 옮겼다(tools/port-look-spec.cjs, 2026-10-30).
   손으로 고치지 않는다 — game 표가 바뀌면 스크립트를 다시 돌린다(tests/look-spec.cjs 가 같은지 본다). 원소 몫으로 더한 것은 스크립트의 EXTRA(머리·눈 색 · 글래머러스한 체형 넷)뿐.
   window.AtelierSpec 에 붙는다(lib/prompt-spec.js 뒤에 싣는다). 생성기·허브 통합 생성기의 외형 칸(base·build·face·hair)과 설계표 look 칸의 어휘가 여기서 나온다.
   사용자 2026-10-30 「게임 공방처럼 원소나 물질의 특성을 살려 외형 특징을 잡고 가자 — 팔레트 색을 머리·눈 색으로」. */
(function (root) {
  'use strict';
  var S = root.AtelierSpec = root.AtelierSpec || {};   /* 보통은 lib/prompt-spec.js 가 먼저 — 혼자 실려도 표만 든다(tests/words.cjs) */
  var L = {
    PARAM_DEFS: ${J(G.PARAM_DEFS)},
    IDENTITY_GROUPS: ${J(G.IDENTITY_GROUPS)},
    IDENTITY_EXCLUDED: ${J(G.IDENTITY_EXCLUDED)},
    FACE_KEYS: ${J(G.FACE_KEYS)},
    FACE_PARAM: ${J(G.FACE_PARAM)},
    SIL_PARAM: ${J(G.SIL_PARAM)},
    LOOK_KO: ${J(KO)},
    VOCAB_EN: ${J(vocab)},
    PARAM_GUIDES: ${J(G.PARAM_GUIDES)},
    PARAM_GROUP_HELP: ${J(G.PARAM_GROUP_HELP)},
    PARAM_HELP: ${J(G.PARAM_HELP)},
    HAIR_LENGTH_LIMITS: ${J(G.HAIR_LENGTH_LIMITS)},
    EYE_CONTOURS: ${J(G.EYE_CONTOURS)},
    COLOR_HEX: ${J(G.COLOR_HEX)},
    COLOR_KEYS: ${J(G.COLOR_KEYS)},
    AGE_DEFAULT: ${J(G.AGE_DEFAULT)},
    AGE_LINES: ${J(G.AGE_LINES)},
    EXPOSURE: ${J(exposure)},
    EXPOSURE_KEYS: ${J(G.FORM_EXPOSURE_KEYS)},
    EXPOSURE_DEFAULT: ${J(G.FORM_EXPOSURE_DEFAULT)},
    /* 세계 → 과감 노출의 갈래(game 은 복식 구조로 골랐다) */
    EXPOSURE_LAYER: { fantasy: 'outer', steampunk: 'open', mecha: 'outer' },
    LOOK_LINES: {
      silhouette: ${J(G.GAME_LINES.silhouette)},
      face: ${J(G.GAME_LINES.face)},
      identity: ${J(G.GAME_LINES.identity)},
      measurement: ${J(G.GAME_LINES.measurement)}
    }
  };
  Object.keys(L).forEach(function (k) { S[k] = L[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(__dirname, '..', 'lib/look-spec.js'), out);
console.log('lib/look-spec.js — 외형 선택지 ' + G.PARAM_DEFS.length + ' · 어휘 ' + Object.keys(vocab).length + ' 묶음(원소 몫 머리색 ' + Object.keys(EXTRA.hair_color).length + ' · 눈 색 ' + Object.keys(EXTRA.eye_color).length + ')');
