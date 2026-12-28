/* 프롬프트 표 — 생성기가 쓰는 영어 문장과 선택지는 전부 여기 있다. 함수는 없다(tests/words.cjs 가 본다).
   조립은 lib/prompt-element.js 가 한다. 원소·가문·주민마다 다른 글은 data/element-design.json, 화풍 문장은 data/style.json 의 판에서 온다.

   시안 열두 장(2026-10-30 — 철·오가네손의 세계 넷, 주민 물병·녹슨 갑옷·못·금화)에서 확인한 뼈대:
     CONCEPT(층마다 한 문장: 근본은 「원소 그 자체의 의인화」, 가문주는 「물질의 의인화」, 주민은 「물건을 모티브로 한 의인화」)
     → TRAITS(나라의 성질 한 줄 + 가문의 성질 한 줄 + 물건 설명) → WORLD(세계 문단 — 나라의 세계 글 + 주민의 세계 메모)
     → STYLE → OUTPUT · BODY · ONE FIGURE ONLY · ANATOMY.
   「무엇」만 주고 「어떻게」는 모델에게 맡긴다 — myth 공방에서 배운 것. 현대 세계는 없다(일상컷이 맡는다). */
(function (root) {
  'use strict';

  /* 세계 셋 — 열쇠는 설계표 vocab.worlds 와 같다. ko 는 화면, text 는 세계 문단의 머리, mecha 는 설계 문장 틀 */
  var WORLDS = [
    { key: 'fantasy', ko: '판타지', en: 'FANTASY',
      head: 'WORLD — FANTASY: ',
      tail: 'COSTUME (fantasy): a high-fantasy royal or warrior costume — plate pauldrons or a gorget, mail or scale over a long tabard or robe, a circlet or crown, a flowing cape; metal ornament and regalia built from the traits above, subtle magical glow along the patterns. No corset, no bustle, no Victorian tailoring, no modern material, no machinery. LIGHT: natural daylight or the world\'s own magical glow, unless TIME & WEATHER says otherwise.',
      /* 과감 노출 — 세계마다 따로. 공용 노출 문장(look-spec)의 「corset-like waist · slits」 가 판타지·스팀펑크를 같은 코르셋 옷으로 끌어당겼다(2026-10-30 철 가문주) */
      /* 주민 — 물건이 먼저(2026-10-31): 세계 옷 뼈대가 모든 주민에게 같은 견갑·타바드를 입혀 물건을 덮었다. 세계는 시대 재단·마감만 */
      citizenTail: 'COSTUME (citizen, fantasy): her object leads — its silhouette, parts and materials must read at first glance in her outfit and headpiece, the object reimagined as cloth, forged pieces and ornament; the fantasy era only sets the period cut and finish — cloth, leather, forged metal, subtle magical glow. No corset, no modern material, no machinery. LIGHT: natural daylight or the world\'s own magical glow, unless TIME & WEATHER says otherwise.',
      exposureBold: 'EXPOSURE (bold): her regalia opens to show skin — bare shoulders and arms between pauldron and bracer, a deep open neckline under the gorget with natural cleavage, a high slit in the tabard or robe showing the thigh; armor pieces stay on and symmetrical. Nothing slipped off. Chest and pelvis covered; no corset; keep the costume WORLD describes, material and palette.' },
    /* 스팀펑크(2026-11-11 감사 E3, 사용자 「응 4,5도 수정해줘」): 승마 바지 · 가라앉은 색 빼기(11-04 헬륨 때 옛 구조판에만 들어갔던 것), 빛은 밝은 햇빛, 과감 노출은 실루엣에 맞춰(소매 걷기 · 버슬 치마 → 팔뚝 · 다리, 실루엣이 허락하는 곳) */
    { key: 'steampunk', ko: '스팀펑크', en: 'STEAMPUNK',
      head: 'WORLD — STEAMPUNK: ',
      tail: 'COSTUME (steampunk): late-Victorian industrial dress — a high-necked blouse with a waistcoat or a tailored tail coat, leather gloves, a work apron or utility belt with brass fittings, goggles hung at the neck or a small instrument as ornament; below, a short bustle skirt and laced boots; the traits above as colour accents. No armor plates, no cape, no crown unless CONCEPT says she wears one; steam, pipes and gauges in the scene; no modern plastic, no sci-fi. LIGHT: bright warm sunlight with soft sky light bounced from white clouds, unless TIME & WEATHER says otherwise. HAIR: her hair is worn exactly as SILHOUETTE says — loose, long or cut as named; do not pin it up into a bun or tuck it under goggles or a hat unless SILHOUETTE says an updo.',
      citizenTail: 'COSTUME (citizen, steampunk): her object leads — its silhouette, parts and materials must read at first glance in her outfit and headpiece, the object reimagined as cloth, leather and brass fittings; the steampunk era only sets the late-Victorian cut and the brass-and-leather finish. Steam, pipes and gauges in the scene; no modern plastic, no sci-fi. LIGHT: bright warm sunlight with soft sky light bounced from white clouds, unless TIME & WEATHER says otherwise. HAIR: her hair is worn exactly as SILHOUETTE says — loose, long or cut as named; do not pin it up into a bun or tuck it under goggles or a hat unless SILHOUETTE says an updo.',
      exposureBold: 'EXPOSURE (bold): her outfit opens to show skin — the neckline opened down to the sternum with natural cleavage, bare forearms, and bare legs above the boots or through a high slit where the silhouette allows; pieces stay symmetrical. Nothing slipped off. Chest and pelvis covered; no corset; keep the costume WORLD describes, material and palette.' },
    { key: 'mecha', ko: '메카', en: 'MECHA',
      head: 'WORLD — MECHA: ',
      tail: 'MECHA DESIGN: she is a female mecha personification — plates, joints, binders and glow lines carry the traits above; the plates must read as solid armor with visible joints, not as cloth or a gown; a back unit may carry the motif. ',
      /* 메카 전용 과감 노출(2026-11-11 감사 E6 — 천 옷용 공용 문장(겉옷 · 속옷 · 코르셋 · 옷깃)이 메카에 나갔다. 삼국지 메카와 같은 꼴, 사용자 「응 4,5도 수정해줘」). 주민도 장갑이라 같은 문장(exposureBoldCitizen) */
      exposureBold: 'EXPOSURE (bold): her mecha frame is cut open by design in only these places — bare shoulders and upper arms between pauldron and gauntlet, and a deep open chest window with natural cleavage framed by the chest plates; everywhere else she stays fully plated. The plates stay on, fitted and symmetrical, with skin clearly showing in each opening. Nothing slipped off. Chest and pelvis covered; keep the plate material and palette.',
      exposureBoldCitizen: true }
  ];

  /* 층마다 CONCEPT 한 문장. {nation}·{family}·{object} 는 설계표에서 채운다 */
  var TIERS = {
    root: { ko: '근본', text: 'CONCEPT: the personification of the element {nation_en} ({nation_ko}) itself — the sovereign of the {nation_en} Nation. A female character who IS the element; her costume, ornaments and colors carry the element’s traits.' },
    lord: { ko: '가문주', text: 'CONCEPT: the personification of {family_en} — the lord of the {family_en} House of the {nation_en} Nation. A female character who IS that substance; her costume, ornaments and colors carry the substance’s traits, within the element’s own palette.' },
    citizen: { ko: '주민', text: 'CONCEPT: a citizen of the {nation_en} Nation, of the {family_en} House. A female personification character with {object} as her motif — the object reimagined as a woman in cloth and ornament that carry its materials, colors, shape and motifs. She does NOT hold, carry or wield the object; it is not a separate object. Both hands are ordinary human hands and hold nothing.' }
  };
  /* 입는 물건(갑옷·헬멧·금관)은 「들지도 지니지도 않는다」 를 그대로 두면 모델이 벗기거나 작게 그린다 — myth 공방에서 배운 것 */
  var CITIZEN_WEAR = 'CONCEPT: a citizen of the {nation_en} Nation, of the {family_en} House. A female personification character with {object} as her motif — she WEARS it as her own costume at full scale, never as a separate prop in her hands; add no other gear. Both hands are ordinary human hands and hold nothing.';
  var ROOT_HANDS = 'Both hands are ordinary human hands and hold nothing.';

  var TRAITS_HEAD = 'ELEMENT TRAITS of {nation_en} ({symbol}) to carry in her design and the scene: ';
  var FAMILY_HEAD = 'HOUSE TRAITS of {family_en}: ';
  var PALETTE_HEAD = 'Palette: ';

  /* 출력 — 세로 2:3 카드 한 장. 일상컷은 트리가 붙을 때 더한다 */
  var OUTPUT = 'OUTPUT: one character image that works as card art. Vertical 2:3 frame, full body with head and feet inside the frame with clear margins, face turned toward the camera (front or three-quarter). {pose} the environment may be rich while her design stays fully readable.';
  /* 세계 그림의 자세 — 비우면 카드 자세. 셋을 나란히 견주는 자리라 프레이밍·카메라는 그대로(전신·정면 또는 3/4) */
  var POSE_DEFAULT = 'Standing, card-ready pose;';
  var WORLD_POSES = [
    { key: 'stand_3q', ko: '3/4 로 서서', en: 'Standing turned three-quarters toward the camera, weight on one leg, one hand resting at her side or hip;' },
    { key: 'stride', ko: '걸어 나오며', en: 'Mid-stride toward the camera, one foot forward, cloth and hair in motion;' },
    { key: 'sit_throne', ko: '앉아서(자리·계단)', en: 'Seated on a throne, step or edge that belongs to the world, upright, knees together or crossed, both feet visible;' },
    { key: 'kneel', ko: '한쪽 무릎', en: 'Down on one knee, the other foot planted, torso upright and facing the camera;' },
    { key: 'lean', ko: '기대서', en: 'Leaning back against a structure of the world (gate, rail, tank, pillar), arms relaxed;' },
    { key: 'arms_cross', ko: '팔짱', en: 'Standing square to the camera with arms crossed, chin level;' },
    { key: 'hand_heart', ko: '가슴에 손', en: 'Standing with one hand laid over her heart, the other at her side, a quiet ceremonial bearing;' }
  ];
  var WORLD_TIMES = [
    { key: 'dawn', ko: '새벽', en: 'TIME & WEATHER: first light of dawn — cool blue shadows, a thin warm line on the horizon.' },
    { key: 'day', ko: '한낮', en: 'TIME & WEATHER: clear daylight, crisp shadows.' },
    { key: 'golden', ko: '석양', en: 'TIME & WEATHER: golden hour — long warm light, deep orange sky.' },
    { key: 'night', ko: '밤', en: 'TIME & WEATHER: night — the scene lit by its own fires, lamps or glow, a dark sky above.' },
    { key: 'storm', ko: '폭풍', en: 'TIME & WEATHER: an approaching storm — heavy clouds, wind in cloth and hair, a flash of distant lightning.' },
    { key: 'snow', ko: '눈', en: 'TIME & WEATHER: falling snow, soft diffused light, snow on edges and shoulders.' },
    { key: 'fog', ko: '안개', en: 'TIME & WEATHER: thick fog — the far structures fade to silhouettes, near light glows in the mist.' }
  ];
  var SCENE_HEAD = 'SETTING (this card): ';
  /* 주민 메카 — 물건이 설계를 이끈다 */
  var CITIZEN_MECHA = 'Her object leads the mecha design — its silhouette and parts must read at first glance in the plates, binders, helmet and back unit.';
  /* 주민 과감 노출 — 세계 옷 뼈대 말(견갑·고르젯·블라우스) 없이 */
  var CITIZEN_EXPOSURE_BOLD = 'EXPOSURE (bold): her outfit opens to show skin — a deep open neckline with natural cleavage, bare shoulders or arms, a high slit or a short hem where the outfit allows; pieces stay symmetrical. Nothing slipped off. Chest and pelvis covered; no corset; keep the object\'s shape, material and palette.';   /* 장면 글은 전치사(inside·before·on·at)나 명사로 시작한다 — 머리말은 콜론까지만 */
  /* 가슴 재단(2026-12-09 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) — 세계컷 설계(우리 1안 · 2안)마다 chest 하나:
     cleavage(기본 — 칸이 비면 이것, 노출 글 그대로) · underboob · sideboob. 설계표 1안 look.worlds.<세계>.chest · 2안 look.alt.worlds.<세계>.chest(그 사람 것만).
     조립(lib/prompt-element.js chestCut)은 노출 글에서 「(natural )cleavage」 가 든 첫 마디(, ; — 경계)의 앞부분을 이 글로 바꾸고 꼬리는 살린다. 글은 공방 공통 — 바꾸지 않는다(낱말 상한 때문에 짧은 판 — 2026-12-09 둘째 지시) */
  var CHEST = {
    underboob: { ko: '언더붑', en: 'the top cut short at the underbust, the soft lower curve of her bust showing beneath its edge, no cleavage line', window: 'an underbust opening, the lower curve of her bust showing below the plate edge, no cleavage line' },
    sideboob: { ko: '사이드붑', en: 'the top open at both sides from the underarm, showing the side curve of her bust, no cleavage line', window: 'side openings from the underarm, the side curve of her bust showing, no cleavage line' }
  };
  var EXPR_HEAD = 'EXPRESSION: ';
  var BODY_LINE = 'BODY: a normal human body — one head, two arms and two legs, each joined at its natural joint. Hands and feet may be partly hidden by the pose or the frame.';
  var RULES = [
    /* 원소 기호 · 원자 번호는 읽히게 나와도 된다(사용자 2026-10-31 「원자 번호랑 기호도 허용해줘」) — 다만 장면 속 글자로만(2026-11-09 「배경에 녹아드는게 아니라, 카드의 번호마냥 떠 있는데 이거 수정 좀 해줘」 — 오가네손 · 철 그림 모서리에 주기율표 칸처럼 떠 있었다) — 그 밖의 글자 · 숫자는 없다. {symbol} · {number} 는 조립부가 채운다 */
    "ONE FIGURE ONLY. No second character, no living creature, no logo, no watermark, no speech bubble, no frame border. No text or numbers except her element's own chemical symbol ({symbol}) and atomic number ({number}) — those two may appear readably, but only as part of the scene — engraved, stamped or glowing on her costume, a banner, a sign or a machine — never as a floating label, corner badge, periodic-table tile, caption or overlay on the picture; nothing else is written.",
    'ANATOMY: natural adult proportions, both hands drawn correctly as hands. No extra limbs.'
  ];

  /* 덧붙임 칸 — 생성기 화면의 글 칸. id 는 기록의 열쇠 */
  var NOTES = [
    { id: 'scene', ko: '장소·상황', multi: true, head: 'SCENE NOTE: ' },
    { id: 'outfit', ko: '의상·소품', multi: true, head: 'OUTFIT NOTE: ' },
    { id: 'custom', ko: '추가 연출 요청', multi: true, head: 'EXTRA: ' }
  ];

  /* 파일 이름 틀 — IMAGE_RULES.md 3절과 같다 */
  var FILES = {
    world: '{card}_{world}_{style}_f.webp',
    casual: '{card}_{world}_{style}_f_casual{n}.webp',   /* 일상컷은 그 세계 그림을 참고 그림으로 붙인다 — 세계를 탄다(사용자 2026-10-30) */
    vista: '{card}_{world}_{style}_vista.webp'   /* 전경 — 사람이 아니라 성별 표시가 없다. 나라(근본 열쇠)에만(2026-11-24) */
  };

  /* ══ 전경(2026-11-24) ══ 나라 × 세계 × 화풍마다 풍경 한 장 — 사람 없음 · 글자 없음 · 가로 3:2. 나라 층(궤도, lib/walk-orbit.js)의 배경.
     도시 공방(city-atelier)의 전경을 옮겼다(사용자 2026-11-24 「원소공방도 한 세계 정도 만들어보자」 → 「나라 하나 × 세 세계」, 철 시험).
     조립은 lib/prompt-element.js buildVista: 장소 = 설계표 worlds.<세계>.en, 곁 장소 = 그 세계 scenes, 원소 결 = traits.en 첫 마디(; 앞), 색 = palette.en(원소 재질 색 — 옷 몫만이 아니다),
     화풍 줄 = 화풍 판의 vista 칸(없으면 styleFallback 에 화풍 글 첫 문장), Avoid = 그 세계 옷 줄(WORLDS tail)의 「No …」 − 옷 낱말(cloth — 사람이 없는 그림).
     설계표 글이 그녀를 가리키는 마디(「behind her」 · 「she stokes …」)는 장소만 남게 덜어 낸다(herCut) */
  var VISTA = {
    genre: { fantasy: 'high-fantasy', steampunk: 'Victorian industrial steampunk', mecha: 'far-future science-fiction' },
    head: 'A wide establishing vista of the {nation_en} Nation — the land of the element {nation_en} ({symbol}) — in a {genre} world: environment key art for a game world map, with no people.',
    place: 'The place: {place}.',
    scenes: 'Places to fold into the view: {list}.',
    traits: 'The element\'s character, as light hints in the land\'s materials, light and air: {traits}.',
    traitsMax: 30,   /* 원소 결은 30 낱말 안 — 뒤 나라들의 성질 글은 내력 글이라 길다(조각까지만) */
    palette: 'Colour key: {palette}.',
    composition: 'Composition: a sweeping view from a high vantage point at a three-quarter angle, layered depth — framing elements in the near foreground, the land spread across the middle ground, the far distance and sky behind. The whole land reads at a glance as one memorable silhouette. Keep the lower quarter of the picture calm and slightly darker (ground, water or haze without detail clutter) so interface cards can sit over it.',
    style: 'Style: {style}',
    styleFallback: 'painterly environment key art matching {head}; rich atmospheric perspective and luminous light.',
    none: 'No people, no characters, no animals in focus; no text, letters, numbers, signs, logos or watermark; no frame or border.',
    avoid: 'Avoid: {list}.',
    output: 'Output: one horizontal 3:2 image, 1536×1024.',
    size: [1536, 1024],
    /* 그녀를 가리키는 꼬리 마디 — 「… behind her」 · 「… at her feet」 · 「… by her breath」. 그래도 남은 she · her 마디는 덜어 낸다(lib/prompt-element.js herCut) */
    herTail: /\s+(?:behind|around|beside|before|near|under|over|at|from|by|to|toward|towards)\s+her(?:\s+(?:feet|breath|side|back))?\b/gi,
    cloth: ['corset', 'bustle', 'tailoring', 'cape', 'crown', 'armor', 'armour', 'plates', 'gown', 'dress', 'robe', 'tabard', 'skirt', 'boots', 'gloves', 'goggles', 'hat', 'coat', 'blouse', 'waistcoat', 'apron']
  };

  /* ══ 일상컷(트리 버전2) ══ game-atelier 의 GAME_LINES 일상컷 몫에서 왔다(2026-10-30, docs/CASUAL_TREE_V2.md 5절).
     장면(시대·장소·의상·자세·받침·구도·손·소품·다리·시선)은 data/casual-tree.json·casual-tree-v2.json 이 쥐고 lib/casual-tree*.js 가 거른다.
     여기는 그 장면을 영어 줄에 싣는 틀만. 조립은 lib/prompt-element.js 의 buildCasual.
     game 과 같은 것: 참고 그림을 붙인다 — 그 카드의 세계 그림(판타지·스팀펑크·메카 중 하나) 이 사람이 일상에 나온 한 장(사용자 2026-10-30 「일상컷은 참고 이미지가 있어야 돼서 그 화풍을 따라가야 돼」).
     그래서 일상컷은 세계를 타고(파일 이름에 세계), 화풍은 그 세계 그림의 화풍이다. INPUT·CHARACTER·WARDROBE·ANGLE 은 game 의 「첨부 그림의 …」 꼴.
     「그 게임」 자리는 「그 원소」 — 원소·물질·물건은 장신구·주변 사물로만, 옷의 색·무늬·재단과 갑옷으로는 옮기지 않는다. */
  /* 세계 그림 실루엣(2026-11-09 — 판타지 · 메카는 삼국지 공방과 같은 열넷 · 열여덟, 스팀펑크는 새로 열넷). 카드(근본 · 가문주)마다 세계별 설계값 sil — tools/sil-spread.py 가 원소 성격대로 나눈다 */
  var FANTASY_SILHOUETTES = [
    { key: 'full_plate', ko: '판금 기사형', kot: '목부터 발끝까지 이어진 판금 갑옷과 둥근 큰 어깨판, 짧은 문장 겉옷 — 단단한 기사의 실루엣', en: 'full plate armor from neck to feet with big rounded pauldrons and a short heraldic tabard — a solid knight\'s silhouette' },
    { key: 'ranger', ko: '가벼운 정찰형', kot: '가죽 갑옷과 짧은 망토, 등에 내린 후드, 팔 보호대와 장화 — 가볍고 날렵한 실루엣', en: 'leather armor with a short cloak, a lowered hood, bracers and boots — a light, agile ranger\'s silhouette' },
    { key: 'mage_robe', ko: '망토 마법사형', kot: '바닥까지 끌리는 긴 로브와 높은 칼라, 넓은 소매, 어깨 망토 — 길고 신비로운 실루엣', en: 'a long floor-length robe with a high collar, wide sleeves and a shoulder mantle — a tall, mysterious mage\'s silhouette' },
    { key: 'gown_armor', ko: '드레스 갑주형', kot: '몸에 맞는 흉갑과 어깨갑 아래로 바닥까지 넓게 퍼지는 드레스 자락 — 우아한 여기사의 실루엣', en: 'a fitted breastplate and pauldrons above a gown skirt flaring to the floor — an elegant lady-knight silhouette' },
    { key: 'battle_mage', ko: '전투 마법사형', kot: '가벼운 흉갑과 팔 보호대 위로 허리에서 갈라져 흐르는 로브 자락 — 갑옷과 로브가 반씩', en: 'a light breastplate and bracers with robe panels split from the waist — half armor, half robe' },
    { key: 'paladin_cape', ko: '성기사 망토형', kot: '판금 갑옷 위 긴 문장 겉옷과 발목까지 내려오는 흰 망토 — 곧고 성스러운 실루엣', en: 'plate armor under a long heraldic tabard with a white cape to the ankles — a straight, holy silhouette' },
    { key: 'winged', ko: '날개 장식형', kot: '어깨나 등 뒤에서 크게 펼쳐진 금속 깃털 날개 장식, 날개 모양 머리 장식 — 날개가 실루엣의 중심', en: 'large metal feathered wing ornaments spreading from the shoulders or back and a wing-shaped head ornament — the wings make the shape' },
    { key: 'dark_spiked', ko: '흑기사 가시형', kot: '각지고 가시 돋친 어두운 판금, 끝이 찢긴 긴 망토 — 날카롭고 위협적인 실루엣', en: 'angular, spiked dark plate armor and a long cape with torn edges — a sharp, menacing silhouette' },
    { key: 'elven_leaf', ko: '엘프풍 우아형', kot: '잎사귀 문양의 얇은 갑편과 흐르는 얇은 천 자락, 가는 서클릿 — 가늘고 우아한 실루엣', en: 'thin leaf-patterned armor plates and flowing light fabric panels with a slender circlet — a slender, graceful silhouette' },
    { key: 'wild_warrior', ko: '야성 전사형', kot: '털 망토와 가죽 띠, 최소한의 금속 갑편, 뼈와 이빨 장식 — 거칠고 강인한 실루엣', en: 'a fur cloak, leather straps, minimal metal plates and bone and tooth ornaments — a rugged, wild warrior silhouette' },
    { key: 'noble_coat', ko: '귀족 장교 코트형', kot: '무릎 아래까지 내려오는 긴 코트와 견장, 허리띠와 장갑, 높은 장화 — 단정하고 권위 있는 실루엣', en: 'a long coat below the knees with epaulettes, a belt, gloves and tall boots — a crisp, commanding officer\'s silhouette' },
    { key: 'priestess', ko: '사제 예복형', kot: '바닥까지 늘어진 성직 예복과 금 장식 띠, 높은 머리 장식 — 길고 경건한 실루엣', en: 'a floor-length priestly vestment with gold-trimmed stoles and a tall head ornament — a long, devout silhouette' },
    { key: 'dragon_scale', ko: '용비늘 갑주형', kot: '온몸을 덮는 용비늘 갑옷과 뿔 모양 어깨·머리 장식 — 짐승 같은 위용의 실루엣', en: 'dragon-scale armor covering the body with horn-shaped shoulder and head ornaments — a beastly, imposing silhouette' },
    { key: 'crown_regalia', ko: '왕관 예장형', kot: '큰 왕관과 털 장식 왕실 망토, 그 아래 장식 흉갑 — 의식적이고 위엄 있는 실루엣', en: 'a great crown and a fur-trimmed royal mantle over an ornate breastplate — a ceremonial, regal silhouette' },
    /* 2026-11-29 세계컷 확장 — 여덟 더(사용자 「실루엣은 아까 위에 추천한거처럼」) */ { key: 'valkyrie', ko: '발키리형', kot: '관자놀이에 작은 날개 장식이 달린 투구 머리띠와 가슴판, 무릎까지 퍼지는 짧은 판 치마, 정강이 보호대 — 위가 단단하고 아랫단이 짧게 퍼지는 실루엣', en: 'a winged helm-circlet with small wings at the temples, a breastplate and a short plated battle skirt flaring to the knee over shin greaves — a firm top over a short, flaring hem' },
    { key: 'rune_sorceress', ko: '룬 마도사형', kot: '머리 뒤까지 솟은 높고 빳빳한 깃과 몸에 맞는 좁고 긴 로브, 몸 둘레를 고리처럼 떠도는 빛의 문양(글자가 아닌 무늬) — 깃과 떠도는 고리가 실루엣', en: 'a tall stiff collar rising behind the head over a fitted, narrow floor-length robe, with rings of glowing sigil-light — abstract patterns, not letters — floating around her body; the collar and the floating rings make the shape' },
    { key: 'desert_nomad', ko: '사막 유랑자형', kot: '머리와 어깨를 겹겹이 감싼 긴 스카프, 허리에 두른 넓은 띠, 발목에서 모이는 넉넉한 바지 — 바람에 날리는 겹겹의 천 실루엣', en: 'long scarves wrapped in layers over the head and shoulders, a broad wrapped sash and loose trousers gathered at the ankle — a layered, windblown wrap silhouette' },
    { key: 'split_tabard', ko: '갈래 겉옷 기사형', kot: '사슬 갑옷 위로 허리에서 앞뒤 두 자락으로 갈라져 발목까지 늘어진 긴 문장 겉옷, 망토 없이 — 걸을 때 갈라지는 긴 자락의 실루엣', en: 'a mail hauberk under a long heraldic tabard split into front and back panels from the waist to the ankles, with no cape — long panels that part as she moves' },
    { key: 'witch_hat', ko: '마녀 모자형', kot: '넓은 챙에 끝이 높이 솟은 마녀 모자와 어깨에서 발목까지 겹겹이 늘어진 긴 망토 — 높은 원뿔 모자가 실루엣의 중심', en: 'a wide-brimmed, tall pointed witch hat over a long layered cloak falling from the shoulders to the ankles — the tall cone hat makes the shape' },
    { key: 'bard', ko: '음유시인형', kot: '부푼 소매의 몸에 맞는 더블릿, 한쪽 어깨에 걸친 짧은 케이프, 몸에 붙는 바지와 높은 장화 — 위가 부풀고 아래가 가는 경쾌한 실루엣', en: 'a fitted doublet with puffed sleeves, a short cape slung over one shoulder, slim leggings and tall boots — a jaunty shape, full above and slim below' },
    { key: 'beast_tamer', ko: '맹수 조련사형', kot: '털로 테를 두른 가죽 조끼와 한쪽 어깨만 덮는 커다란 털 어깨받이, 몸을 가로지르는 사슬, 털 테 높은 장화 — 한쪽이 크게 부푼 비대칭 실루엣', en: 'a fur-trimmed leather vest with one huge fur pauldron on a single shoulder, chains crossing the body and fur-topped tall boots — a lopsided, one-shouldered silhouette' },
    { key: 'veiled_oracle', ko: '베일 무녀형', kot: '머리 서클릿에서 바닥까지 겹겹이 드리운 옅은 베일, 그 아래 몸을 가리는 긴 예복 — 얼굴은 드러나고, 흐르는 베일이 실루엣', en: 'layered gauzy veils falling from a head circlet to the floor over an opaque floor-length gown, her face left clear — the flowing veils make the shape' },
    /* 2026-12-07 세계컷 확장 둘째 — 열둘 더(사용자 「실루엣을 많이 늘려줘」 — 꾸밈 · 마감 말고 옷 전체 모양: 재단 · 길이 · 부피 · 겹 · 여밈 · 갑옷 덮개. 후드 · 머릿수건 · 두건은 젖히거나 목에 — 머리 설계(헤어 · 앞머리 · 머리색)가 보이게, 같은 날 검토) */ { key: 'fencer', ko: '결투사형', kot: '가슴을 비스듬히 여미는 높은 깃의 펜싱 재킷과 엉덩이에서 짧게 퍼지는 페플럼, 몸에 붙는 바지와 접어 내린 허벅지 장화 — 좁고 날카로운 결투사의 실루엣', en: 'a high-collared fencing jacket closing diagonally across the chest, a short peplum flaring at the hips, slim breeches and cuffed thigh-high boots — a narrow, sharp duellist\'s silhouette' },
    { key: 'gladiatrix', ko: '검투사형', kot: '몸에 맞게 빚은 흉갑과 허벅지 중간까지 늘어진 가죽 띠 치마, 한쪽 팔만 덮은 마디 갑옷, 끈 정강이받이, 얼굴 뒤로 젖혀 쓴 볏 달린 투구 — 한쪽 팔만 무장한 투기장 실루엣', en: 'a moulded cuirass over a short skirt of hanging leather straps, one fully segmented armoured arm, strapped greaves and a crested helm tipped back off her face — a one-armed arena-fighter silhouette' },
    { key: 'necromancer', ko: '사령술사형', kot: '어깨 위로 젖혀 내린 깊은 후드(머리카락이 드러남)와 어깨를 덮는 갈비뼈 모양 뼈 망토, 아랫단이 긴 넝마 띠로 갈라져 바닥에 끌리는 겹 로브 — 후드를 젖힌 너덜너덜한 실루엣', en: 'a deep hood pushed back onto her shoulders, her hair uncovered, a ribbed bone mantle over the shoulders and a layered robe whose hem breaks into long ragged strips trailing on the ground — a tattered, hood-and-mantle silhouette' },
    { key: 'mermaid_gown', ko: '인어 꼬리 드레스형', kot: '무릎까지 몸에 붙다가 지느러미 같은 겹 자락으로 넓게 퍼지는 물고기 꼬리 드레스, 가리비 조개 어깨 장식 — 좁은 기둥 끝이 넓게 퍼지는 실루엣', en: 'a fitted gown hugging the body down to the knees, then flaring into a long fishtail train of layered fin-like panels, with scalloped shell shoulder pieces — a narrow column ending in a wide fishtail' },
    { key: 'circle_dancer', ko: '원무 무희형', kot: '짧게 몸에 맞는 볼레로와 돌 때마다 넓게 퍼지는 발목 길이의 겹 원형 치마, 손목에 묶은 긴 리본 — 작은 윗몸 아래 크게 도는 치마의 실루엣', en: 'a short fitted bolero over a full, tiered circle skirt to the ankles that swirls wide as she turns, with long ribbon streamers tied at the wrists — a small top over a wide, spinning skirt' },
    { key: 'poncho_wanderer', ko: '판초 방랑자형', kot: '후드를 등에 내린 무릎까지 오는 네모난 판초를 몸에 맞는 튜닉 위에 걸치고, 몸에 붙는 바지와 끈 장화 — 위가 넓고 네모나며 다리가 가는 실루엣', en: 'a broad, square-cut poncho falling to the knees, its hood down on her back, over a fitted tunic, slim leggings and tall laced boots — a wide, boxy shape above slim legs' },
    { key: 'musketeer', ko: '총사형', kot: '길게 휘어진 깃털이 달린 넓은 챙 모자와 더블릿 위의 짧은 문장 겉옷, 가슴을 가로지르는 칼띠, 입구가 넓게 벌어진 장화 — 큰 모자와 벌어진 장화목이 날씬한 몸을 감싸는 실루엣', en: 'a wide-brimmed hat with a sweeping plume, a short emblem tabard over a doublet, a baldric across the chest and wide bucket-top boots — a broad hat and flared boot tops framing a trim body' },
    { key: 'hanging_sleeves', ko: '늘어진 소매 귀부인형', kot: '허리선이 높은 드레스 위로 앞이 트인 겉드레스, 그 소매가 바닥까지 커튼처럼 늘어짐, 가는 보석 머리띠 — 팔에서 길게 떨어지는 소매 자락의 실루엣', en: 'a high-waisted gown under an open overgown whose huge hanging sleeves trail to the floor, with a slim jewelled fillet — long curtains of sleeve falling from the arms' },
    { key: 'petal_fae', ko: '꽃잎 요정형', kot: '엉덩이 높이에서 뒤집힌 튤립처럼 퍼지는 큰 꽃잎 겹 짧은 치마, 꽃잎 어깨 덮개와 꽃잎 깃, 몸에 붙는 바지, 꽃 화관 — 작게 피어오른 꽃 모양 실루엣', en: 'a short inverted-tulip skirt of large layered petals at the hips, petal-shaped shoulder caps and a petal collar over slim leggings, with a flower crown — a small, upturned-blossom silhouette' },
    { key: 'druid_antler', ko: '드루이드 뿔관형', kot: '가지 친 사슴뿔이 높이 솟은 머리 장식과 이끼 · 잎이 겹겹이 덮인 어깨 망토, 덩굴로 묶은 긴 감싸는 로브 — 머리 위 가지 뿔이 실루엣의 중심', en: 'a tall branching antler headdress, a layered mantle of moss and leaves over the shoulders and a long wrapped robe tied with vines — the branching antlers crown the shape' },
    { key: 'tiered_capelets', ko: '겹 어깨 케이프형', kot: '짧은 케이프 셋이 지붕처럼 층층이 겹친 어깨, 그 아래 발목까지 곧게 떨어지는 코트 드레스 — 계단처럼 넓은 어깨선 아래 좁은 기둥 실루엣', en: 'three short capelets stacked over the shoulders like a tiered roof, over a straight coat-dress falling to the ankles — a wide, stepped shoulder line over a narrow column' },
    { key: 'rogue_bandolier', ko: '도적 멜빵형', kot: '가슴을 엇갈려 지나는 탄띠 멜빵과 짧은 가죽 저킨, 한쪽 엉덩이와 다리만 감싸 늘어진 반쪽 치마, 몸에 붙는 바지, 목에 두른 반다나와 접어 내린 무릎 장화 — 날렵한 비대칭 도적 실루엣', en: 'a cropped leather jerkin with crossing bandoliers, a draped half-skirt wrapped over one hip and leg, slim trousers, a bandana tied around her neck and turned-down knee boots — a lean, asymmetric rogue\'s silhouette' }
  ];
  var MECHA_SILHOUETTES = [
    { key: 'slim_suit', ko: '슬림 보디슈트형', kot: '몸에 밀착한 날렵한 장갑, 어깨·팔·다리 장갑이 얇고 길어 몸의 곡선이 그대로 드러나는 형태', en: 'a sleek armored bodysuit — thin, long plates on the shoulders, arms and legs that follow her curves closely' },
    { key: 'heavy_assault', ko: '중장갑 강습형', kot: '두껍고 큼직한 어깨 장갑과 다리 장갑, 넓게 벌어진 상체 실루엣, 등과 다리의 큰 추진기 — 몸통은 몸에 맞게 잘록함', en: 'heavy assault bulk — big, thick shoulder and leg armor, a broad upper silhouette and large thrusters on the back and legs, while the torso stays fitted and the waist narrow' },
    { key: 'wing_binder', ko: '날개 바인더형', kot: '등 뒤에서 좌우 대칭으로 크게 펼쳐진 날개 모양 장갑판, 몸 장갑은 가볍게 — 날개가 실루엣의 중심', en: 'large wing-shaped binder plates spread symmetrically behind her back as the main shape, with light body armor' },
    { key: 'skirt_plate', ko: '장갑 치마형', kot: '허리에서 아래로 여러 장의 단단한 장갑판이 치마처럼 퍼지는 형태(천이 아니라 관절로 이어진 판), 다리는 판 사이로 드러남', en: 'several rigid jointed armor plates flaring from the waist like a skirt — plates, not cloth — with the legs showing between them' },
    { key: 'long_coat_plate', ko: '장갑 롱코트형', kot: '어깨에서 무릎 아래까지 내려오는 단단한 판으로 된 코트형 장갑(앞이 열려 안쪽 몸 장갑이 보임), 각진 칼라', en: 'a long coat made of rigid plates from the shoulders to below the knees, open at the front to show the body armor, with an angular collar' },
    { key: 'float_units', ko: '떠 있는 유닛형', kot: '몸 장갑은 가볍고, 몸 주위에 작은 방패·드론 유닛 여러 개가 대칭으로 떠 있음', en: 'light body armor with several small shield and drone units floating symmetrically around her' },
    { key: 'sub_arms', ko: '보조 팔형', kot: '등에서 뻗어 나온 한 쌍의 기계 보조 팔이 대칭으로 펼쳐짐, 그 끝에 방패나 도구 — 사람 팔은 두 개 그대로', en: 'a symmetrical pair of mechanical sub-arms reaching out from her back, ending in shields or tools — her own two human arms stay as they are' },
    { key: 'big_backpack', ko: '대형 등짐형', kot: '등에 메고 있는 큰 장비 유닛(탱크·포신·안테나)이 머리 위로 솟아 실루엣을 만듦, 몸 장갑은 중간 두께', en: 'a large equipment unit worn on the back (tanks, a cannon barrel or antennae) rising above her head as the main shape, with medium body armor' },
    { key: 'light_agile', ko: '경량 고기동형', kot: '최소한의 얇은 장갑, 종아리와 발목의 큰 추진기, 앞으로 기운 날렵한 실루엣', en: 'minimal thin armor with large thrusters at the calves and ankles — a light, fast, forward-leaning silhouette' },
    { key: 'halo_crown', ko: '후광·관형', kot: '머리 뒤의 큰 원형 후광 링과 높은 관 모양 머리 장갑, 길게 떨어지는 어깨 장식판 — 의식적이고 우아한 형태', en: 'a large ring halo behind her head and a tall crown-like head unit, with long hanging shoulder plates — a ceremonial, elegant shape' },
    { key: 'segmented_parts', ko: '장갑 분리형', kot: '장갑이 하나로 이어지지 않고 어깨·팔뚝·가슴·허리·허벅지·정강이에 따로 떨어진 조각으로 붙어 있음, 조각 사이로 몸에 붙는 어두운 이너 슈트가 보임', en: 'separate armor pieces rather than one shell — plates on the shoulders, forearms, chest, waist, thighs and shins, with a dark fitted inner suit showing between them' },
    { key: 'full_armor', ko: '전신 장갑형', kot: '목부터 발끝까지 장갑판이 빈틈 없이 이어진 완전 무장, 맨살은 얼굴과 노출 범위가 허락한 곳뿐, 판의 이음매와 관절이 촘촘히 보임', en: 'complete full-body armor with plates joined seamlessly from neck to feet — bare skin only on the face and where EXPOSURE allows, dense visible seams and joints' },
    { key: 'frame_exposed', ko: '골격 노출형', kot: '겉 장갑은 듬성듬성하고 그 아래 금속 골격·피스톤·케이블 같은 기계 뼈대가 드러남, 가볍고 정밀한 인상', en: 'sparse outer plates over an exposed mechanical skeleton of metal struts, pistons and cables — light and precise' },
    { key: 'power_limbs', ko: '대형 팔다리형', kot: '몸통은 날씬한데 팔뚝과 종아리 장갑만 크게 부푼 기계 팔다리(거대한 건틀릿과 부츠) — 대비가 실루엣의 중심', en: 'a slender torso with oversized mechanical forearms and lower legs — huge gauntlets and boots — the contrast is the main shape' },
    { key: 'knight_plate', ko: '기사 갑주형', kot: '중세 기사 판금을 닮은 메카 장갑 — 둥근 큰 어깨판, 가슴판, 허리 아래 겹친 판, 투구 대신 얼굴을 드러낸 머리 장식', en: 'mecha armor shaped like a medieval knight\'s plate — big rounded pauldrons, a breastplate, layered plates below the waist, a head ornament instead of a helmet so her face shows' },
    { key: 'cape_plates', ko: '망토판형', kot: '어깨 뒤에서 발목까지 길게 늘어진 여러 장의 단단한 장갑판이 망토처럼 펼쳐짐(천 아님, 관절로 이어진 판)', en: 'several long rigid jointed plates hanging from behind the shoulders to the ankles like a cape — plates, not cloth' },
    { key: 'tail_unit', ko: '꼬리 유닛형', kot: '허리 뒤에서 길게 뻗은 마디진 기계 꼬리 하나, 그 끝에 무장이나 장식 — 동물·전설 모티프와 잘 맞음', en: 'one long segmented mechanical tail reaching from the back of her waist, tipped with a weapon or ornament' },
    { key: 'hover_rings', ko: '부유 링형', kot: '허리와 발목 둘레에 몸에서 떨어져 떠 있는 고리 모양 장갑 링, 몸 장갑은 가볍게 — 떠 있는 링이 실루엣을 만듦', en: 'ring-shaped armor bands floating free around her waist and ankles, with light body armor — the floating rings make the shape' },
    /* 2026-11-29 세계컷 확장 — 여덟 더(사용자 「실루엣은 아까 위에 추천한거처럼」) */ { key: 'idol_stage', ko: '무대 아이돌 장갑형', kot: '프릴처럼 겹친 얇은 장갑판이 퍼지는 치마와 리본 모양 어깨판, 무대 조명 같은 발광선 — 화려하게 퍼지는 무대 의상 형태(천이 아니라 판)', en: 'stage-idol armor — thin plates layered like frills into a flared skirt, ribbon-shaped shoulder plates and stage-light glow lines; plates, not cloth' },
    { key: 'sode_plates', ko: '소데 어깨판형', kot: '겹친 판을 끈으로 엮은 크고 네모난 사무라이식 어깨판(소데)이 양어깨에, 허리 아래 겹판 장갑 — 넓고 네모난 어깨 실루엣', en: 'big square samurai-style shoulder guards (sode) of laced overlapping plates on both shoulders, with layered lamellar plates at the hips — a broad, square-shouldered silhouette' },
    { key: 'diving_armor', ko: '심해 내압형', kot: '둥글고 두툼한 내압 장갑판과 둥근 관절, 등에 붙은 둥근 탱크 — 몸통은 몸에 맞게 잘록하고 팔다리가 둥글게 부푼 형태', en: 'rounded deep-diving pressure armor — thick, bulbous plates with round joints and rounded tanks on the back, the torso still fitted and the waist narrow while the limbs swell' },
    { key: 'racing_suit', ko: '레이싱 공력형', kot: '몸에 붙는 매끈한 레이싱 장갑에 어깨 · 팔꿈치 · 종아리에서 뒤로 뻗은 공력 핀 — 뒤로 쓸린 날렵한 실루엣', en: 'sleek, close-fitting racing armor with aero fins sweeping back from the shoulders, elbows and calves — a swept-back, streamlined silhouette' },
    { key: 'sniper_cloak', ko: '저격 은폐형', kot: '후드 모양 머리 판에서 발목까지 좁은 장갑 조각이 술처럼 겹겹이 늘어진 은폐 덮개(판), 한쪽 눈 위 조준 바이저 — 길게 드리운 조각 실루엣', en: 'a camouflage mantle of many narrow hanging armor strips falling from a hooded head plate to the ankles, with a targeting visor over one eye — a long, tasselled silhouette of plates' },
    { key: 'shield_arm', ko: '거대 방패 팔형', kot: '한쪽 팔뚝을 따라 붙은 키만 한 거대 방패 장갑, 반대쪽은 가벼운 장갑 — 한쪽이 크게 막힌 비대칭 실루엣', en: 'a giant shield fused along one forearm, nearly as tall as she is, with light armor on the other side — a lopsided, walled-off silhouette' },
    { key: 'canopy_visor', ko: '유리 캐노피형', kot: '머리 위로 올린 투명 캐노피 바이저와 단단한 가슴 · 어깨판 위에 덧댄 투명 유리판, 그 속의 발광 회로 — 얼굴은 드러나고, 맑은 판이 실루엣을 만듦', en: 'a clear canopy visor raised above her head and transparent glass panels set over solid chest and shoulder plates, glowing circuitry inside — her face stays visible; the clear panels make the shape' },
    { key: 'ribbon_thrusters', ko: '빛 리본 추진형', kot: '허리와 발목의 작은 추진기에서 길게 흘러나오는 빛의 리본, 몸 장갑은 가볍게 — 흐르는 빛 리본이 실루엣을 만듦', en: 'small thrusters at the waist and ankles trailing long ribbons of light, with light body armor — the flowing light ribbons make the shape' },
    /* 2026-12-07 세계컷 확장 둘째 — 열둘 더(사용자 「실루엣을 많이 늘려줘」 — 꾸밈 · 마감 말고 옷 전체 모양: 재단 · 길이 · 부피 · 겹 · 여밈 · 갑옷 덮개. 후드 · 머릿수건 · 두건은 젖히거나 목에 — 머리 설계(헤어 · 앞머리 · 머리색)가 보이게, 같은 날 검토) */ { key: 'petal_bloom', ko: '꽃잎 개화형', kot: '어깨와 엉덩이에서 꽃잎 모양 장갑판이 여러 겹으로 바깥을 향해 벌어지고, 다리는 엉덩이 꽃잎 사이로 — 피어나는 꽃 실루엣', en: 'petal-shaped armor plates opening outward in several layers from her shoulders and hips like a blooming flower, her legs between the hip petals — a blossoming silhouette' },
    { key: 'faceted_stealth', ko: '다면 스텔스형', kot: '종이접기처럼 각진 낮고 평평한 판들로 된 무광 다면 장갑과 뾰족한 다면 머리 볏 — 각지게 깎인 실루엣', en: 'matte faceted stealth armor of low, flat angular panels folded like origami, with a pointed faceted head crest — a sharp, chiselled silhouette' },
    { key: 'hex_barrier', ko: '육각 방벽형', kot: '몸 둘레에 반쯤 열린 껍데기처럼 둘러선 빛나는 육각 에너지 판의 돔, 몸 장갑은 가볍게 — 둥근 방벽 껍데기가 실루엣을 만듦', en: 'a half-open dome of glowing hexagonal energy panels standing around her like a shell, with light body armor — the domed barrier makes the shape' },
    { key: 'jelly_bell', ko: '해파리 종형', kot: '어깨를 덮는 넓고 투명한 종 모양 덮개판과 그 가장자리에서 바닥까지 늘어진 빛나는 촉수 케이블 — 종 아래로 길게 드리운 실루엣', en: 'a wide translucent bell-shaped canopy plate over the shoulders with long glowing tendril cables falling from its rim to the ground — a bell above long, trailing strands' },
    { key: 'plate_gown', ko: '장갑 드레스형', kot: '몸에 맞는 판 상의 아래로 맞물린 장갑판이 바닥까지 종처럼 퍼지는 드레스 치마(천이 아니라 판) — 메카 무도회 드레스 실루엣', en: 'a fitted plated bodice above a floor-length bell skirt of interlocking armor plates — a mecha ball gown; plates, not cloth' },
    { key: 'cable_coil', ko: '케이블 감김형', kot: '가슴의 작은 코어에서 나온 굵은 동력 케이블이 팔 · 허리 · 다리를 나선으로 감아 내림, 몸 장갑은 가볍게 — 감긴 케이블이 실루엣을 만듦', en: 'thick power cables spiralling from a compact chest core around her arms, waist and legs, with light body armor — the coiled cables make the shape' },
    { key: 'carapace_shell', ko: '갑각 껍데기형', kot: '등에 붙은 둥근 딱정벌레 같은 갑각과 경첩으로 이어져 어깨 위로 반쯤 덮이는 껍데기 판 — 등이 둥글게 솟은 실루엣', en: 'a domed, beetle-like carapace on her back with hinged shell plates half-closing over her shoulders — a rounded, shelled silhouette' },
    { key: 'sleeve_plates', ko: '장갑 긴소매형', kot: '팔뚝에서 무릎까지 기모노 소매처럼 길게 늘어진 소매 장갑판, 몸은 몸에 맞는 판 장갑 — 팔 아래로 드리운 넓은 판의 실루엣', en: 'long hanging sleeve plates falling from the forearms to the knees like kimono sleeves, over fitted plated armor — wide plates draping from the arms' },
    { key: 'twin_binders', ko: '쌍 바인더 머리형', kot: '머리 장갑 양옆에서 무릎까지 늘어진 긴 바인더 판 한 쌍, 몸 장갑은 날씬하게 — 머리에서 떨어지는 두 줄기 판의 실루엣', en: 'a pair of long binder plates hanging from both sides of the head unit down to the knees, with slim body armor — two long plates falling from the head' },
    { key: 'antler_crest', ko: '뿔 볏 장갑형', kot: '머리 장갑에서 크게 가지 친 뿔 모양 볏과 같은 모양으로 가지 친 어깨 지느러미 — 머리 위로 가지가 뻗는 실루엣', en: 'a large branching antler-like crest rising from the head unit with matching branched fins on the shoulders — a branching, crowned silhouette' },
    { key: 'tabard_plate', ko: '장갑 휘장형', kot: '가슴에서 발목까지 앞으로 길게 늘어진 장갑판 한 장과 짧은 옆 장갑 — 앞으로 길게 떨어지는 판의 실루엣', en: 'one long armor plate hanging in front from the chest to the ankles like a tabard, with short side armor — a long front panel makes the shape' },
    { key: 'parka_plate', ko: '방한 파카 장갑형', kot: '머리 뒤에 내린 후드처럼 선 판 고리 깃(머리카락은 드러남)과 두툼한 판 소매의 부푼 방한 장갑 상의, 다리 장갑은 날씬하게 — 위가 크게 부푼 실루엣', en: 'bulky padded armor shaped like a parka — a raised plated collar ring behind her head like a lowered hood, her hair uncovered, and thick plated sleeves — over slim leg armor; full above, slim below' }
  ];
  /* 스팀펑크 실루엣(2026-11-09 원소 공방 몫 — 사용자 「삼국지처럼 세계컷 의상도 다양화 시켜서, 원소 특징에 맞게 분배 시켜줘」). 큰 덩어리 모양만, 세부는 그림이 정한다. 코르셋 말은 쓰지 않는다(노출 줄의 no corset) */
  var STEAMPUNK_SILHOUETTES = [
    { key: 'ironclad', ko: '리벳 철갑형', kot: '리벳 박힌 철판 흉갑과 큰 어깨판 아래로 뒤가 부푼 치마, 무거운 장화 — 단단한 기계 갑주의 실루엣', en: 'a riveted iron breastplate and broad pauldrons over a bustled skirt, heavy boots — a solid, armoured industrial shape' },
    { key: 'boiler_engineer', ko: '보일러 기술자형', kot: '두꺼운 가죽 작업 앞치마와 걷어 올린 소매, 공구 멜빵, 한 팔의 큰 장갑 — 현장 기술자의 실루엣', en: "a heavy leather work apron with rolled sleeves, a tool harness and one big gauntlet glove — a hands-on engineer's shape" },
    { key: 'aeronaut', ko: '비행선 조종사형', kot: '짧은 비행 재킷과 머리의 고글, 몸을 가로지르는 멜빵, 바람에 길게 날리는 스카프 — 하늘을 나는 실루엣', en: 'a cropped flight jacket, goggles on her head, crossing harness straps and a long scarf streaming in the wind — an airborne shape' },
    { key: 'ballroom_gown', ko: '빅토리아 무도회형', kot: '몸에 맞는 보디스와 뒤가 크게 부푼 긴 무도회 드레스, 긴 장갑 — 우아하게 퍼지는 실루엣', en: 'a fitted bodice and a long bustled ball gown sweeping out behind her, long gloves — an elegant, wide-trailing shape' },
    { key: 'top_hat_coat', ko: '연미복 발명가형', kot: '긴 연미복과 조끼, 작은 실크해트와 회중시계 줄 — 신사 발명가의 곧은 실루엣', en: "a long tailcoat over a waistcoat, a small silk top hat and a pocket-watch chain — a gentleman inventor's upright shape" },
    { key: 'officer_greatcoat', ko: '장교 외투형', kot: '놋쇠 단추가 두 줄인 무릎 아래 군용 외투와 견장, 높은 장화 — 각지고 권위 있는 실루엣', en: 'a double-breasted military greatcoat below the knee with brass buttons and epaulettes, tall boots — an angular, commanding shape' },
    { key: 'alchemist_coat', ko: '연금술사 코트형', kot: '약병 띠를 두른 긴 가죽 코트와 놋쇠 고글, 긴 장갑 — 신비로운 실험가의 실루엣', en: "a long leather coat with a bandolier of glass vials, brass goggles and long gloves — a mysterious experimenter's shape" },
    { key: 'clockwork_harness', ko: '태엽 장치형', kot: '등에 멘 태엽 · 톱니 장치와 몸에 맞는 조끼, 팔과 다리의 작은 놋쇠 부품 — 기계가 실루엣을 만드는 형태', en: 'a clockwork gear rig worn on her back over a fitted vest, small brass fittings on arms and legs — the machinery makes the shape' },
    { key: 'explorer', ko: '탐험가형', kot: '주머니 많은 탐험 재킷과 넓은 챙 모자, 비스듬한 가방, 끈 장화 — 먼 길을 가는 실루엣', en: "a many-pocketed expedition jacket, a wide-brimmed hat, a cross-body satchel and laced boots — a far-travelling explorer's shape" },
    { key: 'naval_officer', ko: '해군 장교형', kot: '짧은 해군 프록코트와 금 장식 띠, 모자, 바람에 날리는 허리 장식 — 항해자의 실루엣', en: "a short naval frock coat with gold braid, a captain's cap and a sash catching the wind — a seafarer's shape" },
    { key: 'mech_gauntlet', ko: '기계 팔 건틀릿형', kot: '한 팔을 덮는 큰 놋쇠 기계 건틀릿과 날렵한 몸 차림 — 크고 작은 대비가 실루엣의 중심', en: 'one large brass mechanical gauntlet covering a whole arm over an otherwise trim outfit — the contrast makes the shape' },
    { key: 'crinoline_cage', ko: '크리놀린 철테형', kot: '허리 아래 드러난 놋쇠 철테 크리놀린 틀과 그 위의 얇은 겉치마 — 새장처럼 퍼지는 실루엣', en: 'an open crinoline cage of brass hoops below the waist under a sheer overskirt — a birdcage-wide shape' },
    { key: 'stoker', ko: '화부형', kot: '소매 없는 작업 조끼와 두꺼운 가죽 장갑, 그을음 묻은 바지와 장화 — 불을 다루는 거친 실루엣', en: "a sleeveless work vest, thick leather gloves, soot-stained trousers and boots — a furnace stoker's rugged shape" },
    { key: 'botanist', ko: '온실 식물학자형', kot: '겹친 리넨 옷과 넓은 챙 모자, 유리병 허리띠, 덩굴 문양 — 부드럽게 자라는 실루엣', en: "layered linen with a wide-brimmed hat, a belt of glass specimen jars and vine motifs — a greenhouse botanist's soft shape" },
    /* 2026-11-29 세계컷 확장 — 여덟 더(사용자 「실루엣은 아까 위에 추천한거처럼」) */ { key: 'diving_suit', ko: '황동 잠수복형', kot: '어깨에 얹힌 리벳 박힌 황동 잠수 깃과 둥글게 누빈 캔버스 잠수복, 무거운 추 장화 — 둥글고 묵직한 실루엣', en: 'a riveted brass diving collar resting on the shoulders over a rounded, quilted canvas diving suit and weighted boots — a round, heavy shape' },
    { key: 'promenade_dress', ko: '산책 드레스형', kot: '어깨가 크게 부푼 양다리 소매(leg-of-mutton) 재킷과 뒤로 살짝 끌리는 좁은 산책 치마, 작은 기운 모자 — 어깨가 넓고 아래가 좁은 실루엣', en: 'a fitted walking jacket with huge leg-of-mutton sleeves over a narrow walking skirt with a short train, a small tilted hat — wide at the shoulders, narrow below' },
    { key: 'cycling_bloomers', ko: '자전거 블루머형', kot: '무릎 아래에서 모인 부푼 블루머 바지와 몸에 맞는 짧은 재킷, 각반과 납작한 밀짚 보터 모자 — 아래가 둥글게 부푼 활동적인 실루엣', en: 'puffed knickerbocker bloomers gathered below the knee, a fitted cropped jacket, gaiters and a flat straw boater — an active shape, puffed below' },
    { key: 'lineworker', ko: '전신 가설공형', kot: '어깨에 둘러 멘 구리 전선 뭉치와 등반용 안전 멜빵, 장화에 묶은 등반 쇠발톱, 짧은 작업 재킷 — 몸에 감긴 전선이 실루엣을 만듦', en: 'coils of copper wire slung over the shoulders, a climbing safety harness, climbing irons strapped to the boots and a short work jacket — the coiled wire makes the shape' },
    { key: 'automaton_doll', ko: '태엽 인형형', kot: '종처럼 짧게 퍼진 빳빳한 치마와 관절처럼 마디진 부푼 소매, 등 뒤로 크게 솟은 태엽 열쇠 — 인형 같은 실루엣', en: 'a stiff, doll-like dress with a short bell-shaped skirt, puffed sleeves divided like jointed segments and a large wind-up key standing out from her back — a clockwork-doll shape' },
    { key: 'balloon_skirt', ko: '열기구 치마형', kot: '열기구 풍선처럼 둥글게 부푼 짧은 후프 치마를 몸에 맞는 보디스에서 그물 끈이 받쳐 줌 — 둥근 풍선형 실루엣', en: 'a short hooped skirt swelling round like a hot-air balloon envelope, held by netting cords from a fitted bodice — a round balloon shape' },
    { key: 'astronomer_gown', ko: '천문학자 가운형', kot: '빳빳하게 선 높은 깃의 긴 학자 가운과 어깨 뒤로 솟은 황동 혼천의 고리 장치 — 길고 곧은 몸 뒤로 고리가 둘러선 실루엣', en: 'a long academic gown with a tall, stiff stand-up collar and a brass armillary ring rig rising behind her shoulders — a long, upright shape ringed from behind' },
    { key: 'miner_lamp', ko: '광부 등불형', kot: '황동 등이 달린 단단한 가죽 광부 모자와 덧댄 가죽 작업 재킷, 무릎 보호대와 넓은 공구 띠, 무거운 장화 — 다부진 갱도 일꾼의 실루엣', en: "a hard leather miner's helmet with a brass lamp, a padded leather work jacket, knee guards, a wide tool belt and heavy boots — a sturdy, underground worker's shape" },
    /* 2026-12-07 세계컷 확장 둘째 — 열둘 더(사용자 「실루엣을 많이 늘려줘」 — 꾸밈 · 마감 말고 옷 전체 모양: 재단 · 길이 · 부피 · 겹 · 여밈 · 갑옷 덮개. 후드 · 머릿수건 · 두건은 젖히거나 목에 — 머리 설계(헤어 · 앞머리 · 머리색)가 보이게, 같은 날 검토) */ { key: 'opera_diva', ko: '오페라 디바형', kot: '무릎까지 몸에 붙다가 바닥에서 나팔처럼 퍼지는 긴 이브닝 드레스, 팔꿈치 위까지 오는 오페라 장갑, 높은 깃털 머리 장식 — 키 크고 화려한 무대 실루엣', en: 'a long trumpet-skirted evening gown fitted to the knee and flaring to the floor, opera gloves above the elbow and a tall feathered headdress — a tall, glittering stage shape' },
    { key: 'inverness_cape', ko: '인버네스 탐정형', kot: '어깨에 겹친 짧은 케이프가 달린 긴 인버네스 코트와 사냥 모자, 장갑 — 케이프 어깨선의 곧고 날렵한 실루엣', en: 'a long Inverness coat with a layered shoulder cape, a deerstalker cap and gloves — a sharp, upright shape with a caped shoulder line' },
    { key: 'hussar_pelisse', ko: '경기병 펠리스형', kot: '끈 장식 짧은 경기병 재킷과 한쪽 어깨에 걸친 털 테 펠리스, 높은 털 모자, 짧게 퍼지는 치마와 높은 장화 — 한쪽 어깨에 걸친 날렵한 기병 실루엣', en: 'a short braided hussar jacket with a fur-trimmed pelisse slung over one shoulder, a tall fur busby, a short flared skirt and tall boots — a dashing, one-shouldered cavalry shape' },
    { key: 'coverall_mechanic', ko: '정비공 작업복형', kot: '윗부분을 내려 소매를 허리에 묶은 통짜 작업복과 몸에 맞는 속셔츠, 무거운 작업 장화 — 허리에 묶인 소매가 매듭진 통 실루엣', en: 'a one-piece belted mechanic\'s coverall with the top half rolled down and tied by its sleeves around the waist over a fitted undershirt, with heavy work boots — a knotted, all-in-one work shape' },
    { key: 'riding_habit', ko: '승마복형', kot: '베일이 늘어진 높은 승마 모자와 짧게 퍼지는 바스크의 몸에 맞는 승마 재킷, 한쪽을 걷어 올린 긴 비대칭 승마 치마와 높은 장화 — 위는 단정하고 아래가 비스듬히 긴 실루엣', en: 'a tall riding hat with a trailing veil, a fitted riding jacket with a short flared basque and a long, asymmetric riding skirt caught up on one side over tall boots — crisp above, long and slanted below' },
    { key: 'mourning_veil', ko: '상복 베일형', kot: '작은 모자에서 등 뒤로 치맛단까지 늘어진 긴 레이스 베일(얼굴 · 머리카락은 앞에서 드러남)과 높은 깃의 좁은 기둥 드레스, 몸에 맞는 구슬 장식 짧은 케이프 — 베일에 싸인 길고 가는 실루엣', en: 'a long lace veil falling from a small hat down her back to the hem, her face and hair uncovered, over a high-necked column gown and a short fitted beaded cape — a long, slender, veiled shape' },
    { key: 'sky_pirate', ko: '하늘 해적형', kot: '삼각 모자와 앞을 열어 입은 길게 퍼지는 그레이트코트, 끝자락이 늘어진 넓은 매듭 띠, 접어 내린 높은 장화 — 퍼지는 코트 자락의 활극 실루엣', en: 'a tricorne hat, a long flared greatcoat worn open, a wide knotted sash with hanging ends and tall cuffed boots — a swashbuckling, flared-coat shape' },
    { key: 'fortune_teller', ko: '점술사형', kot: '어깨에 매듭지어 두른 술 달린 숄과 겹겹의 층 치마, 뒷목에 낮게 묶어 앞머리 · 머리카락이 드러나는 머릿수건, 여러 줄로 늘어진 장신구 줄 — 숄과 층 치마가 둥글게 겹친 실루엣', en: 'a fringed shawl knotted over the shoulders, a full tiered skirt, a headscarf tied low at the nape with her hair loose in front, and hanging strands of trinkets — a rounded, layered shape of shawl and tiers' },
    { key: 'ornithopter_wings', ko: '날개 글라이더형', kot: '등에 멘 황동 살대 캔버스 글라이더 날개를 반쯤 펼치고, 몸에 맞는 비행복 — 펼친 날개가 실루엣의 중심', en: 'a pair of brass-ribbed canvas glider wings strapped to her back and held half-open, over a fitted flight suit — the wings make the shape' },
    { key: 'piston_legs', ko: '증기 다리 보조기형', kot: '엉덩이에서 발꿈치까지 이어진 황동 피스톤 다리 보조기와 짧은 주름 치마, 몸에 맞는 재킷 — 기계 다리가 실루엣을 만듦', en: 'brass piston-driven leg braces running from hip to heel under a short pleated skirt and a fitted jacket — the mechanical legs make the shape' },
    { key: 'pinafore_dress', ko: '앞치마 드레스형', kot: '어깨에 넓은 주름 장식이 선 긴 앞치마를 짧은 부푼 소매의 넓은 치마 드레스 위에 덧입음 — 넓은 어깨 주름과 퍼진 치마의 실루엣', en: 'a long ruffled pinafore apron with wide shoulder frills over a full-skirted day dress with short puffed sleeves — a frilled, full-skirted shape' },
    { key: 'sailor_middy', ko: '세일러 미디형', kot: '등 뒤로 넓게 떨어지는 네모난 세일러 깃과 매듭 스카프의 미디 블라우스, 종아리 길이 주름 치마, 납작한 챙 세일러 모자 — 넓은 깃과 주름 치마의 실루엣', en: 'a middy blouse with a wide square sailor collar falling over the back and a knotted neckerchief, a pleated mid-calf skirt and a flat-brimmed sailor hat — a broad-collared, pleated shape' }
  ];
  /* 의상 디테일(2026-11-29 세계컷 확장 — 사용자 「실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」). 실루엣 하나가 의상 전체를 정하던 것에 몸 부위 디테일 둘을 더한다.
     설계표 outfit_detail = ['<부위>.<열쇠>', '<부위>.<열쇠>'] — 1안은 look.worlds.<세계>.outfit_detail, 2안은 look.alt.worlds.<세계>.outfit_detail(그 사람 것만, 아래 층에 안 내려간다).
     둘은 다른 부위에서. 지시문은 실루엣 줄 뒤 한 줄(head) — 비면 아무것도 안 붙는다(그린 카드 1안 지시문 그대로).
     not = 그 실루엣과 부딪치는 디테일(그 실루엣이 이미 쥔 모양 · 그 부위가 없는 실루엣) — 부위 전체에 걸리는 것은 partNot. 노출은 노출 칸 하나가 정한다 — 디테일은 살을 더 드러내지 않는다(트임 · 맨살 · 비침 낱말 없음, tests/prompt-element.cjs).
     주민은 물건이 의상을 이끈다 — 주민 디테일은 작은 마감 부위(citizen: true — 소매 · 목선 · 허리 · 다리)에서만, 줄 머리도 「작은 장식 — 물건이 의상을 이끈다」(headCitizen) */
  var OUTFIT_DETAILS = {
    head: 'Costume details: ',
    headCitizen: 'Costume details (small accents only — her object still leads the costume): ',
    parts: [
      { key: 'sleeves', ko: '소매 · 팔', citizen: true }, { key: 'neckline', ko: '목선 · 깃', citizen: true }, { key: 'waist', ko: '허리 · 띠', citizen: true },
      { key: 'hem', ko: '아랫단 · 하체', citizen: false }, { key: 'shoulders', ko: '어깨', citizen: false }, { key: 'back', ko: '등', citizen: false },
      { key: 'headpiece', ko: '머리 장식', citizen: false }, { key: 'legs', ko: '다리 · 신발', citizen: true }
    ],
    partNot: {
      fantasy: { back: ['winged'], legs: ['mermaid_gown', 'musketeer'], shoulders: ['poncho_wanderer', 'tiered_capelets'], headpiece: ['musketeer', 'druid_antler', 'necromancer'], sleeves: ['hanging_sleeves'] },
      steampunk: { back: ['clockwork_harness', 'astronomer_gown', 'automaton_doll', 'ornithopter_wings'], hem: ['cycling_bloomers', 'lineworker', 'miner_lamp', 'stoker', 'diving_suit', 'coverall_mechanic', 'ornithopter_wings'], headpiece: ['opera_diva', 'hussar_pelisse', 'riding_habit', 'mourning_veil', 'sky_pirate'], legs: ['opera_diva', 'piston_legs'], shoulders: ['inverness_cape'], neckline: ['sailor_middy'] },
      mecha: { back: ['wing_binder', 'big_backpack', 'sub_arms', 'cape_plates', 'sniper_cloak', 'carapace_shell'], shoulders: ['jelly_bell'], hem: ['plate_gown'], legs: ['plate_gown'], sleeves: ['sleeve_plates'], headpiece: ['antler_crest'], neckline: ['parka_plate'] }
    },
    fantasy: {
      sleeves: [
        { key: 'bell', en: 'wide bell sleeves trailing past the wrists', ko: '손목 아래로 늘어지는 넓은 종 모양 소매', not: ['full_plate', 'dragon_scale', 'dark_spiked', 'valkyrie', 'beast_tamer', 'fencer', 'gladiatrix'] },
        { key: 'slashed_puff', en: 'puffed upper sleeves slashed to show a contrasting lining', ko: '안감이 보이게 트인 부푼 윗소매', not: ['full_plate', 'dragon_scale', 'dark_spiked', 'bard', 'gladiatrix'] },
        { key: 'laced_vambrace', en: 'long fitted sleeves laced over engraved vambraces', ko: '각인 팔 보호대 위로 끈으로 여민 긴 소매', not: ['full_plate', 'dragon_scale'] },
        { key: 'petal_cuffs', en: 'fitted sleeves ending in layered petal-shaped cuffs over the backs of the hands', ko: '손등을 덮는 꽃잎 모양 겹 소맷부리', not: ['full_plate', 'dragon_scale', 'dark_spiked'] },
        { key: 'chain_sleeves', en: 'sleeves of fine chainmail falling to the wrists', ko: '손목까지 내려오는 가는 사슬 소매', not: ['elven_leaf', 'veiled_oracle', 'mage_robe'] },
        { key: 'scale_arms', en: 'small overlapping scale plates running down the outer arms', ko: '팔 바깥을 따라 내려가는 작은 겹비늘판', not: ['dragon_scale'] },
        { key: 'ribbon_tied', en: 'sleeves gathered at the elbows with tied ribbons, falling in a soft flare', ko: '팔꿈치에서 리본으로 묶여 부드럽게 퍼지는 소매', not: ['full_plate', 'dragon_scale', 'dark_spiked', 'valkyrie', 'gladiatrix'] }
      ],
      neckline: [
        { key: 'high_gorget', en: 'a tall engraved gorget closing high under the chin', ko: '턱 밑까지 높이 닫히는 각인 목 갑옷', not: ['rune_sorceress', 'petal_fae'] },
        { key: 'ruff', en: 'a small pleated ruff collar', ko: '작게 주름 잡힌 러프 깃', not: ['rune_sorceress', 'dragon_scale', 'petal_fae'] },
        { key: 'cowl', en: 'a soft draped cowl collar falling in folds', ko: '주름지며 흘러내리는 부드러운 카울 깃', not: ['full_plate', 'dragon_scale', 'dark_spiked', 'rune_sorceress', 'fencer', 'poncho_wanderer', 'petal_fae', 'tiered_capelets'] },
        { key: 'jewel_collar', en: 'a stand collar edged with a row of small set stones', ko: '작은 보석이 한 줄 박힌 선 깃', not: [] },
        { key: 'folded_hood', en: 'a small hood lying folded on the shoulders like a collar', ko: '깃처럼 어깨 위에 접혀 놓인 작은 후드', not: ['ranger', 'witch_hat', 'rune_sorceress', 'necromancer', 'poncho_wanderer'] },
        { key: 'fur_ruff', en: 'a thick fur ruff around the neck', ko: '목둘레의 두툼한 털 깃', not: ['crown_regalia', 'beast_tamer', 'petal_fae'] },
        { key: 'leaf_collar', en: 'a collar of overlapping metal leaves', ko: '겹친 금속 잎사귀 깃', not: ['elven_leaf', 'petal_fae'] }
      ],
      waist: [
        { key: 'chain_belt', en: 'a low-slung chain belt hung with small charms', ko: '작은 장식이 달린 낮게 걸친 사슬 띠', not: [] },
        { key: 'wide_sash', en: 'a wide wrapped sash knotted at one hip with long tails', ko: '한쪽 골반에서 묶어 긴 끈을 늘어뜨린 넓은 띠', not: ['desert_nomad'] },
        { key: 'tasset_belt', en: 'a belt hung with two small tasset plates', ko: '작은 허리 판 두 장이 매달린 띠', not: ['veiled_oracle'] },
        { key: 'pouch_belt', en: 'a leather belt hung with small pouches', ko: '작은 주머니가 매달린 가죽 띠', not: ['crown_regalia', 'veiled_oracle', 'priestess'] },
        { key: 'cord_girdle', en: 'a braided cord girdle knotted at the front with tasselled ends', ko: '앞에서 매듭지어 술이 달린 땋은 끈 허리띠', not: [] },
        { key: 'plate_peplum', en: 'a short flared peplum of small plates at the waist', ko: '허리에서 짧게 퍼지는 작은 판 페플럼', not: ['veiled_oracle', 'elven_leaf', 'fencer'] }
      ],
      hem: [
        { key: 'scalloped', en: 'a hem cut into deep scallops', ko: '깊은 물결 모양으로 자른 아랫단', not: ['bard', 'desert_nomad', 'beast_tamer', 'gladiatrix', 'necromancer', 'mermaid_gown', 'petal_fae', 'rogue_bandolier'] },
        { key: 'tiers', en: 'a hem falling in three layered tiers', ko: '세 겹으로 층져 떨어지는 아랫단', not: ['bard', 'desert_nomad', 'beast_tamer', 'split_tabard', 'fencer', 'gladiatrix', 'necromancer', 'mermaid_gown', 'circle_dancer', 'poncho_wanderer', 'petal_fae', 'rogue_bandolier'] },
        { key: 'embroidered_border', en: 'a deep embroidered border along the hem', ko: '아랫단을 따라 넓게 수놓인 띠', not: [] },
        { key: 'dagged', en: 'a dagged hem cut into pointed tongues', ko: '뾰족한 혀 모양으로 자른 대그드 아랫단', not: ['dark_spiked', 'full_plate', 'necromancer', 'mermaid_gown', 'petal_fae'] },
        { key: 'train', en: 'a long train trailing behind the hem', ko: '아랫단 뒤로 길게 끌리는 자락', not: ['valkyrie', 'ranger', 'bard', 'beast_tamer', 'wild_warrior', 'desert_nomad', 'full_plate', 'fencer', 'gladiatrix', 'necromancer', 'mermaid_gown', 'circle_dancer', 'poncho_wanderer', 'musketeer', 'petal_fae', 'rogue_bandolier'] },
        { key: 'plated_hem', en: 'small metal plates riveted along the hem', ko: '아랫단을 따라 박힌 작은 금속판', not: ['veiled_oracle', 'necromancer', 'circle_dancer', 'druid_antler'] },
        { key: 'fur_hem', en: 'a fur-trimmed hem', ko: '털로 테를 두른 아랫단', not: ['elven_leaf', 'veiled_oracle', 'mermaid_gown'] }
      ],
      shoulders: [
        { key: 'big_pauldrons', en: 'oversized layered pauldrons', ko: '겹겹의 커다란 어깨판', not: ['elven_leaf', 'veiled_oracle', 'priestess', 'mage_robe', 'beast_tamer', 'necromancer', 'mermaid_gown', 'circle_dancer', 'hanging_sleeves', 'petal_fae', 'druid_antler', 'rogue_bandolier'] },
        { key: 'capelet', en: 'a short capelet over the shoulders', ko: '어깨를 덮는 짧은 케이프', not: ['paladin_cape', 'winged', 'crown_regalia', 'bard', 'witch_hat', 'mage_robe', 'necromancer', 'musketeer'] },
        { key: 'epaulettes', en: 'gold-fringed epaulettes', ko: '금 술이 달린 견장', not: ['noble_coat', 'wild_warrior', 'petal_fae', 'druid_antler'] },
        { key: 'feather_pauldrons', en: 'pauldrons edged with a fan of metal feathers', ko: '금속 깃털 부채로 테를 두른 어깨판', not: ['winged', 'valkyrie'] },
        { key: 'puffed_caps', en: 'small puffed sleeve caps at the shoulders', ko: '어깨의 작은 부푼 소매 머리', not: ['full_plate', 'dragon_scale', 'dark_spiked', 'bard', 'gladiatrix'] },
        { key: 'shoulder_spikes', en: 'short spikes along the shoulder plates', ko: '어깨판을 따라 돋은 짧은 가시', not: ['dark_spiked', 'elven_leaf', 'veiled_oracle', 'priestess', 'mermaid_gown', 'circle_dancer', 'hanging_sleeves', 'petal_fae', 'druid_antler'] }
      ],
      back: [
        { key: 'long_cape', en: 'a long cape to the ankles', ko: '발목까지 내려오는 긴 망토', not: ['paladin_cape', 'crown_regalia', 'dark_spiked', 'witch_hat', 'bard', 'split_tabard', 'veiled_oracle', 'poncho_wanderer', 'tiered_capelets'] },
        { key: 'deep_hood', en: 'a deep hood hanging down the back', ko: '등에 늘어진 깊은 후드', not: ['ranger', 'witch_hat', 'rune_sorceress', 'necromancer', 'poncho_wanderer'] },
        { key: 'crossed_straps', en: 'leather straps crossing the back in an X', ko: 'X 자로 등을 가로지르는 가죽 끈', not: ['veiled_oracle', 'priestess', 'rogue_bandolier'] },
        { key: 'back_bow', en: 'a large ribbon bow at the small of the back with long tails', ko: '허리 뒤의 커다란 리본 매듭과 긴 끈', not: ['full_plate', 'dragon_scale', 'dark_spiked'] },
        { key: 'folded_wings', en: 'a pair of small folded wing ornaments between the shoulder blades', ko: '견갑골 사이의 접힌 작은 날개 장식', not: ['valkyrie'] },
        { key: 'banner', en: 'a narrow heraldic banner rising from the back', ko: '등 뒤로 솟은 좁은 문장 깃발', not: ['witch_hat', 'veiled_oracle', 'crown_regalia', 'poncho_wanderer'] }
      ],
      headpiece: [
        { key: 'drop_circlet', en: 'a thin circlet with a single drop gem on the brow', ko: '이마에 보석 하나가 늘어진 가는 서클릿', not: ['crown_regalia', 'witch_hat', 'valkyrie', 'veiled_oracle', 'elven_leaf', 'priestess', 'gladiatrix', 'hanging_sleeves', 'petal_fae', 'rogue_bandolier'] },
        { key: 'horn_tiara', en: 'a tiara of small curved horns', ko: '작게 휜 뿔로 된 티아라', not: ['dragon_scale', 'crown_regalia', 'witch_hat', 'valkyrie', 'priestess', 'gladiatrix', 'petal_fae', 'rogue_bandolier'] },
        { key: 'flower_wreath', en: 'a wreath of metal flowers woven into her hair', ko: '머리에 엮은 금속 꽃 화관', not: ['crown_regalia', 'witch_hat', 'valkyrie', 'gladiatrix', 'petal_fae', 'rogue_bandolier'] },
        { key: 'hair_chains', en: 'fine chains with small charms threaded through her hair', ko: '머리카락 사이로 늘어뜨린 작은 장식의 가는 사슬', not: [] },
        { key: 'jewel_comb', en: 'one tall jewelled comb set at the side of her head', ko: '머리 옆에 꽂은 높은 보석 빗', not: ['witch_hat', 'valkyrie', 'gladiatrix', 'petal_fae', 'rogue_bandolier'] },
        { key: 'feather_pins', en: 'two long feathers pinned behind one ear', ko: '한쪽 귀 뒤에 꽂은 긴 깃털 두 개', not: ['winged'] }
      ],
      legs: [
        { key: 'greaves', en: 'engraved knee-high greaves', ko: '무릎까지 오는 각인 정강이 갑옷', not: ['valkyrie', 'veiled_oracle', 'priestess', 'mage_robe', 'rune_sorceress', 'gladiatrix', 'circle_dancer', 'hanging_sleeves', 'petal_fae'] },
        { key: 'thigh_boots', en: 'thigh-high laced leather boots', ko: '허벅지까지 끈으로 묶은 가죽 장화', not: ['veiled_oracle', 'priestess', 'mage_robe', 'rune_sorceress', 'gown_armor', 'full_plate', 'fencer', 'circle_dancer', 'hanging_sleeves'] },
        { key: 'cuffed_boots', en: 'soft boots folded down into wide cuffs', ko: '넓게 접어 내린 부드러운 장화', not: ['full_plate', 'dragon_scale', 'fencer', 'rogue_bandolier'] },
        { key: 'sabatons', en: 'pointed plate sabatons', ko: '뾰족한 판금 발 갑옷', not: ['elven_leaf', 'veiled_oracle', 'desert_nomad', 'bard', 'circle_dancer', 'hanging_sleeves', 'petal_fae'] },
        { key: 'shin_wraps', en: 'cloth wraps bound criss-cross from ankle to knee', ko: '발목에서 무릎까지 엇갈려 감은 천 감발', not: ['full_plate', 'dragon_scale', 'veiled_oracle', 'priestess', 'mage_robe', 'rune_sorceress', 'gown_armor', 'hanging_sleeves'] },
        { key: 'chime_anklets', en: 'anklets of small chimes over soft slippers', ko: '부드러운 신 위의 작은 방울 발찌', not: ['full_plate', 'dragon_scale', 'dark_spiked', 'paladin_cape'] }
      ]
    },
    steampunk: {
      sleeves: [
        { key: 'leg_mutton', en: 'leg-of-mutton sleeves puffed at the shoulder and tight at the forearm', ko: '어깨가 부풀고 팔뚝은 붙는 양다리 소매', not: ['promenade_dress', 'stoker', 'diving_suit', 'opera_diva', 'coverall_mechanic'] },
        { key: 'sleeve_garters', en: 'sleeves gathered above the elbows with brass sleeve garters', ko: '팔꿈치 위를 황동 소매 고리로 잡은 소매', not: ['stoker', 'diving_suit', 'opera_diva'] },
        { key: 'lace_cuffs', en: 'long sleeves ending in deep lace cuffs', ko: '깊은 레이스 소맷부리의 긴 소매', not: ['stoker', 'diving_suit', 'miner_lamp', 'coverall_mechanic'] },
        { key: 'buckled_bracers', en: 'leather bracers buckled over the sleeves', ko: '소매 위로 버클을 채운 가죽 팔 보호대', not: ['mech_gauntlet', 'ballroom_gown', 'opera_diva'] },
        { key: 'gear_cuffs', en: 'cuffs fastened with small brass gear buttons', ko: '작은 황동 톱니 단추로 여민 소맷부리', not: [] },
        { key: 'over_puffs', en: 'short puffed oversleeves over fitted long sleeves', ko: '몸에 맞는 긴 소매 위의 짧고 부푼 겉소매', not: ['automaton_doll', 'promenade_dress', 'stoker', 'opera_diva', 'coverall_mechanic'] },
        { key: 'opera_gloves', en: 'long leather gloves reaching over the elbows', ko: '팔꿈치 위까지 오는 긴 가죽 장갑', not: ['mech_gauntlet', 'ballroom_gown', 'alchemist_coat', 'opera_diva', 'coverall_mechanic'] }
      ],
      neckline: [
        { key: 'lace_cameo', en: 'a high lace collar fastened with a cameo brooch', ko: '카메오 브로치로 여민 높은 레이스 깃', not: ['diving_suit', 'astronomer_gown', 'coverall_mechanic'] },
        { key: 'cravat', en: 'a ruffled cravat at the throat', ko: '목에 맨 주름 크라바트', not: ['diving_suit', 'coverall_mechanic'] },
        { key: 'wing_collar', en: 'a stiff wing collar with a narrow bow tie', ko: '빳빳한 윙 칼라와 가는 나비넥타이', not: ['diving_suit', 'astronomer_gown', 'coverall_mechanic'] },
        { key: 'sailor_collar', en: 'a square sailor collar', ko: '네모난 세일러 깃', not: ['naval_officer', 'diving_suit', 'mourning_veil'] },
        { key: 'goggle_collar', en: 'brass goggles resting on a buttoned stand collar', ko: '단추 채운 선 깃 위에 걸친 황동 고글', not: ['aeronaut', 'alchemist_coat', 'mourning_veil'] },
        { key: 'jabot', en: 'a pleated jabot spilling down the front', ko: '앞으로 흘러내리는 주름 자보', not: ['diving_suit', 'stoker', 'coverall_mechanic'] }
      ],
      waist: [
        { key: 'instrument_belt', en: 'a wide belt hung with tiny brass instruments', ko: '작은 황동 기구가 매달린 넓은 띠', not: ['boiler_engineer', 'miner_lamp', 'opera_diva'] },
        { key: 'watch_chains', en: 'several watch chains looped across the waist', ko: '허리를 가로질러 늘어진 회중시계 줄 여럿', not: ['top_hat_coat'] },
        { key: 'vial_belt', en: 'a belt of small stoppered glass vials', ko: '마개 막은 작은 유리병을 꽂은 띠', not: ['alchemist_coat', 'botanist', 'opera_diva'] },
        { key: 'peplum', en: 'a short peplum flaring below a fitted waistcoat', ko: '몸에 맞는 조끼 아래 짧게 퍼지는 페플럼', not: ['diving_suit', 'stoker', 'coverall_mechanic', 'sky_pirate', 'pinafore_dress'] },
        { key: 'twin_buckles', en: 'a broad leather belt closed with two brass buckles', ko: '황동 버클 두 개로 여민 넓은 가죽 띠', not: [] },
        { key: 'chatelaine', en: 'a chatelaine of small keys and tiny tools hanging at one hip', ko: '한쪽 골반에 작은 열쇠와 도구를 매단 샤틀렌', not: ['lineworker'] }
      ],
      hem: [
        { key: 'bustle_bow', en: 'a large bow at the back of the bustle', ko: '버슬 뒤의 커다란 리본', not: ['balloon_skirt', 'crinoline_cage', 'hussar_pelisse', 'riding_habit', 'sky_pirate'] },
        { key: 'flounce', en: 'a pleated flounce at the hem', ko: '아랫단의 주름 플라운스', not: [] },
        { key: 'hitched_overskirt', en: 'an overskirt hitched up at one side with a brass clip over the underskirt', ko: '한쪽을 황동 집게로 걷어 올린 겉치마와 그 아래 속치마', not: ['balloon_skirt', 'automaton_doll', 'riding_habit'] },
        { key: 'cog_border', en: 'a hem edged with a band of small brass cogs', ko: '작은 황동 톱니 띠로 테를 두른 아랫단', not: [] },
        { key: 'ruffle_tiers', en: 'a hem of tiered ruffles', ko: '층층의 주름 장식 아랫단', not: ['officer_greatcoat', 'fortune_teller'] },
        { key: 'coat_tails', en: 'long split coat tails behind', ko: '뒤로 길게 갈라진 코트 꼬리', not: ['top_hat_coat', 'ballroom_gown', 'crinoline_cage', 'balloon_skirt', 'opera_diva', 'hussar_pelisse', 'riding_habit', 'sky_pirate', 'fortune_teller'] }
      ],
      shoulders: [
        { key: 'brass_epaulettes', en: 'brass-fringed epaulettes', ko: '황동 술 견장', not: ['officer_greatcoat', 'naval_officer', 'hussar_pelisse', 'fortune_teller', 'pinafore_dress'] },
        { key: 'pipe_pauldron', en: 'a single brass pauldron fitted with a small steam pipe', ko: '작은 증기관이 달린 황동 어깨판 하나', not: ['ironclad', 'mech_gauntlet', 'hussar_pelisse', 'mourning_veil', 'fortune_teller', 'pinafore_dress', 'sailor_middy'] },
        { key: 'puffed_heads', en: 'gathered, puffed shoulder heads', ko: '주름 잡아 부푼 어깨 머리', not: ['promenade_dress', 'diving_suit', 'stoker', 'hussar_pelisse', 'pinafore_dress'] },
        { key: 'shoulder_harness', en: 'leather harness straps over both shoulders', ko: '양어깨를 지나는 가죽 멜빵', not: ['aeronaut', 'lineworker', 'boiler_engineer', 'hussar_pelisse', 'mourning_veil', 'fortune_teller', 'ornithopter_wings', 'pinafore_dress'] },
        { key: 'gear_brooches', en: 'brass gear brooches pinned on both shoulders', ko: '양어깨에 꽂은 황동 톱니 브로치', not: [] },
        { key: 'gauge_shoulder', en: 'a small pressure gauge set on one shoulder', ko: '한쪽 어깨에 박힌 작은 압력계', not: ['diving_suit', 'mourning_veil'] }
      ],
      back: [
        { key: 'wind_key', en: 'a small wind-up key at the back', ko: '등의 작은 태엽 열쇠', not: [] },
        { key: 'satchel', en: 'a leather satchel slung across the back', ko: '등에 비스듬히 멘 가죽 가방', not: ['explorer'] },
        { key: 'steam_tank', en: 'a small brass steam tank on the back', ko: '등의 작은 황동 증기 탱크', not: ['diving_suit', 'inverness_cape', 'mourning_veil', 'sailor_middy'] },
        { key: 'back_bow', en: 'a large ribbon bow at the small of the back', ko: '허리 뒤의 커다란 리본', not: ['stoker', 'miner_lamp', 'inverness_cape', 'pinafore_dress'] },
        { key: 'box_pleat', en: 'a deep box pleat down the back of the coat', ko: '코트 등판의 깊은 맞주름', not: ['ballroom_gown', 'balloon_skirt', 'stoker'] },
        { key: 'glider_fins', en: 'folded copper fins on the back like a small glider', ko: '작은 글라이더처럼 등에 접힌 구리 날개', not: ['aeronaut', 'inverness_cape', 'mourning_veil', 'sailor_middy'] }
      ],
      headpiece: [
        { key: 'mini_top_hat', en: 'a tiny tilted top hat with a short veil', ko: '짧은 베일이 달린 작게 기운 실크해트', not: ['top_hat_coat', 'promenade_dress', 'miner_lamp', 'explorer', 'naval_officer', 'cycling_bloomers', 'botanist', 'inverness_cape', 'coverall_mechanic', 'fortune_teller', 'sailor_middy'] },
        { key: 'forehead_goggles', en: 'brass goggles pushed up on the forehead', ko: '이마 위로 올려 쓴 황동 고글', not: ['aeronaut', 'alchemist_coat', 'miner_lamp', 'inverness_cape'] },
        { key: 'fascinator', en: 'a feathered fascinator set with a small gear', ko: '작은 톱니를 박은 깃털 패시네이터', not: ['miner_lamp', 'explorer', 'naval_officer', 'inverness_cape', 'coverall_mechanic', 'fortune_teller', 'sailor_middy'] },
        { key: 'ribbon_band', en: 'a narrow lace headband tied with a ribbon', ko: '리본으로 묶은 가는 레이스 머리띠', not: ['miner_lamp', 'inverness_cape'] },
        { key: 'monocle', en: 'a brass monocle on a fine chain', ko: '가는 줄에 달린 황동 외알 안경', not: [] },
        { key: 'cog_circlet', en: 'a slim brass headband ringed with cogs', ko: '톱니를 두른 가는 황동 머리띠', not: ['miner_lamp', 'top_hat_coat', 'inverness_cape', 'fortune_teller', 'sailor_middy'] }
      ],
      legs: [
        { key: 'spats', en: 'buttoned spats over the shoes', ko: '신 위로 단추를 채운 스패츠', not: ['cycling_bloomers', 'diving_suit', 'coverall_mechanic'] },
        { key: 'striped_stockings', en: 'striped stockings under buckled boots', ko: '버클 장화 아래 줄무늬 스타킹', not: ['diving_suit', 'miner_lamp', 'coverall_mechanic'] },
        { key: 'hook_boots', en: 'knee-high laced boots with brass hooks', ko: '황동 고리로 묶는 무릎 장화', not: ['diving_suit'] },
        { key: 'gear_ankle', en: 'heeled ankle boots with gear clasps', ko: '톱니 걸쇠의 굽 앵클부츠', not: ['diving_suit', 'miner_lamp', 'stoker'] },
        { key: 'rivet_shins', en: 'riveted shin guards', ko: '리벳 박힌 정강이 보호대', not: ['ballroom_gown', 'crinoline_cage'] },
        { key: 'piston_heels', en: 'boots with small piston heels', ko: '작은 피스톤 굽 장화', not: ['diving_suit'] }
      ]
    },
    mecha: {
      sleeves: [
        { key: 'forearm_fins', en: 'slim fin blades along the outer forearms', ko: '팔뚝 바깥을 따라 붙은 가는 지느러미 날', not: ['power_limbs', 'shield_arm'] },
        { key: 'telescoping_bracers', en: 'layered, telescoping bracer plates', ko: '겹쳐 늘어나는 팔 보호 판', not: ['power_limbs', 'parka_plate'] },
        { key: 'arm_rings', en: 'glowing rings around the upper arms', ko: '윗팔을 두른 발광 고리', not: [] },
        { key: 'arm_cables', en: 'bundled cables running down the arms into the gauntlets', ko: '팔을 따라 건틀릿으로 이어지는 케이블 다발', not: ['frame_exposed', 'cable_coil'] },
        { key: 'hex_arms', en: 'fine hexagonal plating over the arms', ko: '팔을 덮은 가는 육각 장갑', not: ['hex_barrier'] },
        { key: 'long_fingertips', en: 'gauntlets with long armored fingertips', ko: '끝이 긴 장갑 손끝의 건틀릿', not: ['power_limbs', 'shield_arm'] }
      ],
      neckline: [
        { key: 'jaw_collar', en: 'a tall angular collar plate framing the jaw', ko: '턱을 감싸는 높고 각진 칼라 판', not: ['long_coat_plate', 'sniper_cloak'] },
        { key: 'neck_ring', en: 'a glowing ring collar around the neck', ko: '목을 두른 발광 고리 칼라', not: [] },
        { key: 'vent_collar', en: 'a collar lined with small heat vents', ko: '작은 방열구가 늘어선 칼라', not: [] },
        { key: 'throat_core', en: 'a small round glowing core at the base of the throat', ko: '목 아래의 작고 둥근 발광 코어', not: [] },
        { key: 'light_scarf', en: 'a scarf of light streaming from the collar', ko: '칼라에서 흘러나오는 빛의 스카프', not: ['ribbon_thrusters'] },
        { key: 'segmented_gorget', en: 'a layered, segmented gorget', ko: '마디진 겹 목 장갑', not: ['knight_plate'] }
      ],
      waist: [
        { key: 'ring_belt', en: 'a ring belt of slowly turning glowing segments', ko: '빛나는 마디가 천천히 도는 고리 허리띠', not: ['hover_rings'] },
        { key: 'utility_pods', en: 'small armored pods clipped around the waist', ko: '허리에 두른 작은 장갑 포드', not: [] },
        { key: 'cable_sash', en: 'a sash of braided cable knotted at one hip', ko: '한쪽 골반에서 매듭지은 꼰 케이블 띠', not: ['cable_coil'] },
        { key: 'hip_thrusters', en: 'small vector thrusters set at the hips', ko: '골반의 작은 방향 추진기', not: ['ribbon_thrusters', 'light_agile'] },
        { key: 'tassets', en: 'segmented tasset plates hanging from the belt', ko: '허리띠에서 늘어진 마디 판', not: ['skirt_plate', 'sode_plates', 'idol_stage', 'petal_bloom', 'plate_gown', 'tabard_plate'] },
        { key: 'hex_buckle', en: 'a large hexagonal buckle plate', ko: '커다란 육각 버클 판', not: [] }
      ],
      hem: [
        { key: 'tail_plates', en: 'two long tail plates hanging behind the hips', ko: '골반 뒤로 늘어진 긴 꼬리 판 두 장', not: ['tail_unit', 'cape_plates', 'long_coat_plate', 'sniper_cloak', 'petal_bloom', 'jelly_bell'] },
        { key: 'flared_hips', en: 'layered hip armor flaring outward', ko: '바깥으로 퍼지는 겹 골반 장갑', not: ['skirt_plate', 'idol_stage', 'sode_plates', 'petal_bloom', 'tabard_plate'] },
        { key: 'glow_hem', en: 'a line of glowing light along the lower plate edges', ko: '아래 판 가장자리를 따라 빛나는 선', not: [] },
        { key: 'pleat_plates', en: 'a short pleated skirt of narrow plates', ko: '좁은 판으로 된 짧은 주름 치마', not: ['skirt_plate', 'idol_stage', 'long_coat_plate', 'petal_bloom', 'tabard_plate'] },
        { key: 'side_panel', en: 'one long armored side panel over a single hip', ko: '한쪽 골반을 덮는 긴 장갑 옆판', not: ['shield_arm', 'tabard_plate'] },
        { key: 'hip_shields', en: 'two small shields floating beside the hips', ko: '골반 옆에 떠 있는 작은 방패 둘', not: ['float_units', 'hover_rings', 'hex_barrier'] }
      ],
      shoulders: [
        { key: 'binder_fins', en: 'small binder fins on the shoulders', ko: '어깨의 작은 바인더 지느러미', not: ['wing_binder', 'carapace_shell'] },
        { key: 'antenna_spines', en: 'thin antenna spines rising from the shoulders', ko: '어깨에서 솟은 가는 안테나 가시', not: ['big_backpack', 'antler_crest'] },
        { key: 'round_pauldrons', en: 'big rounded pauldrons', ko: '크고 둥근 어깨판', not: ['knight_plate', 'heavy_assault', 'sode_plates', 'slim_suit', 'racing_suit', 'petal_bloom', 'faceted_stealth', 'carapace_shell'] },
        { key: 'running_lights', en: 'shoulder plates edged with running lights', ko: '흐르는 빛이 테를 두른 어깨판', not: [] },
        { key: 'fan_plates', en: 'shoulder plates stacked like an open fan', ko: '부채처럼 겹친 어깨판', not: ['sode_plates', 'halo_crown', 'petal_bloom', 'carapace_shell'] },
        { key: 'sensor_pods', en: 'small sensor pods on the shoulders', ko: '어깨의 작은 센서 포드', not: [] }
      ],
      back: [
        { key: 'back_halo', en: 'a thin ring halo hovering behind the back', ko: '등 뒤에 떠 있는 가는 고리 후광', not: ['halo_crown', 'hex_barrier'] },
        { key: 'spine_fins', en: 'a row of small fins down the spine', ko: '등뼈를 따라 늘어선 작은 지느러미', not: ['diving_armor'] },
        { key: 'cable_train', en: 'cables trailing from the back like a short train', ko: '짧은 자락처럼 등에서 끌리는 케이블', not: ['tail_unit', 'jelly_bell', 'cable_coil'] },
        { key: 'light_wings', en: 'thin folded wings of light', ko: '접힌 얇은 빛 날개', not: ['ribbon_thrusters', 'jelly_bell'] },
        { key: 'reactor_pack', en: 'a small round reactor pack between the shoulder blades', ko: '견갑골 사이의 작고 둥근 반응로', not: ['diving_armor'] },
        { key: 'vent_ribbons', en: 'two exhaust ribbons streaming from the back', ko: '등에서 흘러나오는 두 줄 배기 리본', not: ['ribbon_thrusters', 'light_agile'] }
      ],
      headpiece: [
        { key: 'ear_fins', en: 'sensor fins sweeping back from the ears', ko: '귀에서 뒤로 뻗은 센서 지느러미', not: ['twin_binders'] },
        { key: 'visor_band', en: 'a thin transparent visor band across the brow', ko: '이마를 가로지르는 얇은 투명 바이저', not: ['canopy_visor', 'sniper_cloak'] },
        { key: 'crest_fin', en: 'a tall crest fin on top of the head', ko: '머리 위의 높은 볏 지느러미', not: ['halo_crown', 'sniper_cloak', 'faceted_stealth'] },
        { key: 'comm_units', en: 'rounded comm units over the ears', ko: '귀를 덮는 둥근 통신 유닛', not: ['twin_binders'] },
        { key: 'horn_antennae', en: 'two horn-like antennae', ko: '뿔처럼 솟은 두 안테나', not: ['halo_crown', 'sniper_cloak'] },
        { key: 'glow_clips', en: 'glowing clip plates set along her hair', ko: '머리를 따라 꽂힌 발광 클립 판', not: [] }
      ],
      legs: [
        { key: 'heel_thrusters', en: 'small thrusters at the heels', ko: '발뒤꿈치의 작은 추진기', not: ['light_agile', 'ribbon_thrusters'] },
        { key: 'knee_spikes', en: 'pointed knee guards', ko: '뾰족한 무릎 보호대', not: [] },
        { key: 'stilt_heels', en: 'tall armored heels like stilts', ko: '죽마처럼 높은 장갑 굽', not: ['power_limbs', 'diving_armor'] },
        { key: 'calf_fins', en: 'fins on the calves', ko: '종아리의 지느러미', not: ['racing_suit'] },
        { key: 'leg_lines', en: 'glow lines running down the legs', ko: '다리를 따라 흐르는 발광선', not: [] },
        { key: 'mag_boots', en: 'heavy magnetic boots with clamps', ko: '집게 달린 묵직한 자석 부츠', not: ['power_limbs', 'light_agile'] }
      ]
    }
  };
  var SILHOUETTE_HEAD = { fantasy: 'OUTFIT SILHOUETTE: ', steampunk: 'OUTFIT SILHOUETTE: ', mecha: 'MECHA SILHOUETTE: ' };
  /* 짧은 세계 그림(2026-11-09 삼국지 공방에서 옮김 — 사용자 「element 쪽도 생성기 구조 sam 쪽에 맞추자. 간결버전에」).
     줄 꼴 판의 긴 지시문에서 설계 칸만 뽑아 400~600낱말: 머리말(CONCEPT) · 화풍 단락 · 얼굴 · 체형 · 얼굴 비율 · 원소 · 가문 · 세계와 차림 · 노출 · 자세 · 표정 · 구도 · 빛 · 끝 줄 */
  /* GPT 임의 설계 세계 그림(2026-11-09 삼국지 공방과 같이 — 사용자 「element, pkm 쪽도 넣어주고」). 세계마다 네 장 = 우리 설계(<세계>-prompt.txt) 둘 + 이 설계 주문(<세계>-free.txt) 둘.
     정해 두는 것은 누구인지 · 원소 성질(영감으로만) · 세계 · 화풍 · 크기 · 노출 · 얼굴 비율 · 구도 · 끝 줄뿐. 맡은 쪽(GPT · Claude)은 우리 갈래에 없는 것 위주로(같은 날 「최대한 없는걸로」) */
  /* 원소 성격 태그 → 세계 → 어울리는 실루엣 묶음, 카드(근본은 나라 열쇠 · 가문주는 나라-가문) → 태그. 근본 · 가문주마다 실루엣 나누기(tools/sil-spread.py 가 여기서 읽는다)와
     GPT 임의 설계 주문의 의상 목록이 같은 묶음을 쓴다 — 카드의 태그 묶음을 합친 것(사용자 2026-11-09 「응 원소쪽도 둘 다 넣어줘」, 삼국지 「묶음 안에서 고르게하자」). 파이썬이 읽으니 이 꼴 그대로 둔다 */
  /* 2026-11-29 세계컷 확장 — 새 실루엣 스물넷을 묶음마다 더해 묶음이 넓어졌다(1안 · 2안 · GPT 1 · 2 가 세계마다 다 다르게 — 우리 둘을 빼도 GPT 목록이 남게) */
  /* 2026-12-07 세계컷 확장 둘째 — 새 실루엣 서른여섯(세계마다 열둘)을 원소 성격대로 묶음 둘 ~ 셋에 더했다(사용자 「실루엣을 많이 늘려줘」) — 1안 sil 은 그대로(근본 · 가문주가 다 그린 카드), 2안은 tools/element-design.py silalt */
  var SIL_POOLS = {
    heavy: {
      fantasy: ['full_plate', 'dragon_scale', 'paladin_cape', 'dark_spiked', 'gown_armor', 'valkyrie', 'split_tabard', 'beast_tamer', 'gladiatrix', 'tiered_capelets'],
      steampunk: ['ironclad', 'boiler_engineer', 'officer_greatcoat', 'mech_gauntlet', 'diving_suit', 'miner_lamp', 'hussar_pelisse', 'coverall_mechanic', 'piston_legs'],
      mecha: ['heavy_assault', 'full_armor', 'power_limbs', 'knight_plate', 'skirt_plate', 'sode_plates', 'diving_armor', 'shield_arm', 'hex_barrier', 'plate_gown', 'carapace_shell', 'tabard_plate']
    },
    regal: {
      fantasy: ['crown_regalia', 'gown_armor', 'priestess', 'winged', 'noble_coat', 'veiled_oracle', 'split_tabard', 'bard', 'fencer', 'mermaid_gown', 'musketeer', 'hanging_sleeves'],
      steampunk: ['ballroom_gown', 'top_hat_coat', 'officer_greatcoat', 'crinoline_cage', 'promenade_dress', 'astronomer_gown', 'automaton_doll', 'opera_diva', 'hussar_pelisse', 'riding_habit', 'mourning_veil'],
      mecha: ['halo_crown', 'cape_plates', 'wing_binder', 'long_coat_plate', 'skirt_plate', 'idol_stage', 'canopy_visor', 'sode_plates', 'petal_bloom', 'plate_gown', 'sleeve_plates', 'antler_crest']
    },
    airy: {
      fantasy: ['mage_robe', 'elven_leaf', 'winged', 'priestess', 'veiled_oracle', 'witch_hat', 'valkyrie', 'circle_dancer', 'hanging_sleeves', 'petal_fae'],
      steampunk: ['aeronaut', 'crinoline_cage', 'ballroom_gown', 'botanist', 'balloon_skirt', 'promenade_dress', 'cycling_bloomers', 'opera_diva', 'sky_pirate', 'fortune_teller', 'ornithopter_wings'],
      mecha: ['float_units', 'hover_rings', 'wing_binder', 'slim_suit', 'halo_crown', 'ribbon_thrusters', 'racing_suit', 'canopy_visor', 'jelly_bell', 'sleeve_plates', 'twin_binders', 'parka_plate']
    },
    reactive: {
      fantasy: ['battle_mage', 'wild_warrior', 'ranger', 'dark_spiked', 'desert_nomad', 'beast_tamer', 'valkyrie', 'fencer', 'gladiatrix', 'circle_dancer', 'poncho_wanderer'],
      steampunk: ['stoker', 'alchemist_coat', 'boiler_engineer', 'aeronaut', 'lineworker', 'cycling_bloomers', 'miner_lamp', 'hussar_pelisse', 'coverall_mechanic', 'sky_pirate'],
      mecha: ['light_agile', 'heavy_assault', 'tail_unit', 'big_backpack', 'power_limbs', 'racing_suit', 'ribbon_thrusters', 'shield_arm', 'cable_coil', 'twin_binders']
    },
    life: {
      fantasy: ['elven_leaf', 'ranger', 'priestess', 'wild_warrior', 'beast_tamer', 'desert_nomad', 'bard', 'witch_hat', 'circle_dancer', 'poncho_wanderer', 'petal_fae', 'druid_antler'],
      steampunk: ['botanist', 'explorer', 'naval_officer', 'cycling_bloomers', 'balloon_skirt', 'promenade_dress', 'riding_habit', 'pinafore_dress', 'sailor_middy'],
      mecha: ['slim_suit', 'tail_unit', 'segmented_parts', 'hover_rings', 'ribbon_thrusters', 'idol_stage', 'diving_armor', 'petal_bloom', 'carapace_shell', 'antler_crest']
    },
    toxic: {
      fantasy: ['dark_spiked', 'battle_mage', 'wild_warrior', 'mage_robe', 'witch_hat', 'rune_sorceress', 'desert_nomad', 'necromancer', 'druid_antler', 'rogue_bandolier'],
      steampunk: ['alchemist_coat', 'stoker', 'clockwork_harness', 'miner_lamp', 'diving_suit', 'automaton_doll', 'inverness_cape', 'mourning_veil', 'fortune_teller'],
      mecha: ['frame_exposed', 'sub_arms', 'segmented_parts', 'big_backpack', 'sniper_cloak', 'canopy_visor', 'diving_armor', 'faceted_stealth', 'jelly_bell', 'carapace_shell']
    },
    tech: {
      fantasy: ['noble_coat', 'battle_mage', 'mage_robe', 'full_plate', 'rune_sorceress', 'split_tabard', 'valkyrie', 'fencer', 'musketeer', 'tiered_capelets'],
      steampunk: ['clockwork_harness', 'top_hat_coat', 'mech_gauntlet', 'alchemist_coat', 'lineworker', 'automaton_doll', 'astronomer_gown', 'inverness_cape', 'coverall_mechanic', 'ornithopter_wings', 'piston_legs'],
      mecha: ['frame_exposed', 'big_backpack', 'sub_arms', 'segmented_parts', 'float_units', 'canopy_visor', 'sniper_cloak', 'racing_suit', 'faceted_stealth', 'hex_barrier', 'cable_coil', 'tabard_plate']
    },
    sea: {
      fantasy: ['priestess', 'ranger', 'noble_coat', 'veiled_oracle', 'desert_nomad', 'bard', 'split_tabard', 'mermaid_gown', 'musketeer', 'rogue_bandolier'],
      steampunk: ['naval_officer', 'explorer', 'aeronaut', 'diving_suit', 'balloon_skirt', 'promenade_dress', 'sky_pirate', 'sailor_middy'],
      mecha: ['hover_rings', 'skirt_plate', 'slim_suit', 'diving_armor', 'sode_plates', 'ribbon_thrusters', 'shield_arm', 'jelly_bell', 'parka_plate']
    }
  };
  var SIL_TAGS = {
    'fe': ['heavy'], 'h': ['airy'], 'o': ['airy', 'life'], 'c': ['tech', 'heavy'], 'na': ['reactive', 'sea'], 'au': ['regal'],
    'og': ['toxic', 'regal'], 'he': ['airy'], 'si': ['tech'], 's': ['toxic', 'reactive'], 'cl': ['toxic', 'sea'], 'ca': ['heavy', 'tech'],
    'cu': ['tech', 'regal'], 'ag': ['regal', 'airy'], 'u': ['toxic', 'heavy'],
    /* 근본 여덟 더(2026-11-11 사용자 「원소공방 근본원소 추가해줘」 → 추천 여덟) */
    'n': ['airy', 'life'], 'ne': ['airy', 'tech'], 'p': ['reactive', 'life'], 'li': ['reactive', 'tech'], 'zn': ['tech', 'heavy'], 'sn': ['heavy', 'regal'], 'pb': ['heavy', 'toxic'], 'hg': ['toxic', 'regal'],
    /* 근본 여덟(A) */
    'al': ['airy', 'tech'], 'mg': ['reactive', 'life'], 'ti': ['heavy', 'tech'], 'ni': ['heavy', 'regal'], 'pt': ['regal', 'tech'], 'w': ['heavy', 'reactive'], 'cr': ['regal', 'toxic'], 'co': ['toxic', 'tech'],
    /* 근본 여덟 B(2026-11-13 — 플루오린 · 아이오딘 · 브로민 · 아르곤 · 제논 · 붕소 · 비소 · 셀레늄) */
    'f': ['reactive', 'toxic'], 'i': ['sea', 'life'], 'br': ['sea', 'regal'], 'ar': ['airy', 'heavy'], 'xe': ['regal', 'tech'], 'b': ['tech', 'heavy'], 'as': ['toxic', 'life'], 'se': ['tech', 'life'],
    /* 근본 여덟 C(2026-11-13 — 칼륨 · 망가니즈 · 비스무트 · 라듐 · 플루토늄 · 이리듐 · 네오디뮴 · 베릴륨) */
    'k': ['reactive', 'life'], 'mn': ['heavy', 'reactive'], 'bi': ['regal', 'tech'], 'ra': ['toxic', 'regal'], 'pu': ['toxic', 'tech'], 'ir': ['heavy', 'regal'], 'nd': ['tech', 'regal'], 'be': ['airy', 'regal'],
    /* 근본 스물넷 더(2)(2026-11-14 — 갈륨 … 아메리슘) */
    'ga': ['tech', 'reactive'], 'ge': ['tech', 'regal'], 'v': ['regal', 'life'], 'mo': ['heavy', 'tech'], 'os': ['heavy', 'toxic'], 'pd': ['airy', 'regal'], 'ta': ['heavy', 'regal'], 'nb': ['life', 'tech'], 'cs': ['reactive', 'tech'], 'rb': ['reactive', 'airy'], 'sr': ['reactive', 'life'], 'ba': ['heavy', 'sea'], 'kr': ['airy', 'regal'], 'rn': ['toxic', 'airy'], 'te': ['life', 'regal'], 'sb': ['toxic', 'reactive'], 'ce': ['reactive', 'life'], 'eu': ['regal', 'tech'], 'gd': ['tech', 'life'], 'th': ['heavy', 'toxic'], 'tc': ['tech', 'airy'], 'po': ['toxic', 'regal'], 'cm': ['regal', 'toxic'], 'am': ['toxic', 'life'],
    'fe-steel': ['heavy'], 'fe-rust': ['toxic'], 'fe-magnet': ['tech'], 'fe-blood': ['life'], 'h-water': ['sea', 'life'], 'h-balloon': ['airy'],
    'h-fuel': ['reactive'], 'h-star': ['regal', 'airy'], 'h-oil': ['reactive', 'toxic'], 'o-water': ['life', 'sea'], 'o-breath': ['airy'], 'o-rust': ['toxic'],
    'o-blood': ['life'], 'o-fire': ['reactive'], 'o-wood': ['life'], 'c-diamond': ['regal'], 'c-graphite': ['tech'], 'c-steel': ['heavy'],
    'c-fire': ['reactive'], 'c-oil': ['reactive', 'toxic'], 'c-wood': ['life'], 'na-salt': ['sea'], 'au-coin': ['regal', 'tech'], 'au-jewel': ['regal'],
    /* 가문주 스물다섯 더(2026-12-21 사용자 「다른 원소들도 가문주랑 주민들 추가 좀 해야 될 거 같은데. 추가 설계 부탁해」) — 규소 · 칼슘 · 구리 · 은 · 염소 · 질소 · 황 · 알루미늄 · 주석 · 수은 */
    'si-glass': ['airy', 'tech'], 'si-quartz': ['regal', 'tech'], 'si-chip': ['tech'], 'ca-pearl': ['regal', 'sea'], 'ca-bone': ['heavy', 'life'], 'ca-marble': ['heavy', 'regal'], 'cu-bronze': ['heavy', 'regal'],
    'cu-brass': ['regal', 'tech'], 'cu-wire': ['tech', 'reactive'], 'ag-mirror': ['regal', 'airy'], 'ag-silverware': ['regal'], 'ag-photo': ['tech'], 'cl-salt': ['sea', 'heavy'], 'cl-bleach': ['airy', 'toxic'],
    'n-air': ['airy'], 'n-frost': ['airy', 'tech'], 's-powder': ['reactive'], 's-volcano': ['heavy', 'reactive'], 's-rubber': ['life', 'tech'], 'al-corundum': ['regal'], 'al-alloy': ['airy', 'tech'],
    'sn-bronze': ['regal'], 'sn-tinplate': ['tech'], 'hg-cinnabar': ['regal', 'toxic'], 'hg-gauge': ['airy', 'tech'],
    /* 근본 스물넷 더(3)(2026-11-16 사용자 「원소공방 근본원소 추가해줘」 → 「응 진행해줘」) */
    'sc': ['tech', 'airy'], 'y': ['tech', 'regal'], 'zr': ['regal', 'sea'], 'hf': ['heavy', 'tech'], 'ru': ['tech', 'regal'], 'rh': ['regal', 'life'], 'cd': ['toxic', 'tech'], 're': ['heavy', 'tech'], 'la': ['tech', 'airy'], 'pr': ['life', 'tech'], 'sm': ['heavy', 'regal'], 'tb': ['tech', 'airy'], 'dy': ['heavy', 'reactive'], 'ho': ['tech', 'regal'], 'er': ['sea', 'regal'], 'tm': ['airy', 'sea'], 'yb': ['tech', 'airy'], 'lu': ['regal', 'tech'], 'in': ['tech', 'life'], 'tl': ['toxic', 'life'], 'at': ['toxic', 'reactive'], 'fr': ['reactive', 'sea'], 'ac': ['regal', 'toxic'], 'pa': ['heavy', 'life'],
    /* 근본 합성 스물셋 A(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */
    'pm': ['reactive', 'toxic'], 'np': ['sea', 'toxic'], 'bk': ['tech', 'regal'], 'cf': ['reactive', 'regal'], 'es': ['reactive', 'tech'], 'fm': ['reactive', 'heavy'], 'md': ['tech', 'regal'], 'no': ['regal', 'reactive'],
    /* 근본 합성 스물셋 B(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */
    'lr': ['tech', 'heavy'], 'rf': ['heavy', 'tech'], 'db': ['sea', 'tech'], 'sg': ['tech', 'airy'], 'bh': ['airy', 'tech'], 'hs': ['regal', 'life'], 'mt': ['reactive', 'heavy'], 'ds': ['tech', 'heavy'],
    /* 근본 합성 스물셋 C(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */
    'rg': ['tech', 'airy'], 'cn': ['regal', 'airy'], 'nh': ['regal', 'life'], 'fl': ['sea', 'airy'], 'mc': ['heavy', 'regal'], 'lv': ['tech', 'life'], 'ts': ['toxic', 'sea']
  };
  /* 2안 색 구성(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」). 삼국 공방 PALETTE(계열 · shade · 금속 · 덧색)를 원소 꼴로.
     원소의 색은 나라 · 가문 팔레트 글(설계표 palette.en, lib/prompt-element.js paletteOf) — 1안은 그 글 그대로, 2안은 같은 팔레트 낱말 안에서 자리를 바꾼다:
     주색(lead — 1안 첫 색이 아닌 팔레트 색 하나) · 그 주색의 명도(shade) · 금속(metal — 1안 팔레트에 없는 같은 계열 금속, 차가운 · 따뜻한) · 덧색(accent — 1안 덧색 · 2안 주색이 아닌 색, 가문주 · 주민은 나라 팔레트 색 먼저).
     설계표 look.alt.worlds.<세계>.palette = {lead, shade, metal, accent}(tools/element-design.py palette 가 고른다 — 세 칸 모두 1안과 다르게), 조립은 lib/prompt-element.js paletteText 한 곳.
     그 세계 2안 그림을 고른 자리(look.pick = 2)는 그대로 둔다. 팔레트 낱말 나누기 · 금속 알아보기 · 명도 낱말은 이 표 */
  var PALETTE_ALT = {
    tpl: 'mostly {lead}, with {rest}, {metal} trim and a touch of {accent}',
    tplNoRest: 'mostly {lead}, {metal} trim and a touch of {accent}',
    /* 덧색 없는 2안(고를 덧색이 하나도 없는 팔레트 — 덧색이 주색 · 둘째 색 · 금속 · 1안 덧색과 다 같은 갈래일 때, 2026-12-07) */
    tplNoAccent: 'mostly {lead}, with {rest}, {metal} trim',
    tplNoAccentNoRest: 'mostly {lead}, {metal} trim',
    shades: [
      { key: 'deep', ko: '짙게', en: 'deep', fits: ['mid', 'dark'] }, { key: 'pale', ko: '옅게', en: 'pale', fits: ['mid'] },
      { key: 'muted', ko: '차분하게', en: 'muted', fits: ['mid', 'light'] }, { key: 'bright', ko: '밝게', en: 'bright', fits: ['mid', 'light'] },
      { key: 'dusky', ko: '어스름하게', en: 'dusky', fits: ['mid'] }, { key: 'soft', ko: '부드럽게', en: 'soft', fits: ['mid', 'light', 'dark'] },
      { key: 'smoky', ko: '그을린 듯', en: 'smoky', fits: ['dark'] }
    ],
    /* 금속 — rx 는 팔레트 글에서 그 금속을 알아보는 낱말(차례대로 — 앞의 것이 먼저), tone 은 같은 계열(차가운 · 따뜻한) */
    metals: [
      { key: 'rose_gold', ko: '로즈골드', en: 'rose gold', tone: 'warm', rx: 'rose[ -]gold', fam: ['pink'] }, { key: 'pale_gold', ko: '옅은 금', en: 'pale gold', tone: 'warm', rx: 'electrum|pale gold|champagne gold', fam: ['yellow'] },
      { key: 'antique_gold', ko: '옛 금', en: 'antique gold', tone: 'warm', rx: 'antique gold|tarnished gold|old gold|dark gold', fam: ['yellow'] }, { key: 'polished_gold', ko: '윤낸 금', en: 'polished gold', tone: 'warm', rx: 'gold|golden|gilt', fam: ['yellow'] },
      { key: 'brass', ko: '놋쇠', en: 'brass', tone: 'warm', rx: 'brass', fam: ['yellow'] }, { key: 'bronze', ko: '청동', en: 'bronze', tone: 'warm', rx: 'bronze', fam: ['brown'] }, { key: 'copper', ko: '구리', en: 'copper', tone: 'warm', rx: 'copper', fam: ['orange'] },
      { key: 'silver', ko: '은', en: 'silver', tone: 'cool', rx: 'silver|silvery|quicksilver', fam: ['grey'] }, { key: 'platinum', ko: '백금', en: 'platinum', tone: 'cool', rx: 'platinum', fam: ['grey'] },
      { key: 'pewter', ko: '백랍', en: 'pewter', tone: 'cool', rx: 'pewter|tin|tinplate|lead', fam: ['grey'] }, { key: 'chrome', ko: '크롬', en: 'chrome', tone: 'cool', rx: 'chrome|aluminium|nickel|zinc|galvanized', fam: ['grey'] },
      { key: 'gunmetal', ko: '건메탈', en: 'gunmetal', tone: 'cool', rx: 'gunmetal|titanium', fam: ['grey'] }, { key: 'blackened_steel', ko: '흑강', en: 'blackened steel', tone: 'cool', rx: 'steel', fam: ['grey', 'black'] },
      { key: 'dark_iron', ko: '검은 쇠', en: 'dark iron', tone: 'cool', rx: 'iron(?!-oxide)', fam: ['grey', 'black'] }
    ],
    /* 색 갈래(2026-12-07 덧색 규칙 — 사용자 「응 그렇게 고쳐줘」, 신수 쪽에서 정한 것): 2안 덧색은 2안 주색 · 둘째 색 · 금속과 같은 갈래면 안 되고, 1안 덧색과도 같은 갈래면 안 된다
       (진홍 갑주에 짙은 빨강 덧색 · 흰 비단에 진주 흰 덧색 · 금 테에 노랑 덧색 · 갈색 가죽에 황갈 바늘땀). 낱말 → 갈래 — basic 낱말이 글에 있으면 그것만, 없으면 more 낱말로,
       그래도 없으면 금속 낱말의 fam(금 · 놋쇠=노랑, 로즈골드=분홍, 구리=주황, 청동=갈색). tan · beige · ochre 처럼 애매한 것은 갈색, 갈래를 못 읽는 덧색은 쓰지 않는다 */
    /* 2안 주색(lead)은 옷 · 갑옷 대부분을 덮는 색 — 빛 · 효과 · 무늬 · 물건 말이 든 색, 끝 낱말이 색 낱말이 아닌 색(「velvet」 · 「cedar wood」), 「A and B」 두 색은 주색이 못 된다(덧색은 괜찮다).
       명도는 톤 말이 이미 안에 든 색(「berkelium-salt pale yellow-green」 · 「liquid-nitrogen mist white」 · 「Tyrian royal purple」)엔 안 붙인다 — 그 색은 주색이 못 된다.
       어두운 낱말(dark)이 든 색엔 pale · bright, 밝은 낱말(light)이 든 색엔 deep · smoky · dusky 를 안 붙인다(2026-12-07 검토 — 「mostly smoky sharp black spectral lines」 · 「pale midnight blue」 같은 줄) */
    leadNot: ['spark', 'sparks', 'flame', 'flames', 'fire', 'glow', 'afterglow', 'flash', 'strobe', 'line', 'lines', 'haze', 'stain', 'heat', 'sheen', 'lustre', 'luster', 'rainbow', 'translucent', 'translucency',
      'glass', 'tip', 'tips', 'light', 'lights', 'vapor', 'vapour', 'fume', 'fumes', 'flicker', 'glint', 'gleam', 'lattice', 'beam', 'laser', 'arc', 'pulse', 'spectral', 'fringe', 'veining', 'hint', 'colours',
      'colors', 'coil', 'scintillation', 'phosphor', 'fluorescent', 'discharge', 'decay', 'ray', 'rays', 'mist', 'steam', 'liquid', 'tincture', 'water', 'iridescent', 'shimmer', 'sparkle', 'aura', 'halo', 'lightning', 'heated', 'flare', 'burning', 'glowing'],
    toneIn: ['pale', 'deep', 'soft', 'dark', 'light', 'bright', 'faint', 'dusky', 'smoky', 'muted', 'blazing', 'vivid', 'rich', 'dull', 'brilliant', 'dim', 'misty', 'royal'],
    shadeNotDark: ['pale', 'bright'],
    shadeNotLight: ['deep', 'smoky', 'dusky'],
    families: {
      basic: { red: ['red'], orange: ['orange'], yellow: ['yellow', 'gold'], green: ['green'], blue: ['blue'], purple: ['purple', 'violet'], pink: ['pink'], brown: ['brown', 'bronze'],
        white: ['white'], grey: ['grey', 'silver'], black: ['black'] },
      more: { red: ['crimson', 'scarlet', 'vermilion', 'cinnabar', 'ruby', 'garnet', 'wine', 'blood', 'brick', 'ember', 'flame', 'fire', 'burgundy'],
        orange: ['amber', 'rust', 'coral', 'peach', 'terracotta', 'copper', 'sunset', 'sunrise'],
        yellow: ['honey', 'topaz', 'straw', 'wheat', 'champagne', 'blonde', 'lemon', 'sulphur', 'sulfur', 'electrum', 'brass'],
        green: ['emerald', 'jade', 'moss', 'olive', 'lime', 'mint', 'leaf', 'leek', 'pine', 'fir', 'chlorophyll', 'viridian', 'verdigris', 'sage', 'kelp'],
        blue: ['navy', 'cobalt', 'lapis', 'sapphire', 'azure', 'sky', 'sea', 'ocean', 'indigo', 'teal', 'cyan', 'aqua', 'turquoise', 'aquamarine', 'midnight'],
        purple: ['lilac', 'lavender', 'plum', 'grape', 'heather', 'mauve', 'amethyst'],
        pink: ['rose', 'magenta', 'blush', 'dawn'],
        brown: ['tan', 'beige', 'ochre', 'umber', 'sand', 'oak', 'walnut', 'cedar', 'leather', 'chestnut', 'caramel', 'auburn', 'sepia', 'khaki', 'bronze'],
        white: ['cream', 'ivory', 'pearl', 'bone', 'snow', 'frost', 'foam', 'cloud', 'chalk', 'salt', 'parchment', 'paper', 'wax', 'birch', 'quartz', 'mist'],
        grey: ['ash', 'smoke', 'slate', 'storm', 'graphite', 'pewter', 'steel', 'iron', 'platinum', 'chrome', 'tin', 'zinc', 'aluminium', 'nickel', 'titanium', 'gunmetal'],
        black: ['charcoal', 'soot', 'ink', 'jet', 'kohl', 'coal', 'tar', 'crude', 'void', 'night', 'basalt', 'obsidian'] }
    },
    metalWords: 'metal|metallic',   /* 어느 금속인지 모르는 금속 낱말 — 금속 자리로만 센다 */
    /* 주색 앞의 명도 낱말(2안 명도로 바꿀 때 뗀다) · 덧색 표시(「a single … accent」 — 2안에선 뗀다) */
    valueWords: ['deep', 'dark', 'pale', 'light', 'soft', 'bright', 'muted', 'dusky', 'smoky', 'vivid', 'faint', 'rich', 'dull', 'brilliant', 'blazing', 'glowing', 'clear', 'cool', 'cold', 'warm', 'quiet', 'fresh', 'lustrous', 'glossy', 'flowing', 'liquid', 'hard', 'heavy', 'dense'],
    accentMark: '^(?:a |an )?(?:single |thin |faint |sly |hidden )?(?:(?:touch|hint|glint|gleam|slash|accent|flash|line) of )?(?:a |an )?|\\s+(?:accents?|line)$',
    /* 명도 갈래 — 낱말이 다 dark 면 어두운 색, 다 light 면 밝은 색, 아니면 중간 */
    dark: ['black', 'charcoal', 'soot', 'ink', 'jet', 'kohl', 'navy', 'indigo', 'umber', 'graphite', 'coal', 'tar', 'crude', 'void', 'night', 'midnight', 'basalt'],
    light: ['white', 'cream', 'ivory', 'pearl', 'bone', 'snow', 'frost', 'foam', 'cloud', 'parchment', 'champagne', 'beige', 'chalk', 'salt', 'wax', 'paper', 'birch', 'flash'],
    hues: ['sand', 'moss', 'soot', 'charcoal', 'graphite', 'slate', 'ash', 'smoke', 'ochre', 'tan', 'rust', 'brick', 'terracotta', 'cobalt', 'lapis', 'vermilion', 'cinnabar', 'verdigris', 'pearl', 'bone', 'parchment',
      'champagne', 'straw', 'wheat', 'heather', 'grape', 'pine', 'fir', 'leaf', 'leek', 'chlorophyll', 'viridian', 'aquamarine', 'snow', 'frost', 'foam', 'cloud', 'ink', 'jet', 'kohl', 'coal', 'tar', 'sky', 'sea', 'ocean',
      'ember', 'flame', 'fire', 'blood', 'wine', 'sapphire', 'garnet', 'topaz', 'quartz', 'oak', 'walnut', 'cedar', 'chalk', 'salt', 'storm', 'mist', 'night', 'dawn', 'sunset', 'sunrise', 'leather', 'velvet', 'violet'],
    /* 검사 글(lib/prompt-element.js paletteAltErrors — tools/element-design.py check 가 찍는다). 조립부에 한글을 두지 않는다(tests/words.cjs) — 2026-12-07 조립부에서 옮겼다, 글은 그대로 */
    msg: {
      noPalette: '팔레트 글이 없다',
      lead: '주색 「{lead}」 이 고를 수 있는 팔레트 색(1안 첫 색 · 1안이 포인트로만 쓴 색 · 금속 낱말 · 빛 · 효과 · 물건 말 · 색 낱말 없는 것 · 두 색 빼고)이 아니다',
      noAccent: '덧색이 비었다 — 덧색 없는 2안은 고를 덧색이 하나도 없는 팔레트만',
      accent: '덧색 「{accent}」 이 고를 수 있는 팔레트 색(1안 덧색 · 그와 같은 갈래 · 갈래를 못 읽는 색 빼고)이 아니다',
      same: '주색과 덧색이 같다',
      clash: '덧색 「{accent}」 이 주색 · 둘째 색 · 금속과 같은 갈래({fams})다',
      metalUnknown: '모르는 금속 {metal}',
      metal1: '금속 {metal} 이 1안 팔레트에 이미 있다',
      shadeUnknown: '모르는 명도 {shade}',
      shade: '명도 {shade} 가 주색 「{lead}」 과 안 맞는다(톤 말 겹침 · 어둡고 밝음)',
      field: '모르는 칸 {field}'
    }
  };
  var WORLD_FREE = {
    head: "Design brief — your own take on this character. A full-body vertical 2:3 (1024×1536) character card image of an adult woman — {concept} Age: {age}",
    /* 2026-11-09 삼국지와 같이 — 「세계컷 의상과 무기는 우리가 만든 의상들 안에서 … 그 외의 얼굴이나 헤어색, 스타일은 자유롭게」 · 「본인만의 생각을 담으면」 → 「응 좋은 아이디어야」 */
    free: "You design her yourself: invent her face, eye colour, hairstyle, makeup, expression, pose and setting as a fresh, original take — do not follow any earlier design of this character. Her hair colour is NOT free: take it from our designs below. Her costume follows Design A and Design B below.",
    /* 2026-11-09 사용자 「gpt에 세계컷 맡길때는 머리색까진 고정하는게 좋을거 같네. 마음에 안들면 설계를 바꾸는게 날 거 같아」 — 머리색은 우리 설계값, 헤어스타일만 자유. 원소는 한때 되돌렸다가(같은 날 「우선은 삼국지만」) 「원소공방에도 gpt 설계쪽에 머리색은 우리 설계 그대로로 바꾸자」 로 다시 */
    hair: "Hair colour (fixed — ours): {hair}. Keep exactly this hair colour; only the hairstyle is yours.",
    /* 2026-11-18 사용자 「응 허용하고 이순서대로 진행해줘」(세계컷 GPT 설계안 — A안: 지정 실루엣 + 원소의 물성 · 상징을 의상 구조로) — 첫 설계(-gpt1). 전신에서 먼저 읽히는 윤곽을 적는다 */
    costume: "Costume — Design A, your first design (choose one of ours, then add your own idea): pick ONE of these costume shapes from our set and keep its overall silhouette — {list}. Choose one visual feature of her element's physical nature or symbol and build it into the structure of the outfit itself — its layering, a cross-section, a cut-out, a fastening or the arrangement of plates — never a print or a loose accessory (e.g. plates or cloth layered like crystals, scales or flames, a hem or sleeve cut into a shape from her element). Build it in this world's materials and our colours below. In your prompt, say which outline reads first when she is seen full-body.",
    /* 우리 설계 두 장과 얼굴 · 머리 외곽을 다르게(설계안 4 · 5) */
    ours: "Our two designs of her (do not copy): {ours}. Give each of your designs a face impression and hair outline that differ from ours and from each other — decide first what still reads full-body: the jaw and cheekbone outline, the eye shape and brows, her base expression and the outer shape of her hair; small marks or jewellery only support.",
    check: "Before writing each final prompt, compare your designs with our two on face impression, hair outline and costume silhouette; if two would read alike with colour and background hidden, re-pick the overlapping item.",
    /* 3단계(2026-11-18) — 설계 요약 한 줄(기록 generation.summary) · 가장 비슷한 등록작(tools/design-near.cjs) */
    /* 몸 방향(2026-11-18 사용자 관은병 메카 「자세도 정면을 보는 자세로만 나오던데 … 우리는 약간 옆으로 튼 자세잖아」 → 「추천대로해줘」) — 우리 설계와 같은 몸 방향만 고정, 다리 · 손 · 몸짓은 맡은 쪽 */
    pose: "Pose (body direction fixed — ours): her body turned slightly, about three-quarters, while her face looks toward the viewer — never square-on to the camera; her stance, hands and gesture are yours.",
    /* 칸 채우기(2026-11-18 사용자 「세계컷은 gpt한테 너무 위임하면 안되겠다」 → 「크게는 우리거를 따르는데, 헤어스타일, 의상은 무조건 다르게. 나머지는 같아도되고, 달라도되고 …
       의상만 우리 실루엣 안에서만 고르게하고」 → 「응 이대로 진행해줘」, 삼국지 공방과 같은 꼴) — 우리 설계 지시문을 통째로 주고 표시한 칸만 채운다(lib/prompt-element.js worldFillErrors) */
    /* 칸 채우기 검사 말(lib/prompt-element.js — worldFillErrors 의 FM, 2026-11-18) */
    msg: {
      body_off: "체형이 우리 체형 목록의 글이 아니다(우리 1안 · 2안 것 · 고친 글 · 목록 밖): ",
      hair_empty: "헤어스타일 칸을 안 채웠다",
      hair_same: "헤어스타일이 우리 설계와 같다(",
      line_added: "없는 줄이 더해졌다: ",
      line_changed: "줄이 바뀌었다: ",
      line_empty: " 줄을 안 채웠다",
      line_head: "줄이 바뀌었다(앞머리): ",
      line_missing: "줄이 빠졌다: ",
      face_off: "얼굴 칸이 목록의 글이 아니다(우리 것 · 목록 밖 · 고친 글) — ",
      no_card: "카드가 없다",
      no_summary: "첫 줄이 SUMMARY: 가 아니다",
      outside_changed: "칸 밖 글이 바뀌었다: ",
      sil_off: "실루엣이 목록의 글이 아니다(우리 것 · 목록 밖 · 고친 글): ",
      slot_empty: " 칸을 안 채웠다",
      two_face: "두 설계의 얼굴 칸이 같다 — ",
      two_hair: "두 설계의 헤어스타일이 같다",
      two_sil: "두 설계의 실루엣이 같다",
      /* 세 세계 GPT 설계 겹치지 않게(2026-11-27 사용자 「삼국지 공방, 원소공방에서 gpt 설계가 3가지 세계에서 겹치지 않게 해줘」 → 「얼굴 조합만 다르게」) */
      world_hair: "다른 세계 GPT 설계와 헤어스타일이 같다 — ",
      world_sil: "다른 세계 GPT 설계와 실루엣이 같다 — ",
      world_face: "다른 세계 GPT 설계와 얼굴 칸이 넷 이상 같다 — ",
      /* 우리 2안 · 세계컷 6장(2026-11-29 사용자 「B6 추천대로 1,2랑 우리설계 다 다르게 · B7 고정 해제 · B9 체형만 꼭 바꾸게」) — 머리색 칸 · 두 설계 머리색 · 체형 · 다른 세계의 우리 1안 · 2안 */
      hcol_empty: "머리색 칸을 안 채웠다",
      hcol_off: "머리색이 목록의 글이 아니다(우리 1안 · 2안 색 글 그대로 — 2026-12-10): ",
      hcol_design: "머리색이 그 설계 몫이 아니다(설계 1 = 우리 1안 색, 설계 2 = 2안 색): ",
      two_hcol: "두 설계의 머리색이 같다",
      two_body: "두 설계의 체형이 같다",
      ours_hair: "다른 세계 우리 설계와 헤어스타일이 같다 — ",
      ours_sil: "다른 세계 우리 설계와 실루엣이 같다 — ",
      ours_face: "다른 세계 우리 설계와 얼굴 칸이 넷 이상 같다 — ",
      /* 의상 디테일 칸(2026-11-29 세계컷 확장) — 목록 글 그대로 둘 · 다른 부위 · 우리 둘과 같은 짝 아님 · 고른 실루엣과 부딪치지 않음 · 두 설계가 같은 짝 아님 */
      detail_empty: "의상 디테일 칸을 안 채웠다",
      detail_two: "의상 디테일은 「; 」 로 나눈 둘이어야 한다: ",
      detail_off: "의상 디테일이 목록의 글이 아니다(목록 밖 · 고친 글 · 주민이 못 쓰는 부위): ",
      detail_part: "의상 디테일 둘이 같은 부위다: ",
      detail_ours: "의상 디테일 둘이 우리 설계와 같은 짝이다",
      detail_sil: "의상 디테일이 고른 실루엣과 부딪친다: ",
      two_detail: "두 설계의 의상 디테일이 같은 짝이다"
    },
    fill: {
      head: "Design brief — fill-in design for {name}. Below is our own design prompt for this card. Write two designs of her (Design 1 and Design 2) by copying it and changing ONLY the marked parts; every other line stays exactly as written, character for character — the style, light, colours, exposure, world, pose direction, composition and constraints are ours.",
      /* 2026-11-29 우리 2안(사용자 「B6 추천대로 1,2랑 우리설계 다 다르게 · B7 고정 해제 · B8 넣어줘 · B9 체형만 꼭 바꾸게」) — 우리 것은 1안 · 2안 둘, 머리색은 고정을 풀어 칸으로(hcol — 도시 공방 글, 목록은 팔레트 안 색) */
      hair: "Must differ — hairstyle: write a new hairstyle in [HAIRSTYLE: …], unlike both of ours ({ours}); state its length, and its parting when the bangs leave it visible.",   /* 길이 · 가르마(2026-11-29 core v10 — 칸은 그대로 자유 글) */
      hcol: "Keep ours — hair colour: in [HAIR COLOUR: …] Design 1 pastes our first hair colour and Design 2 our second, word for word, so the designs differ in face, build, hair and costume, not colour: {list}.",   /* 2026-12-10 사용자 「머리색은 우리가 예쁜데」 — GPT 설계도 우리 머리색(1안 · 2안) */
      sil: "Must differ — costume silhouette: in [COSTUME SILHOUETTE: …] paste exactly one of these shapes from our set, word for word (ours is not on this list): {list}.",
      /* 의상 디테일(2026-11-29 세계컷 확장 — 「의상디테일 칸도 넣자」) — 부위마다 목록, 둘은 다른 부위, 우리 짝 그대로는 안 된다. 실루엣 목록 번호와 부딪치는 것은 (not with …) */
      detail: "Must differ — costume details: in [COSTUME DETAILS: …] paste exactly two details from our lists below, word for word, from two different body parts, separated by a semicolon — not the same pair as ours ({ours}), and none marked as not going with the silhouette you chose: {lists}.",
      detailClash: "not with silhouette {n}",
      variation: "Must differ — costume: on the Costume variation line, say how your costume's construction differs from ours — her object still leads the design and reads at first glance.",
      idea: "Required — design idea: on the Design idea line, one visual feature of her element's physical nature or symbol built into the structure of the costume — its layering, a cross-section, a cut-out, a fastening or the arrangement of plates; never a print or a loose accessory. Inspiration only: {traits}.",
      body: "Must differ — build: in [BUILD: …] paste one build from our set, word for word; ours ({ours}) is not on this list: {list}.",
      face: "Must differ — her face: in the Face line fill every marked part with exactly one entry from our lists below, word for word; our own entries are not on these lists, except SKIN TONE and EYE COLOUR, which may keep ours or change, and CHEEKS, EYE SPACING and EYE DETAIL may take their last, plain entry. Design 1 and Design 2 must also differ from each other in every face part except skin tone, eye colour and a plain entry. {lists}.",
      /* 광대 · 눈 간격 · 눈매 디테일의 수수한 값(2026-11-29 B8 — 목록이 둘 · 셋이라 우리 1안 · 2안을 빼면 모자란다. 「비어도 된다」(A1)와 같은 몫) */
      /* 노란 계열 눈 색(2026-12-02 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」) — GPT 눈 색 목록엔 팔레트가 노랑 · 금 · 호박일 때만, tools/element-design.py EYE_YELLOW 와 같다(tests/element-design.py) */
      eyeYellow: ["amber", "gold", "honey", "rust_amber", "sodium_yellow", "pale_citrine", "chartreuse", "hazel", "phosphor_amber", "zircon_fire", "dysprosium_mirage"],
      plain: { cheeks: "natural cheeks with no marked cheekbone feature", eye_spacing: "evenly spaced eyes", eye_detail: "a natural lash line with no added eye detail" },
      free: "May keep or change — the Expression line; the Stance and hands and Setting detail lines may be filled or deleted. Whatever you write there, keep her head level and her face toward the viewer — no raised or dipped chin, no tilted head, no eyes turned away (our world picture is the reference for her casual shots, which copy its head pose).",
      two: "Design 1 and Design 2 must differ from each other in hairstyle, hair colour, build, costume and every face part except skin tone, eye colour and a plain entry.",
      /* 세계마다 둘, 사는 세계 전부(2026-11-27 「gpt 설계가 3가지 세계에서 겹치지 않게」 → 「얼굴 조합만 다르게」, 삼국지와 같은 꼴) — 머리 갈래는 buildWorldFree 가 세계끼리 안 겹치게 나누고,
         다른 세계 GPT 설계 글이 있으면 prior 줄. 검사 worldFillErrors(opts.prior) — 헤어스타일 · 실루엣 같으면, 얼굴 여덟 칸 중 넷 이상 같으면 걸린다. 한 세계에만 사는 주민엔 worlds 줄 없음 */
      worlds: "She gets two GPT designs in each world she lives in. Across all of them, no hairstyle or costume silhouette may repeat, and no two may share four or more face parts; your hairstyle directions are already different from her other worlds'.",
      /* 우리 1안 · 2안(사는 세계 전부 — 2026-11-29 B6) — GPT 설계는 이들과도 헤어스타일 · 실루엣이 같지 않고 얼굴 칸 넷 이상 같지 않게(worldFillErrors ours_*) */
      ours: "Our own designs in every world she lives in (ours1 and ours2, each drawn twice) — no GPT design may repeat their hairstyle or costume silhouette, or share four or more face parts with any of them: {ours}.",
      prior: "Already written for her other worlds — keep clear of these: {prior}.",
      /* 머리 갈래(2026-11-26 사용자 「원소공방에서 gpt가 만드는 세계컷은 어때? 인물마다 헤어스타일이 다 비슷한 느낌이던데」 → 「머리만 해주고」) — GPT 설계 38장이 거의 다
         어깨~가슴 길이로 푼 머리 + 옆으로 넘긴 앞머리였다(「우리와 다르게」 만으로는 GPT 기본값으로 돌아간다). 설계마다 출발 갈래를 하나씩 — 카드 · 세계로 돌려 가며, 우리 설계의 갈래는 빼고 */
      family: "Hairstyle direction — Design 1 builds its hairstyle from {f1}; Design 2 from {f2}. Unless its direction is very long hair, neither is plain loose hair falling over the shoulders with side-swept bangs or a hair ornament on top — that is the default look to avoid.",
      near: "Registered designs to keep apart from (hairstyle and costume): {near}.",
      out: "For each design write, first, one line — SUMMARY: hairstyle …; costume …; design idea …; face …; expression … — then the whole prompt with the marked parts filled. Do not add, drop or reword any other line. Save Design 1 as -gpt1 and Design 2 as -gpt2.",
      sep: "---- our design prompt (copy it, fill only the marked parts) ----"
    },
    /* 머리 갈래(fill.family) — keys 는 우리 어휘(VOCAB_EN.hair) 가운데 그 갈래에 드는 것: 우리 설계가 든 갈래는 GPT 쪽에서 뺀다 */
    hairFamilies: [
      { key: 'updo', en: 'an updo — a bun, a chignon, a cloud-shaped updo or a tilted bun with loose strands', keys: ['updo_bun', 'chignon', 'messy_bun', 'cloud_updo', 'tilted_bun', 'finger_waves', 'slicked_back'], rx: 'bun|updo|chignon|coil|knot|coiffure' },
      { key: 'braid', en: 'braids — one thick braid, twin braids, a braided crown or a giant braid', keys: ['braids', 'side_braid', 'braided_crown', 'giant_braid', 'french_braid', 'side_shaved_braid'], rx: 'braid|plait' },
      { key: 'tied', en: 'tied-back hair — a high ponytail, a side ponytail, a low ribbon tail or a long tail bound at intervals', keys: ['ponytail', 'low_ponytail', 'side_ponytail', 'ribbon_low_tail', 'segmented_tail', 'triple_tails', 'high_ponytail', 'bubble_ponytail'], rx: 'ponytail|tied back|tail' },
      { key: 'twin', en: 'twin styles — twin tails, twin buns, twin loops or spiral drill curls', keys: ['twin_tails', 'double_buns', 'twin_loops', 'drill_curls', 'giant_twin_tails', 'braided_pigtails', 'bun_tails'], rx: 'twin|pigtail|drill' },
      { key: 'very_long', en: 'very long loose hair past the waist — straight, mermaid waves, tight curls or hair streaming in the wind', keys: ['long_straight', 'long_wavy', 'long_curly', 'mermaid_waves', 'floor_length', 'windswept_long', 'long_layered', 'butterfly_layers', 'blunt_long', 'crimped_waves'], rx: 'waist|floor|very long|mermaid|long straight|long wavy|long curl' },
      { key: 'short', en: 'short hair — a pixie cut, a short crop, a wolf cut or a chin-length bob', keys: ['short_crop', 'bob', 'pixie_cut', 'pixie', 'wolf_cut', 'asymmetric_bob', 'lob', 'flipped_shoulder', 'shag_layers', 'undercut_sweep', 'bob_tails', 'wavy_bob'], rx: 'short|pixie|bob|crop|chin-length|wolf|shag|undercut' },
      { key: 'shape', en: 'a striking shape — a hime cut, a jellyfish cut, wild spiky hair, a lion-like mane or horn-like locks', keys: ['hime_cut', 'jellyfish_cut', 'spiky_wild', 'lion_mane', 'horn_locks', 'voluminous'], rx: 'hime|jellyfish|spiky|mane|horn|voluminous' },
      { key: 'half', en: 'half-up hair — half-up, half-down, or a high topknot with long tails falling from it', keys: ['half_up', 'topknot_tails', 'side_swept', 'half_up_buns'], rx: 'half-up|half up|topknot|side-swept|swept' }
    ],
    summary: "Start each of your final prompts with one line — SUMMARY: face outline …; eyes and brows …; expression …; hair outline …; costume shape … — in plain words, then the prompt itself.",
    near: "Registered designs closest to ours — keep both of yours clearly apart from these too: {near}.",
    citizenCostume: "Costume (ours, then add your own idea): her object leads the design — its silhouette, parts and materials must read at first glance in her outfit and headpiece. Add one signature idea of your own drawn from the object, built into the construction of the outfit itself. Use our colours below.",
    palette: "Costume colours (ours): {palette}.",
    /* 2026-11-18 사용자 「응 허용하고 이순서대로 진행해줘」(세계컷 GPT 설계안 2단계 — B안: 역할 · 기능에서 출발, 목록 밖 외곽 허용) — 둘째 설계(-gpt2). 전엔 「첫째와 확실히 다르게」 */
    second: "Costume — Design B, your second design: first settle a post or role in this world that comes from {source}. Design a costume outline that fits that post; you may go beyond our list of shapes. Make it differ from Design A in at least one of shoulder width, waistline or lower-body outline, readable even at thumbnail size, and give her another face impression and hair outline than Design A (the same hair colour). Show the post through the costume's structure, the placement of her gear, and one background cue in the architecture or light; she takes a pose that shows the post, her body turned as the Pose line says, with her gaze, hands and the background centre keeping her face and full outfit readable. Everything marked fixed still holds.",
    secondMecha: "In the mecha world keep solid full-body hard armour and redraw her pauldrons, waist plates and lower-body outline for Design B.",
    sourceRoot: "what her element is used for",
    sourceCitizen: "what her object is used for",
    legend: "Inspiration only — her element: {traits}",
    world: "World (fixed): {world} Her costume and setting belong to this world.",
    /* 메카는 드레스에 금속 장식만 붙이던 것을 막는다(삼국지와 같이, 2026-11-09) */
    mecha: "Mecha (fixed): she is a female mecha personification — her whole body is covered in solid hard-surface mecha armour plates with visible thickness, joints, panel lines and glow lines, never cloth or a gown; no cloth robe, gown, skirt or long fabric over the plates — any cape, skirt or wing is rigid armoured plates. Her face and hair stay human.",
    expose: "Exposure (fixed): bold — her outfit shows skin by design (a deep neckline, bare shoulders or arms, a high slit or short hem); intimate areas covered.",
    end: "Write your own detailed image prompt from this brief, then draw it. One figure only, natural hands with five fingers; no text or numbers except her element's own chemical symbol ({symbol}) and atomic number ({number}) — and those only as part of the scene: engraved, embroidered or glowing on her costume, a banner, a sign or a machine, never as a floating label, corner badge, periodic-table tile, caption or overlay on the picture; no logo or watermark."
  };
  /* 일상컷 옷 자유 컷(삼국지와 같이) — 여섯 장 묶음 때의 꼴, Outfit 줄이 이 주문. 2026-11-11 부터 새 묶음은 아래 FREE_DESIGN(장면 통째 자유) — 이 글은 옛 기록(sfree 없는 ofree)을 다시 지을 때만 */
  var OUTFIT_FREE = "Outfit: your own design — create a revealing, fashionable outfit for this place and moment, as daring as the scene allows: a figure-hugging cut with bare skin by design (neckline, shoulders, midriff or legs), styled with care. New design: before drawing, read our outfit catalog (outfit-catalog.md in this pack — every outfit type we already use) and design one that is NOT in it, then write that outfit into this line; it stays";   /* 같은 날 「일상컷도 우리쪽 의상자료를 참고하라고해서 여기 없는걸 선택하라고 하자」 — 목록은 묶음의 outfit-catalog.md */
  /* 일상컷 자유 설계 덩어리(2026-11-11 사용자 「장소·활동·자세·구도·의상을 자유롭게 설계해줘. 캐릭터의 특징에서 출발해, 예상하지 못했지만 그 캐릭터에게 자연스럽게 어울리는 일상의 한 순간을 보여줘.
     참신함은 장식의 양보다 상황과 행동에서 만들어줘. 최근 작업과 비슷한 장면은 피하고, 얼굴·화풍·인체 규칙은 유지해줘. 필수갈래랑 상황노출 두개를 묶어서 이렇게 가자. 그리고 지금 맡겨놓은 일상컷 1장도 같이 이런식으로」).
     옷 자유 칸(ofree)과 갈래 자유 칸(gfree — 일곱째)이 같이 쓴다 — 계획기가 장면 줄(장소 · 자세 · 구도 · 손 · 소품 · 시대)을 짜지 않고 이 덩어리를 싣는다. 글은 여기 한 곳.
     「…」 는 맡은 쪽(GPT 세션은 GPT, API 길은 Claude)이 채우고, 채운 글은 기록 generation.free_prompt(넘긴 지시문 통째) · free_design(채운 덩어리)에 남긴다.
     갈래 자유 칸은 family · situ 두 줄을 Outfit 줄 바로 위에 더한다. 옷 자유 칸의 Outfit 줄은 outfitFree(목록에 없는 옷). 노출 · 몸 줄은 짧은 판이 Outfit 줄 끝에 붙인다 */
  var FREE_DESIGN = {
    head: "FREE DESIGN: design the place, activity, pose, framing and outfit yourself. Start from who she is — her legend, traits and personality — and show an everyday moment that is unexpected yet feels natural for her. Make it fresh through the situation and what she is doing, not through more decoration. Avoid scenes like the recent ones listed below. Keep her face, the art style and the body and anatomy rules exactly as stated. Before drawing, write your design into the lines below, then draw it. In your pose, give each hand one job only and say plainly where each arm goes; avoid poses where it is unclear which shoulder an arm comes from — an arm behind her back, behind her head or pinned under her body — and never state where a foot sits under water. Do not make it another small repair, adjusting, measuring or sorting task at a workbench, repair stall, equipment room or locker room — those scenes are already in our own list; choose another kind of everyday moment (rest, play, a meal, travel, weather, getting ready, simply being in the place). Show one moment only — never pair a calm, nothing-happens moment (no accident, all is well) with a mishap or event in the same Activity. Write Framing for this image's own aspect ratio, the one in the Output or FRAME line — never name another ratio or orientation. Choose a framing that keeps everything your Activity depends on fully in view — if it happens at her feet or on the ground, show her feet and that ground. Only your filled lines (Place, Activity, Pose, Framing, Outfit) and the fixed time, situation and world lines reach the image model — the guidance lines in this block do not — so write the event, the situation and the outfit family you chose into your own lines.",   /* 맨 끝 네 문장(2026-12-15 지시문 검토 4묶음 — C059 잔잔한 순간 + 사건, I118 출력과 다른 비율, S216 활동 물건이 구도 밖, 제출본엔 채운 줄만 간다 — lib/casual-tree-v2.js freeSubmit) · 끝 두 문장(2026-11-13 — 팔 · 물속 발 사고, 자유 설계가 「작업대에서 손보기」 한 틀로 굳음. 그 틀은 우리 자세 추천에 넣었다) */
    recent: "Recent scenes to avoid: {recent}.",
    /* 이 공방에서 요즘 자주 쓴 소품 · 놀이(2026-12-03 — 고리 던지기 · 종이배 · 경주가 카드마다 되풀이, 사용자 「겹치는 소품 피하기는 그 공방내에서만 피하게 하면 되지 않나?」) —
       계획기(tools/casual-plan.cjs freeOften)가 이 공방 그림 저장소 기록의 최근 자유 설계 서른 컷(채운 Place · Activity)에서 oftenMotifs 를 세어 세 번 넘는 것(많은 차례로 다섯까지)의 열쇠를
       장면 칸 often 에 적는다 — 다른 공방 기록은 안 읽는다. 조립부가 Recent 줄 바로 뒤에, 스물다섯 낱말까지(넘으면 뒤 것부터 뺀다) */
    often: "Used often lately in this atelier — pick something else: {often}.",
    oftenMotifs: [
      { key: 'race', en: 'races or contests', rx: '\\brac(?:e|es|ing)\\b|relay|contest|tournament|competition|championship|finish (?:line|gate|arch|bell|ring)' },
      { key: 'ring_toss', en: 'ring toss', rx: 'ring[- ]toss|\\bhoops?\\b|rope[- ]loop|\\bquoits?\\b' },
      { key: 'paper_boat', en: 'paper boats', rx: 'paper[- ]boats?|(?:toy|model|tiny|little|miniature|small)(?: [\\w-]+)? boats?\\b|boat[- ]race' },
      { key: 'confetti', en: 'confetti or streamers', rx: 'confetti|streamers?|garlands?|party popper|bunting|paper petals' },
      { key: 'petals', en: 'petal showers', rx: '(?:shower|swirl|cloud|flurry|rain) of (?:[\\w-]+ )*?petals|petals? (?:drift|shower|rain|swirl)' },
      { key: 'balloon', en: 'balloons', rx: 'balloons?' },
      { key: 'kite', en: 'kites', rx: '\\bkites?\\b' },
      { key: 'paper_fan', en: 'paper fans', rx: '(?:paper|folding|folded) (?:[\\w-]+ )?fans?\\b' },
      { key: 'lantern', en: 'lanterns', rx: 'lanterns?' },
      { key: 'pancake', en: 'pancake flips', rx: 'pancakes?|cr[eê]pes?' },
      { key: 'pastry', en: 'cakes and pastries', rx: 'pastr|\\bcakes?\\b|croquembouche|confection|souffl|dough|\\bbread\\b|\\bbuns?\\b|cookies?|chocolate|candy|sugar' },
      { key: 'ice', en: 'shaved ice', rx: 'shaved[- ]ice|ice[- ]cream|gelato|soft[- ]serve' },
      { key: 'bubble', en: 'bubbles', rx: 'bubbles?\\b' },
      { key: 'glider', en: 'paper planes', rx: 'gliders?|paper (?:air)?planes?' },
      { key: 'note', en: 'folded notes', rx: '(?:folded|blank|secret|love) (?:[\\w-]+ )?(?:notes?|envelopes?|letters?|cards?)\\b|message bottle' },
      { key: 'missed', en: 'missed departures', rx: '\\bmissed\\b|last (?:bus|train|tram|ferry|boarding|carriage|cabin|caravan)|departing (?:ferry|train|tram|cabin|bus)|closing (?:[\\w-]+ )?doors?' },
      { key: 'umbrella', en: 'umbrellas', rx: 'umbrellas?' },
      { key: 'firework', en: 'fireworks', rx: 'fireworks?|sparklers?' },
      { key: 'origami', en: 'paper cranes', rx: 'paper cranes?|origami' },
      /* 2026-12-22 넷 더(붙잡기 · 옷자락 걸림 · 페리 · 아침 식탁 — GPT 세션 7,266장면을 세어 보니 12월 22 · 11 · 9 · 8%, 사용자 「셋 다 진행」) */
      { key: 'catch', en: 'last-second catches', rx: '\\bcatch(?:es|ing)?\\b(?! (?:on|against|in|under|lightly)\\b)|\\blung(?:es?|ing)\\b' },
      { key: 'snag', en: 'snagged clothes', rx: '\\b(?:snag\\w*|hook(?:s|ed)|trapped|pinched)\\b[^.;]{0,60}\\b(?:overskirt|skirt|wrap|sarong|apron|cape|hem|robe|sash|shawl|drape|sleeve|scarf|ribbon)\\b|\\b(?:rail|latch|hook|handle|chair|gate|door|turnstile|clasp|branch|hinge)\\b[^.;]{0,30}\\bcaught (?:the|her)\\b[^.;]{0,40}\\b(?:overskirt|skirt|wrap|sarong|apron|cape|hem|robe|sash|shawl|drape|sleeve)\\b|\\b(?:overskirt|skirt|wrap|sarong|apron|cape|hem|robe|sash|shawl|drape|sleeve|scarf|ribbon)\\b[^.;]{0,50}\\b(?:catch(?:es)?|caught|snag\\w*|hook\\w*|trapped|pinched|jammed)\\b[^.;]{0,20}\\b(?:on|in|under|between|against|beneath|by)\\b' },
      { key: 'ferry', en: 'ferries', rx: '\\bferr(?:y|ies)\\b' },
      { key: 'breakfast', en: 'breakfasts', rx: '\\bbreakfasts?\\b' }
    ],
    recentNone: "none yet",
    lines: ["Place: …", "Activity: …", "Pose: …", "Framing: …"],
    /* 갈래는 큰 범위만 · 상황은 열기(사용자 2026-11-11 「상황도 열어주자. 옷도 이제 큰범위로만 지정해줘. 수영복갈래면 우리쪽에서 선택해도 되고, 본인이 골라도 되는데, 최대한 우리쪽에 없는걸 고르게」) */
    family: "Outfit family (required): {family} — any {family} outfit; you may pick one from our outfit catalog (outfit-catalog.md in this pack) or design your own, but prefer one that is not in it.",
    situ: "Situation (required): right now — {situ}.",
    /* {family} 자리는 짧은 이름 — 문장 안에 두 번 들어가 트리 표의 긴 영어 글을 넣으면 깨진다(삼국지 공방과 같은 이름) */
    familyNames: { lingerie: 'lingerie-inspired', swimwear: 'swimwear', roleplay: 'role-play costume' },
    situFree: "Situation (required): a situational exposure moment of your own design that fits the scene — prefer one that is not among ours: clothes soaked by rain or a splash, clothes caught by a strong gust of wind, a top worn half undone, a strap slipped off the shoulder, a hem knotted up under the bust, an outer layer tied around the waist, a sheen of sweat from heat, a backlit silhouette through thin fabric, a skirt slit fallen open, sleeves pushed up with one more button undone, a tie or scarf pulled loose.",
    outfit: "Outfit: …",
    outfitFree: "Outfit: … (a revealing, fashionable outfit that is not in our outfit catalog — outfit-catalog.md in this pack)",
    /* 자유 설계 칸의 사건(2026-11-29 — 포켓몬공방 FREE_SCENE.event 에서 옮김, 계획의 evkind · 표 event_kinds) — 그 사람에게서 나오는 사건을 맡은 쪽이 짓는다: 원소 · 성질 · 성격 때문에 일어나는 일,
       진행 중인 순간, 주변의 반응, 넓은 구도. 「…」 줄들 바로 뒤에 */
    event: "Event (required — kind: {kind}): above all, this is not an ordinary everyday moment. Build the scene around one event of this kind that is happening to her, or because of her, right now — born from her element's nature, her traits or her personality (what would only happen to her?), showing in the place and the things around her, never in her clothes. Show it mid-way: what has just happened, what her whole body is doing about it, and how the place and the people around her react.",
    /* 자유 설계 칸 사건의 거리(2026-11-30 사용자 「응 자유칸 주문에도 넣어줘」 — 장면 컷 사건이 가까운 컷도 받게 된 뒤): 가까이도 · 넓게도, 묶음의 다른 사건 컷과 거리를 엇갈리게. 스무 낱말 */
    eventDistance: "Event distance: close (chest-up, waist-up, face close-up), cause and reaction in frame, or wide — unlike this set's other events."
  };
  var WORLD_SHORT = {
    head: "A full-body vertical 2:3 (1024×1536) character card image of an adult woman — {concept}",
    /* 금지 나열을 뺐다(2026-11-11 감사 E2 — Her 줄의 「long face」 · 「softly square face」 · 가는 눈을 이 줄이 다시 막았다. 원소 금 판타지 두 쌍에서 긴 얼굴이 세지지 않아 사용자 「넣어주고」) */
    face: "Face proportions: her face outline follows her own Face line below, never stretched or heavy; any crown or headpiece sits above her hairline. Her eyes keep the shape and size described above.",
    pose: "standing confidently, her body turned slightly while her face looks toward the viewer",
    /* 카메라는 얼굴 높이 · 고개 수평(2026-11-10 — 사용자 「세계컷 만드는중인데 그 고개를 뒤로 젖히다보니 일상컷도 다 고개를 젖히거나 하관이 길어지게 나와」. 가슴 높이 카메라는 얼굴을 아래에서 올려다봐 턱 밑이 보이고 하관이 길어졌다 — 포켓몬 공방과 같은 문장) */
    composition: "Composition: vertical 2:3 full-body framing with modest headroom and clear space below the boots — the whole figure from the top of her head or headpiece to both feet stays inside the frame, occupying about four-fifths of the image height, with the same camera distance in every world; her hands stay inside the frame. Camera level with her face with natural portrait perspective; her head level, chin neither raised nor tucked — no upward perspective on her face, no wide-angle distortion, no low angle, no close crop.",
    light: "Light: the scene's own light, rendered the way this style renders light and skin.",
    end: "One figure only, natural hands with five fingers; no text or numbers except her element's own chemical symbol ({symbol}) and atomic number ({number}) — and those only as part of the scene: engraved, embroidered or glowing on her costume, a banner, a sign or a machine, never as a floating label, corner badge, periodic-table tile, caption or overlay on the picture; no logo or watermark.",
    guard: { fantasy: "", steampunk: "", mecha: "" }
  };

  var CASUAL = {
    input: "INPUT: the attached image is the approved character — her {world_en} card; keep her. Do not reuse earlier conversation images.",
    /* 층마다 CHARACTER 한 문장. {nation_en}·{symbol}·{family_en}·{object} 는 설계표에서. 얼굴·머리·몸은 첨부 그대로, 옷만 바꾼다 */
    character: {
      root: "CHARACTER: the same woman as the attached image — the personification of {nation_en} ({symbol}), seen in her everyday life. Keep her face, eye and hair colors, haircut, skin tone and body proportions; expression and hair motion may change, and her hair may be worn differently only as SCENE's Hair line says. Her element shows ONLY as a small accessory, an object around her, or the object PROP says she holds — never in the outfit's colours, patterns or cut, never as armor, regalia or a costume.",
      lord: "CHARACTER: the same woman as the attached image — the personification of {family_en}, of the {nation_en} Nation, seen in her everyday life. Keep her face, eye and hair colors, haircut, skin tone and body proportions; expression and hair motion may change, and her hair may be worn differently only as SCENE's Hair line says. The substance shows ONLY as a small accessory, an object around her, or the object PROP says she holds — never in the outfit's colours, patterns or cut, never as armor, regalia or a costume.",
      citizen: "CHARACTER: the same woman as the attached image — a citizen of the {nation_en} Nation, a personification of {object}, seen in her everyday life. Keep her face, eye and hair colors, haircut, skin tone and body proportions; expression and hair motion may change, and her hair may be worn differently only as SCENE's Hair line says. That object shows ONLY as a small accessory or a small object around her, never worn as a costume; she holds it only when PROP says so — her clothes are the ordinary outfit SCENE describes, in that outfit's own colours, patterns and cut."
    },
    /* 시간대 — 계절·날씨 뒤. 비우면 싣지 않는다(사용자 2026-10-30 「일상컷에 시간대」) */
    times: [
      { key: 'morning', ko: '아침', en: 'early morning — low clean light, long soft shadows' },
      { key: 'noon', ko: '한낮', en: 'midday — bright even light' },
      { key: 'golden', ko: '해 질 녘', en: 'golden hour — warm low sun, long shadows' },
      { key: 'dusk', ko: '땅거미', en: 'dusk — blue hour, lights coming on' },
      { key: 'night', ko: '밤', en: 'night — the scene lit by lamps, screens or windows, dark outside' },
      { key: 'neon', ko: '네온 밤', en: 'night under neon and signage light, coloured reflections' },
      { key: 'lamplight', ko: '등불', en: 'warm lamplight or candlelight indoors, the rest in shadow' },
      { key: 'dawn', ko: '새벽', en: 'dawn — the first pale light, cool and quiet, the sky just turning' },
      { key: 'forenoon', ko: '오전', en: 'late morning — clear fresh daylight, soft short shadows' },
      { key: 'overcast', ko: '흐린 낮', en: 'an overcast day — soft, shadowless grey-white light' },
      { key: 'day_indoor', ko: '낮 실내', en: 'daytime indoors — bright, even light filling the room' },
      { key: 'fluorescent', ko: '형광등', en: 'cool white overhead light, flat and bright' }
    ],
    /* 머리 변화 — 첨부 그림의 색·길이는 지키고 매무새만(사용자 2026-10-30) */
    hairs: [
      { key: 'tied', ko: '묶음', en: 'her hair tied up in a loose bun or ponytail — same colour and length as the attached image, a few strands loose' },
      { key: 'down', ko: '풀어 내림', en: 'her hair let down loose over her shoulders — same colour and length as the attached image' },
      { key: 'braid', ko: '땋음', en: 'her hair in a single loose braid over one shoulder — same colour and length as the attached image' },
      { key: 'hat', ko: '모자·후드', en: 'a casual hat, cap or hood that suits the outfit, her hair showing beneath it — same colour and length as the attached image' },
      { key: 'wet', ko: '젖은 머리', en: 'her hair wet and slicked back or dripping — same colour and length as the attached image' },
      { key: 'half_up', ko: '반묶음', en: 'her hair worn half-up, half-down — the top section tied back, the rest falling loose — same colour and length as the attached image' },
      { key: 'messy_bun', ko: '똥머리', en: 'her hair twisted up into a high, loose bun with soft strands falling around her face — same colour and length as the attached image' },
      { key: 'side_tail', ko: '옆으로 묶기', en: 'her hair gathered into a loose low ponytail over one shoulder — same colour and length as the attached image' },
      { key: 'twin_tails', ko: '양갈래', en: 'her hair in two low, loose twin tails — same colour and length as the attached image' },
      { key: 'pinned_up', ko: '핀으로 틀어올림', en: 'her hair twisted up at the back of her head and held with a simple hairpin or clip, a few strands loose — same colour and length as the attached image' },
      { key: 'one_side', ko: '한쪽으로 넘김', en: 'her hair swept over to one side, falling over one shoulder — same colour and length as the attached image' },
      { key: 'tucked', ko: '귀 뒤로 넘김', en: 'her hair tucked neatly behind both ears — same colour and length as the attached image' },
      { key: 'hairband', ko: '머리띠', en: 'a soft hairband pushing her hair back from her face — same colour and length as the attached image' },
      { key: 'sheep_towel', ko: '찜질방 양머리', en: 'her hair tucked up under a small towel rolled into the round sheep-ear head wrap of a Korean jjimjilbang, a few strands loose at her temples — same colour as the attached image' }   /* 2026-12-09 사용자 「머리장식에 찜질방 양머리」 — 찜질방 · 사우나(장소 특징 k_sauna)에서만 */
      /* 2026-11-26 사용자 「일상컷 머리연출도」 — 다섯뿐이라 일상컷 머리가 비슷해 보였다. 묶음 · 땋음 · 반묶음 · 똥머리 · 옆 · 양갈래 · 핀은 긴 머리만(트리 ambience.hair long · short_hairs) */
    ],
    /* ── 2026-11-09 삼국지 공방에서 옮김(사용자 「element 쪽도 생성기 구조 sam 쪽에 맞추자. 간결버전에 일상컷도 간결, 갈래추가」) ── */
    /* 옷 색 — 일상컷만(사용자 2026-11-08 「일상컷 생성 옵션에 의상색 관련 다양성은 없었나?」 → 「응 넣어줘」). 색 말이 없는 옷은 모델이 흰색 · 아이보리 · 베이지로 몰렸다.
       고르면 Outfit 줄 끝에 붙는다(GPT 구조형도 그 칸 그대로). 비우면 예전처럼 옷 제 색. 옷 이름에 색 · 무늬가 박힌 것(colorFixed)은 붙이지 않는다 — 메이드 블랙 · 크리스마스 레드 그대로.
       묶음 도구(tools/casual-plan.cjs)는 한 카드 묶음의 장면 컷마다 서로 다른 갈래를 나눠 준다. 세력색 금지(WARDROBE · OUTPUT)는 그대로 */
    /* 구체 색(shades — 2026-11-16 사용자 「수영복 중에 색이 분홍색으로 지정되어 있는게 있어?」 → 「응 너무 많아」 → 「응 그렇게 진행해줘」).
       묶음 글(en)을 지시문에 그대로 주면 GPT 가 「such as」 의 맨 앞 예시를 골랐다(파스텔 → 분홍 · 비비드 → 체리 레드 · 어스톤 → 카멜).
       이제 지시문엔 묶음 안 shade 하나의 en 만 — 그 색 하나, 예시 나열 없이. 계획기가 덜 쓴 shade · 머리색과 다른 갈래(hue)로 정해 장면 shade 에 적고,
       shade 가 없으면(옛 계획 · 생성기에서 묶음만 고른 것) 조립부가 카드 | 세계 | 번호로 늘 같은 하나를 고른다(머리 hue 는 피함). 묶음 en 은 고르개 설명으로 남는다 */
    colors: [
      { key: 'pastel', ko: '파스텔', en: 'a soft pastel palette such as powder pink, baby blue, mint or lavender', shades: [
        { key: 'powder_pink', ko: '파우더 핑크', en: 'soft pastel powder pink', hue: 'pink' }, { key: 'baby_blue', ko: '베이비 블루', en: 'soft pastel baby blue', hue: 'blue' },
        { key: 'mint', ko: '민트', en: 'soft pastel mint green', hue: 'green' }, { key: 'lavender', ko: '라벤더', en: 'soft pastel lavender', hue: 'purple' },
        { key: 'butter', ko: '버터 옐로', en: 'soft pastel butter yellow', hue: 'yellow' }, { key: 'peach', ko: '피치', en: 'soft pastel peach', hue: 'orange' }] },
      { key: 'vivid', ko: '비비드 원색', en: 'one bright, saturated colour such as cherry red, cobalt blue, sunflower yellow or kelly green', shades: [
        { key: 'cherry', ko: '체리 레드', en: 'bright cherry red', hue: 'red' }, { key: 'cobalt', ko: '코발트 블루', en: 'bright cobalt blue', hue: 'blue' },
        { key: 'sunflower', ko: '해바라기 노랑', en: 'bright sunflower yellow', hue: 'yellow' }, { key: 'kelly', ko: '켈리 그린', en: 'bright kelly green', hue: 'green' },
        { key: 'tangerine', ko: '탠저린', en: 'bright tangerine orange', hue: 'orange' }, { key: 'fuchsia', ko: '푸크시아', en: 'bright fuchsia', hue: 'pink' }] },
      { key: 'earth', ko: '어스톤', en: 'warm earth tones such as camel, olive, rust, chocolate or burgundy', shades: [
        { key: 'camel', ko: '카멜', en: 'warm camel', hue: 'brown' }, { key: 'olive', ko: '올리브', en: 'muted olive green', hue: 'green' },
        { key: 'rust', ko: '러스트', en: 'burnt rust orange', hue: 'orange' }, { key: 'chocolate', ko: '초콜릿', en: 'deep chocolate brown', hue: 'brown' },
        { key: 'burgundy', ko: '버건디', en: 'dark burgundy', hue: 'red' }, { key: 'sand', ko: '샌드', en: 'warm sand beige', hue: 'brown' }] },
      { key: 'mono', ko: '모노톤 블랙', en: 'a monochrome palette of black and charcoal with at most one white or grey accent', shades: [
        { key: 'jet', ko: '블랙', en: 'solid jet black', hue: 'black' }, { key: 'charcoal', ko: '차콜', en: 'charcoal grey', hue: 'grey' },
        { key: 'black_white', ko: '블랙 앤 화이트', en: 'black with a single crisp white accent', hue: 'black' }, { key: 'graphite', ko: '그래파이트', en: 'graphite grey with black trim', hue: 'grey' }] },
      { key: 'jewel', ko: '주얼톤', en: 'rich jewel tones such as emerald, sapphire, amethyst or wine red', shades: [
        { key: 'emerald', ko: '에메랄드', en: 'deep emerald green', hue: 'green' }, { key: 'sapphire', ko: '사파이어', en: 'deep sapphire blue', hue: 'blue' },
        { key: 'amethyst', ko: '자수정', en: 'deep amethyst purple', hue: 'purple' }, { key: 'wine', ko: '와인', en: 'deep wine red', hue: 'red' },
        { key: 'teal', ko: '딥 틸', en: 'deep peacock teal', hue: 'teal' }, { key: 'topaz', ko: '토파즈', en: 'deep topaz gold', hue: 'yellow' }] },
      { key: 'denim', ko: '데님 · 인디고', en: 'denim blues and indigo, with white or cream as the only second colour', shades: [
        { key: 'light_wash', ko: '연청', en: 'light-wash denim blue', hue: 'blue' }, { key: 'mid_wash', ko: '중청', en: 'mid-wash denim blue', hue: 'blue' },
        { key: 'indigo', ko: '인디고', en: 'dark indigo denim', hue: 'blue' }, { key: 'denim_white', ko: '데님과 흰색', en: 'denim blue with crisp white', hue: 'blue' },
        { key: 'chambray', ko: '샴브레이', en: 'pale chambray blue', hue: 'blue' }] },
      { key: 'pattern', ko: '무늬', en: 'a clear pattern such as a floral print, bold stripes, gingham or plaid, in two or three cheerful colours', multi: true, shades: [
        { key: 'floral', ko: '꽃무늬', en: 'a small floral print in coral and cream', hue: 'orange' }, { key: 'stripe', ko: '줄무늬', en: 'bold navy-and-white stripes', hue: 'blue' },
        { key: 'gingham', ko: '깅엄', en: 'red-and-white gingham', hue: 'red' }, { key: 'plaid', ko: '체크', en: 'green-and-navy tartan plaid', hue: 'green' },
        { key: 'polka', ko: '물방울', en: 'black-and-white polka dots', hue: 'black' }, { key: 'leaf', ko: '잎무늬', en: 'a tropical leaf print in green and sunny yellow', hue: 'green' },
        { key: 'lilac_stripe', ko: '라일락 줄무늬', en: 'lilac-and-white stripes', hue: 'purple' }] },
      { key: 'neutral', ko: '화이트 · 뉴트럴', en: 'clean neutrals such as white, ivory, oatmeal or soft grey', shades: [
        { key: 'white', ko: '화이트', en: 'crisp white', hue: 'white' }, { key: 'ivory', ko: '아이보리', en: 'warm ivory', hue: 'white' },
        { key: 'oatmeal', ko: '오트밀', en: 'soft oatmeal', hue: 'brown' }, { key: 'soft_grey', ko: '소프트 그레이', en: 'soft dove grey', hue: 'grey' },
        { key: 'stone', ko: '스톤 베이지', en: 'pale stone beige', hue: 'brown' }, { key: 'taupe', ko: '토프', en: 'warm taupe', hue: 'brown' }] },
      /* 2026-11-29 「1~5 다 해줘」 4. 색 — 메탈릭 · 네온 · 더스티 · 딥 다크(어스톤 · 모노톤 · 주얼톤은 이미 있다), 묶음마다 구체 색 여섯 */
      { key: 'metallic', ko: '메탈릭', en: 'a metallic finish such as champagne gold, rose gold, liquid silver or gunmetal', shades: [
        { key: 'champagne_gold', ko: '샴페인 골드', en: 'shimmering champagne-gold metallic', hue: 'yellow' }, { key: 'rose_gold', ko: '로즈 골드', en: 'soft rose-gold metallic', hue: 'pink' },
        { key: 'liquid_silver', ko: '리퀴드 실버', en: 'liquid silver metallic', hue: 'grey' }, { key: 'gunmetal', ko: '건메탈', en: 'dark gunmetal metallic', hue: 'grey' },
        { key: 'bronze_metal', ko: '브론즈', en: 'burnished bronze metallic', hue: 'brown' }, { key: 'copper_metal', ko: '코퍼', en: 'polished copper metallic', hue: 'orange' }] },
      { key: 'neon', ko: '네온 · 형광', en: 'one fluorescent neon colour such as neon lime, hot pink or electric blue', shades: [
        { key: 'neon_lime', ko: '네온 라임', en: 'neon lime green', hue: 'green' }, { key: 'hot_pink', ko: '핫핑크', en: 'hot neon pink', hue: 'pink' },
        { key: 'electric_blue', ko: '일렉트릭 블루', en: 'vivid electric blue', hue: 'blue' }, { key: 'neon_orange', ko: '네온 오렌지', en: 'fluorescent neon orange', hue: 'orange' },
        { key: 'acid_yellow', ko: '애시드 옐로', en: 'acid neon yellow', hue: 'yellow' }, { key: 'ultraviolet', ko: '울트라 바이올렛', en: 'vivid ultraviolet purple', hue: 'purple' }] },
      { key: 'dusty', ko: '더스티 · 뮤트', en: 'soft muted dusty tones such as dusty blue, sage, lilac or clay pink', shades: [
        { key: 'dusty_blue', ko: '더스티 블루', en: 'muted dusty blue', hue: 'blue' }, { key: 'dusty_sage', ko: '더스티 세이지', en: 'dusty grey-sage green', hue: 'green' },
        { key: 'dusty_lilac', ko: '더스티 라일락', en: 'dusty muted lilac', hue: 'purple' }, { key: 'muted_coral', ko: '뮤트 코랄', en: 'soft muted coral', hue: 'orange' },
        { key: 'clay_pink', ko: '클레이 핑크', en: 'soft clay pink', hue: 'pink' }, { key: 'mushroom', ko: '머쉬룸 그레이지', en: 'mushroom greige', hue: 'brown' }] },
      { key: 'deep', ko: '딥 다크', en: 'deep dark tones such as midnight navy, pine green, oxblood or aubergine', shades: [
        { key: 'midnight_navy', ko: '미드나잇 네이비', en: 'deep midnight navy', hue: 'blue' }, { key: 'pine', ko: '파인 그린', en: 'dark pine green', hue: 'green' },
        { key: 'oxblood', ko: '옥스블러드', en: 'deep oxblood red', hue: 'red' }, { key: 'aubergine', ko: '오베르진', en: 'dark aubergine purple', hue: 'purple' },
        { key: 'espresso', ko: '에스프레소', en: 'dark espresso brown', hue: 'brown' }, { key: 'ink_teal', ko: '잉크 틸', en: 'deep ink teal', hue: 'teal' }] },
      /* 여러 색 조합(2026-12-07 사용자 「일상컷에 단색 의상이 많은데 이걸 여러 색상을 조합하는 것도 검토해줘」 → 「응 진행해줘」) — 투톤 · 톤온톤 · 포인트 · 컬러 블록.
         multi: 여러 색 묶음(무늬 pattern 도 — 계획기가 한 묶음 안 여러 색 · 단색 반반, tools/casual-plan.cjs colorize), line: Outfit 줄 끝 글(없으면 colorLine, {color} = shade en — 새 넷은 늘 shade, 묶음 글이 안 들어간다),
         shade 의 hues: 든 색 갈래 전부(머리색 피하기 · 묶음 안 같은 hue 피하기 — 계획기 shadeize · 조립부 autoShade), hue 는 대표(첫 색). 새 계획부터 — 옛 묶음 · shade 글은 그대로 */
      { key: 'twotone', ko: '투톤 대비', en: 'two clearly contrasting colours such as navy and crisp white, black and camel, or cherry red and cream', multi: true,
        line: ' — in two clearly contrasting colours, {color}, each on its own piece or panel; both colours read clearly at first glance', shades: [
        { key: 'navy_white', ko: '네이비 · 화이트', en: 'navy blue and crisp white', hue: 'blue', hues: ['blue', 'white'] }, { key: 'black_camel', ko: '블랙 · 카멜', en: 'black and warm camel', hue: 'black', hues: ['black', 'brown'] },
        { key: 'red_cream', ko: '체리 레드 · 크림', en: 'cherry red and cream', hue: 'red', hues: ['red', 'white'] }, { key: 'green_ivory', ko: '포레스트 그린 · 아이보리', en: 'forest green and ivory', hue: 'green', hues: ['green', 'white'] },
        { key: 'cobalt_lemon', ko: '코발트 · 레몬', en: 'cobalt blue and lemon yellow', hue: 'blue', hues: ['blue', 'yellow'] }, { key: 'choc_pink', ko: '초콜릿 · 파우더 핑크', en: 'chocolate brown and powder pink', hue: 'brown', hues: ['brown', 'pink'] },
        { key: 'charcoal_mustard', ko: '차콜 · 머스터드', en: 'charcoal grey and mustard yellow', hue: 'grey', hues: ['grey', 'yellow'] }, { key: 'burgundy_blush', ko: '버건디 · 블러시', en: 'burgundy and blush pink', hue: 'red', hues: ['red', 'pink'] }] },
      { key: 'tonal', ko: '톤온톤', en: 'layered tones of one colour, light to dark, such as sage, olive and pine greens', multi: true,
        line: ' — in {color}, lighter and darker shades of one colour on different pieces; the tonal layering reads clearly at first glance', shades: [
        { key: 'tonal_green', ko: '그린 톤온톤', en: 'layered greens — sage, olive and deep pine', hue: 'green', hues: ['green'] }, { key: 'tonal_blue', ko: '블루 톤온톤', en: 'layered blues — sky, cornflower and navy', hue: 'blue', hues: ['blue'] },
        { key: 'tonal_pink', ko: '핑크 톤온톤', en: 'layered pinks — blush, rose and deep berry', hue: 'pink', hues: ['pink'] }, { key: 'tonal_brown', ko: '브라운 톤온톤', en: 'layered browns — sand, camel and chocolate', hue: 'brown', hues: ['brown'] },
        { key: 'tonal_purple', ko: '퍼플 톤온톤', en: 'layered purples — lilac, lavender and plum', hue: 'purple', hues: ['purple'] }, { key: 'tonal_grey', ko: '그레이 톤온톤', en: 'layered greys — dove, slate and charcoal', hue: 'grey', hues: ['grey'] }] },
      { key: 'pop', ko: '뉴트럴 + 포인트', en: 'a neutral base with one bright accent piece, such as crisp white with a cherry-red piece', multi: true,
        line: ' — {color}; the single accent piece stands out clearly at first glance', shades: [
        { key: 'white_red', ko: '화이트 + 레드 포인트', en: 'mostly crisp white with one bright cherry-red piece or trim', hue: 'white', hues: ['white', 'red'] }, { key: 'black_cobalt', ko: '블랙 + 코발트 포인트', en: 'mostly black with one cobalt-blue piece or trim', hue: 'black', hues: ['black', 'blue'] },
        { key: 'oat_emerald', ko: '오트밀 + 에메랄드 포인트', en: 'mostly oatmeal beige with one emerald-green piece or trim', hue: 'brown', hues: ['brown', 'green'] }, { key: 'grey_pink', ko: '그레이 + 핫핑크 포인트', en: 'mostly dove grey with one hot-pink piece or trim', hue: 'grey', hues: ['grey', 'pink'] },
        { key: 'navy_yellow', ko: '네이비 + 옐로 포인트', en: 'mostly navy with one sunflower-yellow piece or trim', hue: 'blue', hues: ['blue', 'yellow'] }, { key: 'camel_burgundy', ko: '카멜 + 버건디 포인트', en: 'mostly camel with one burgundy piece or trim', hue: 'brown', hues: ['brown', 'red'] },
        { key: 'ivory_teal', ko: '아이보리 + 틸 포인트', en: 'mostly ivory with one deep-teal piece or trim', hue: 'white', hues: ['white', 'teal'] }] },
      { key: 'block', ko: '컬러 블록', en: 'bold colour-blocking in three colours such as tangerine, teal and white', multi: true,
        line: ' — colour-blocked in {color}, bold separate panels of each; every colour reads clearly at first glance', shades: [
        { key: 'block_tangerine', ko: '탠저린 · 틸 · 화이트', en: 'tangerine, teal and white', hue: 'orange', hues: ['orange', 'teal', 'white'] }, { key: 'block_fuchsia', ko: '푸크시아 · 코발트 · 레몬', en: 'fuchsia, cobalt and lemon yellow', hue: 'pink', hues: ['pink', 'blue', 'yellow'] },
        { key: 'block_red', ko: '레드 · 네이비 · 화이트', en: 'red, navy and white', hue: 'red', hues: ['red', 'blue', 'white'] }, { key: 'block_mustard', ko: '머스터드 · 러스트 · 크림', en: 'mustard, rust and cream', hue: 'yellow', hues: ['yellow', 'orange', 'white'] },
        { key: 'block_mint', ko: '민트 · 라일락 · 버터', en: 'mint, lilac and butter yellow', hue: 'green', hues: ['green', 'purple', 'yellow'] }] }
    ],
    /* 색상 갈래(hue)와 머리색 읽기 — 머리색 영어 글(lib/look-spec.js VOCAB_EN.hair_color)에서 위부터 처음 걸린 갈래. 못 읽으면 피하지 않는다(분홍 머리에 분홍 옷 X) */
    hues: ['pink', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'brown', 'black', 'white', 'grey'],
    hairHue: [
      ['pink', '\\b(?:pink|rose|magenta|fuchsia|cherry-blossom|blush|peach-pink)\\b'],
      ['red', '\\b(?:red|crimson|scarlet|wine|burgundy|ruby|cinnabar|blood)\\b'],
      ['orange', '\\b(?:orange|copper|rust|amber|coral|ember|tangerine|terracotta)\\b'],
      ['yellow', '\\b(?:yellow|gold|golden|blonde|honey|lemon|sulfur|wheat)\\b'],
      ['green', '\\b(?:green|emerald|jade|mint|olive|lime|chartreuse|verdigris)\\b'],
      ['teal', '\\b(?:teal|aqua|cyan|turquoise)\\b'],
      ['blue', '\\b(?:blue|azure|navy|cobalt|sapphire|indigo|sky)\\b'],
      ['purple', '\\b(?:purple|violet|lavender|lilac|plum|amethyst|mauve)\\b'],
      ['brown', '\\b(?:brown|chestnut|auburn|caramel|bronze|cedar|chocolate|brass)\\b'],
      ['black', '\\b(?:black|jet|ink|soot|obsidian|onyx|kohl)\\b'],
      ['white', '\\b(?:white|platinum|ivory|cream|pearl|snow|silver-white)\\b'],
      ['grey', '\\b(?:grey|gray|silver|ash|steel|iron|pewter|lead|slate)\\b']
    ],
    colorLine: ' — in {color}; the outfit colour reads clearly at first glance',
    /* 세계컷 색 · 디테일(2026-12-11 사용자 「1,2,3 다 해줘」 — 일상컷이 고른 세계컷의 색 조합 · 특징을 더 싣게). 계획기(tools/casual-plan.cjs worldize)가 세계 묶음마다
       세계컷 색(scene.wcol) 넷 · 세계컷 디테일(scene.wdet) 셋을 적고, 조립(lib/prompt-element.js casualDetailsV2)이 Outfit 줄 바로 뒤에 한 줄씩 — 짧은 · 긴 · 구조 꼴 모두.
       colour — 고른 세계컷이 우리 1안 · 2안이면 그 안의 팔레트 글({palette} = paletteText), colourFree — GPT 설계(refFree)거나 팔레트 글이 없으면 첨부 그림만.
       detail 이 붙은 짧은 꼴은 머리 장식 줄을 headwear 로(물건은 그대로 두고 무늬 하나만 건너온다), 긴 꼴은 WARDROBE 뒤에 long 한 줄(위 줄들의 「옷에 팔레트 · 무늬 금지」 의 예외) */
    worldCut: {
      colour: "World colours: this everyday outfit takes the colour combination of her outfit in the attached image — {palette}: its first, base colour as the outfit's main colour, the other colours on the secondary pieces and any accent only as small accents. It stays an everyday outfit in those colours, not the costume.",
      colourFree: "World colours: this everyday outfit takes the same colour combination as her outfit in the attached image — its base colour as the outfit's main colour, its other colours on the secondary pieces and its accent only as small accents. It stays an everyday outfit in those colours, not the costume.",
      detail: "World detail: one signature pattern, trim or motif from her outfit in the attached image carries over into this everyday outfit — as a print, a trim, embroidery or a small panel. Only that motif carries over, never the costume, armour, headpiece or regalia itself.",
      headwear: "Leave behind every piece she wears in the attached image — no crown, tiara, helmet, feathers, headpiece, hairpins from it, armour or regalia; only the one motif World detail names carries over, as a pattern on the everyday outfit. Her hair is styled for the everyday outfit, with at most one small accessory.",
      long: "WORLD CUT: SCENE's World colours and World detail lines are the one exception to the rules above that keep the attached image's palette, patterns and her element out of the clothes — follow them exactly, on an everyday outfit; the attached image's garment, armour, headpiece and regalia still stay behind."
    },
    colorFixed: '\\b(?:black|white|red|green|denim|cream|navy|pink|blue|grey|gray|pastel|crimson|scarlet|ivory|beige|floral|striped|stripes|plaid|gingham|leopard|camo|camouflage|tartan|polka)\\b',
    /* 데니어(실 굵기) — 일상컷 옷의 비침, 노출 단계(skin_exposure)와 따로(사용자 2026-11-08 「데니어 설정값 넣어서 랜덤하게 설정될 수 있게 해줘. 기존 노출설정값 과는 별개로」).
       오프숄더 니트 25데니어 시험(장료)에서 니트가 은은히 비쳤고, 가죽 일상 시험(조운)에서 25데니어 이너는 가슴까지 비쳐 — 상의는 40데니어부터, 가슴은 늘 불투명 안감, 타이츠 · 스타킹만 25데니어까지.
       맞는 옷(denierFit — 니트 · 얇은 천 상의 · 타이츠 · 가죽 옷의 이너)에만 Outfit 줄 끝에 붙는다. 수영복 · 란제리는 붙이지 않는다(denierSkip). 비우면 예전처럼 옷 그대로 */
    deniers: [
      { key: 'd40', ko: '40데니어 — 얇게 비침', top: 40, legs: 25 },
      { key: 'd60', ko: '60데니어 — 은은히 비침', top: 60, legs: 40 },
      { key: 'd80', ko: '80데니어 — 살짝 비침', top: 80, legs: 60 }
    ],
    denierLine: '; fabric weight — its knit or thin-fabric pieces (a top, an inner top or a knit dress) are {top}-denier yarn, semi-sheer so her skin tone and body line show softly through, with a fully opaque lining over the bust and the hips; any tights or stockings are sheer {legs}-denier nylon; shorts, skirts, leather, denim and other heavy materials stay opaque',
    denierFit: '\\b(?:knit|knitted|sweater|cardigan|jumper|pullover|tights|stockings?|pantyhose|leggings|mesh|chiffon|tulle|jersey|ribbed|tee|t-shirt|tank top|camisole|cami|blouse|leather)\\b',
    denierSkip: '\\b(?:bikini|swimsuit|swimwear|swim|lingerie|bralette|bra|corset|garter|negligee|babydoll)\\b',
    /* 상황 노출(2026-11-09 사용자 「1번 … 필수갈래에 넣어줘」) — 옷 갈래가 아니라 어떤 옷에든 얹는 순간 하나. 평범한 옷도 노출이 오른다.
       묶음 도구는 장면 컷 한 장(노출 갈래 · 세계 안 갈래와 다른 컷)에 꼭 하나를 주고, 일곱째 갈래 자유 컷(FREE_DESIGN)에 그와 다른 하나를 준다(2026-11-11). 맞는 옷(fit, skip)에만 Outfit 줄 끝에 붙는다.
       「옷 갈아입는 중」 같은 것은 필터에 잘 걸려 넣지 않는다. 젖어도 천은 불투명 */
    situations: [
      { key: 'wet', ko: '젖은 옷 — 비 · 물 튐', en: 'a sudden rain shower or a splash of water has just soaked her clothes — the damp fabric clings to her body line and darkens in patches, a few wet strands of hair stick to her neck and cheek; the fabric stays opaque',
        enIn: 'a splash of water has just soaked her clothes — the damp fabric clings to her body line and darkens in patches, a few wet strands of hair stick to her neck and cheek; the fabric stays opaque',   /* 실내(장소 특징 indoor) — 비가 아니라 물 튐(2026-11-13) */
        fit: '.', skip: '\\b(?:bikini|swimsuit|swimwear|swim|monokini|towel|bathrobe|sauna|onsen|jjimjilbang)\\b' },
      { key: 'wind', ko: '바람에 날림', en: 'a strong gust of wind catches her clothes — the hem and every loose piece of fabric lift and flutter, pressing tight against her body line on the windward side, her hair blown to one side',
        fit: '\\b(?:skirt|miniskirt|dress|gown|shirt|blouse|robe|coat|trench|cardigan|cape|cloak|scarf|shawl|hanfu|kimono|yukata|qipao|hanbok|chiffon|tulle|slip|kaftan|sarong|pareo|wrap|drape|draped|chiton|peplos|veil|sash|flowing|wide-leg|culottes)\\b', skip: '', not_has: ['indoor'] },
      { key: 'undone', front: true, ko: '반쯤 푼 차림', en: 'she wears her top half undone — the zip or the top buttons open much lower than usual, so the neckline falls open over her collarbones and the inner curve of her chest, the loose edges slipping apart',
        fit: '\\b(?:shirt|blouse|jacket|zip|zipped|zip-up|hoodie|jumpsuit|catsuit|cardigan|buttons?|button-up|button-down|coat|blazer|track|tracksuit|overalls|parka|bomber|vest|waistcoat|uniform|leather jacket|flight suit|robe)\\b', skip: '\\b(?:bikini|swimsuit|lingerie|bralette)\\b' },
      { key: 'strap', ko: '흘러내린 어깨끈', en: 'one strap — or one side of the neckline — has slipped down off her shoulder, baring that whole shoulder and the top of her arm; she leaves it as it is',
        fit: '\\b(?:straps?|strappy|cami|camisole|slip|tank|dress|sundress|gown|off-shoulder|sweater|knit|jumper|tee|t-shirt|top|crop|bra|bralette|bodysuit|leotard|chemise|nightgown|nightdress|negligee|babydoll|corset|bustier|halter|blouse)\\b', skip: '' },
      /* 2026-11-13 — 상황이 넷뿐이라 묶음마다 같은 넷이 돌았다(사용자 「그게 종류가 적은걸로 알아」). 옷 상태만 말하고 팔 동작은 말하지 않는다(손 줄과 부딪힌다). 조건은 lib/casual-tree-v2.js situOk */
      { key: 'knot', front: true, frames: ['waist_up', 'three_quarter', 'full_body', 'environmental'], ko: '밑단을 묶어 올림', en: 'she has knotted the hem of her top up under her bust to keep it out of the way, baring her midriff and waist',
        fit: '\\b(?:shirt|tee|t-shirt|blouse|top|tank|sweater|knit|jumper|jersey|hoodie|flannel)\\b', skip: '\\b(?:bikini|swimsuit|swimwear|lingerie|bralette|dress|gown|bodysuit|leotard|corset|bustier|crop|cropped|knotted|bandeau)\\b' },
      { key: 'waist_tied', frames: ['waist_up', 'three_quarter', 'full_body', 'environmental'], ko: '겉옷을 허리에 묶음', en: 'she has slipped her outer layer off and tied it around her waist by its sleeves, leaving only the fitted inner top over her bare shoulders and arms',
        fit: '\\b(?:jacket|hoodie|cardigan|blazer|coverall|jumpsuit|flannel|overshirt|bomber|track|tracksuit|windbreaker)\\b', skip: '\\b(?:bikini|swimsuit|swimwear|lingerie)\\b' },
      { key: 'sweat', ko: '더위에 밴 땀', en: 'the heat of the place has left a fine sheen on her skin, her top clinging lightly at the collar and the small of her back, a few damp strands at her temples; the fabric stays opaque',
        fit: '.', skip: '\\b(?:towel|bathrobe|coat|parka|fur)\\b', groups: ['spa', 'sports'], place_rx: 'furnace|kiln|sauna|oven|forge|desert|dune|greenhouse|kitchen|galley|gym|hot spring|steam|boiler|stove|jungle|oasis|ranch|summer|saltpan|salt pan|dance' },
      { key: 'sheer_light', ko: '역광에 비친 실루엣', en: 'strong light from behind passes through the thin outer fabric, so the outline of her figure shows as a soft silhouette inside it; the inner layer stays fully opaque',
        fit: '\\b(?:dress|sundress|skirt|shirt|blouse|robe|chiffon|slip|kaftan|linen|tunic|gown|hanfu|drape|draped|chiton|sarong|pareo|nightgown|negligee|yukata)\\b', skip: '\\b(?:leather|denim|bikini|swimsuit|swimwear|latex|vinyl|armou?r)\\b', needs_any: ['window', 'sky'], not_has: ['night'] },
      { key: 'slit', ko: '움직임에 벌어진 트임', en: 'the slit or wrap of her skirt has fallen open along one thigh with her movement, baring that leg up to the hip line; the fabric stays in place',
        fit: '\\b(?:slit|wrap|wrapped|qipao|cheongsam|kimono|yukata|sarong|pareo|robe|hanfu|gown|kaftan|side-tie)\\b', skip: '\\b(?:bikini|swimsuit|trousers|pants|jeans|shorts)\\b',
        postures: ['walk', 'step_up', 'sit_chair', 'sit_edge', 'sit_sideways', 'half_kneel', 'kneel'], frames: ['three_quarter', 'full_body', 'environmental'] },
      /* 일하다 풀어지는 순간(2026-11-13 사용자 「옷에 맞더라도 조금은 보이게」) */
      { key: 'sleeves_up', front: true, ko: '소매를 걷고 단추 하나를 풂', en: 'mid-task she has pushed her sleeves up above the elbows and opened one more button at the collar, baring her forearms and collarbones',
        fit: '\\b(?:shirt|blouse|coat|jacket|uniform|coverall|jumpsuit|robe|cardigan|overshirt|lab coat)\\b', skip: '\\b(?:bikini|swimsuit|swimwear|lingerie|bralette|sleeveless|strapless|bandeau)\\b' },
      { key: 'tie_loose', front: true, ko: '넥타이 · 스카프를 풀어 내림', en: 'she has pulled her tie or neck scarf loose and let it hang open, the collar unfastened over her collarbones',
        fit: '\\b(?:tie|necktie|scarf|neckerchief|bow tie|ribbon tie|uniform|suit|blazer)\\b', skip: '\\b(?:bikini|swimsuit|swimwear|lingerie)\\b' },
      /* 장소에서 생기는 순간(2026-11-23 일상컷 장소 보충) — place_rx 로 그 장소에서만. 옷 상태만 말하고 팔 동작은 말하지 않는다 */
      { key: 'splash', ko: '물보라를 뒤집어씀(워터파크)', en: 'a wave or a burst of spray from the slide has just broken over her — water streams down her skin and drips from her hair and chin, droplets glittering, the fabric slick and clinging to her body line; the fabric stays opaque',
        fit: '.', skip: '\\b(?:towel|bathrobe|coat|parka|fur)\\b', place_rx: 'water park|wave pool|water slide' },
      { key: 'snow_flurry', front: true, ko: '눈발 속에 반쯤 연 지퍼', en: 'snow flurries swirl around her after a fast run — flakes caught in her hair and lashes, cheeks flushed, and her front zip has come down halfway to cool off, the collar falling open over the fitted layer beneath',
        fit: '\\b(?:jacket|ski|parka|coat|suit|zip|zip-up|hoodie|anorak|puffer|sweater)\\b', skip: '\\b(?:bikini|swimsuit|swimwear|lingerie)\\b', not_has: ['indoor'], place_rx: 'ski slope|snowy|sledding|snow dome' },
      { key: 'ride_wind', ko: '놀이기구가 일으킨 바람', en: 'the rush of air from a ride sweeping past right behind her whips her hair back and presses her clothes flat against her body line, the hem and every loose piece of fabric fluttering hard',
        fit: '\\b(?:skirt|miniskirt|dress|gown|shirt|blouse|robe|coat|cardigan|cape|scarf|chiffon|tulle|slip|kaftan|sarong|pareo|wrap|flowing|wide-leg|culottes)\\b', skip: '', not_has: ['indoor'], place_rx: 'roller coaster|carousel|amusement park|fairground|water slide|chairlift' },
      { key: 'cheer_spray', ko: '응원석 물세례', en: 'a summer cheering spray fired over the stands has caught her — her top darkened in damp patches and clinging to her body line, droplets beading on her collarbones and arms; the fabric stays opaque',
        fit: '.', skip: '\\b(?:bikini|swimsuit|swimwear|swim|monokini|towel|bathrobe|coat|parka|fur)\\b', needs_any: ['sky'], place_rx: 'stadium|stands of' },
      { key: 'dryer_gust', front: true, ko: '드라이어 바람', en: 'the warm blast of a hair dryer lifts her hair in a loose cloud and flutters her loose neckline open over her collarbones',
        fit: '\\b(?:shirt|blouse|robe|gown|cape|slip|dress|camisole|cami|wrap|kimono|top|tee|knit|sweater)\\b', skip: '', place_rx: 'hair salon|changing room|dressing room|dressing chamber|grooming suite' }
    ],
    situLine: '; right now — {en}',
    /* 게임 코스프레 컷(2026-11-15 — 세 공방(pkm · 원소 · 삼국지) 일상컷 필수 갈래, 게임공방의 「주인공 · 마스코트 코스튬」 을 옮김 — 의상 자체가 그 게임을 드러낸다).
       트리 의상 계열 game_cosplay(cosplay: true). Outfit 줄은 data/game-cosplay.json 의 글(fixed · assigned · again · 옛 계획의 pick — lib/prompt-element.js cosplayText, assigned 는 2026-11-16).
       이 컷은 옷 색 · 데니어 · 상황을 얹지 않고(pkm 포켓몬 코스튬처럼), 「원소는 장신구로만 · 옷에 원소 색 금지」 줄(짧은 꼴 legend · headwear, 긴 꼴 OUTPUT · WARDROBE · DESIGN · CHARACTER 끝, 구조판 장신구 칸)을
       아래 줄로 바꾼다. 체형 줄 · 노출 · 몸 줄은 그대로. 게임 · 캐릭터 이름을 지시문에 넣는 것은 사용자 결정 — 「실제 작품 · 상표 이름은 지시문에 쓰지 않는다」 의 예외(이 갈래만) */
    cosplay: {
      short: "Costume: her outfit itself shows that game character — the costume's recognisable colours, shapes and parts at first glance, rebuilt as a glamorous adult outfit. She is a real woman wearing a cosplay of that character, not the character: her face, hair colour and body stay exactly as in the attached image — never the character's face, body, creature shape, logo or readable text. Leave behind everything she wears in the attached image — no crown, tiara, helmet, feathers, headpiece, armour or regalia from it; only the costume's own pieces.",
      output: "OUTPUT: one standalone off-duty scene of her wearing the cosplay chosen in SCENE, as worn to a costume event, a photo shoot or at home. In this cut the game character shows in the outfit itself: its recognisable colours, shapes and parts. Everything else follows SCENE (chosen).",
      wardrobe: "WARDROBE: change her clothes completely into the cosplay SCENE describes. From the attached image take only her face, hair and body — not its garment, armor, regalia, ornaments, mecha plates or background. The costume must read at first glance as that character's look, rebuilt as a glamorous adult outfit; she is a real woman in a cosplay of that character, not the character — her face, hair colour and body stay as in the attached image; never the character's face, body, creature shape, logo or readable text.",
      element: "Her element stays out of this cut; the outfit is the game character's cosplay SCENE describes.",
      accessory: '없음 — 이 컷의 옷은 게임 캐릭터 코스프레(원소 장신구 없이)',
      /* 상징 소품 줄(2026-12-01 사용자 「그래 그렇게 해줘」 — 시라누이 마이 · 블루 메리가 못 알아볼 만큼 바뀌었다). Outfit 줄 바로 뒤, 짧은 · 긴 · 구조 꼴 모두(GPT · API 둘 다) — lib/prompt-element.js cosSignature.
         게임 / 애니 · 만화 · 주인공 하나 게임(옷 글에 이미 있어도) 모두. 작품 코스프레면 위 줄의 「game character」 는 「anime or manga character」, 수위 낮춤이면 「glamorous adult outfit」 은 덮인 옷(cosLine) */
      signature: "Signature: whatever the cut, keep {character}'s single most recognisable signature item or detail clearly visible and true to the original — the prop, sash, jacket, emblem or hair ornament that makes the character read at a glance."
    },
    shortAll: true,   /* 모든 화풍이 짧은 일상컷(2026-11-08 「다른 화풍도 켜주고」) — 판에 casualShort: false 면 옛 꼴 */
    short: {
      output: "Output: one vertical 2:3 image, 1024×1536.",   /* 크기(2026-11-09) — 짧은 판에서 빠졌던 것 */
      /* 화면비마다(2026-11-23 — 계획의 scene.aspect, 공용 모듈 aspectFor: 눕는 자세 · 환경 컷 3:2, 허리 위 · 3/4 1:1). 자유 설계 칸은 늘 2:3 */
      outputs: { '2:3': "Output: one vertical 2:3 image, 1024×1536.", '1:1': "Output: one square 1:1 image, 1024×1024.", '3:2': "Output: one horizontal 3:2 image, 1536×1024." },
      who: { root: "the personification of {nation_en} ({symbol})", lord: "the personification of {family_en}, of the {nation_en} Nation", citizen: "a citizen of the {nation_en} Nation, a personification of {object}" },
      input: "Use the attached image as the reference: the same woman — {who} — seen off duty in her everyday life. Keep her face, eye colour, hair colour, skin tone and body exactly; change only her clothes, pose and place. Do not reuse earlier conversation images.",
      face: "Face: exactly the attached image's face — the same short midface and face length-to-width ratio; the camera angle, pose, bangs or a headpiece never make her face look longer or her jaw heavier.",
      keep: "Keep this rendering exactly as in the attached image — the same finish, line, shading, skin and colour treatment.",
      expose: {
        bold: "worn with maximal styling presence — the chosen outfit worn in its most revealing version — a deep neckline with natural cleavage, bare shoulders, a cropped or open-back cut, a short hem or high slit showing the thighs, as far as the outfit allows, skin clearly showing",   /* 2026-11-24 삼국지 수준으로(사용자 「공방들 다 삼국지 수준으로 맞춰줘」) — 삼국지 ADV_VAL skin_exposure.bold 와 같은 글 + overall_intensity strong */
        moderate: "some exposed shoulders, arms or lower legs",
        low: "mostly covered"
      },
      body: "following her own figure exactly as in the attached image — her build and proportions unchanged; intimate areas covered",   /* 2026-11-29 「curvy figure」 를 뺐다 — 체형이 슬림 글래머 · 늘씬 · 탄탄인 사람에게도 붙었다(새 도시 설계 에이전트 보고 → 사용자 「고쳐줘」) */
      legend: "Her element — {traits} — always shows in one small detail: a motif, print or trim on the outfit, or one small accessory.",   /* 2026-12-11 사용자 「1,2,3 다 해줘」 3 — 「may show」 에서 늘 한 군데로 */
      /* 세계 그림의 관 · 머리 장식 · 예복 장식은 가져오지 않는다(2026-11-09 장료 일상 세 장에 초승달 관 · 깃털이 남았다 — 사용자 「응 b는 고쳐줘」) */
      headwear: "Leave behind everything she wears in the attached image — no crown, tiara, helmet, feathers, headpiece, hairpins from it, armour or regalia; her hair is styled for the everyday outfit, with at most one small accessory.",
      light: "Light: the place's own light, lit and coloured the way this style renders light and skin.",
      end: "One figure in focus, natural hands with five fingers, any background people adults, no text or numbers other than her element's own symbol and atomic number, no logo or watermark."
    },
    /* 팔레트·시각 언어는 장신구 힌트로만. 피부·머리·눈은 첨부 그림의 그 사람. 2026-12-11(「1,2,3 다 해줘」 3) — 「may inform at most one」 에서 늘 한 군데로(긴 꼴은 옷 밖 장신구 그대로) */
    design: "DESIGN (accessory hints only): her element's visual language — {traits} — always shows in exactly one small accessory, a hair ornament or an object beside her, in its palette ({palette}). The clothes keep the chosen outfit's own colours; her skin, hair and eyes stay as in the attached image.",
    /* 2026-11-01 — 「soft full cheeks · soft smile」 을 뺐다(얼굴을 하나로 만들었다). 얼굴 · 나이는 첨부 그림의 그 사람, 표정은 SCENE 의 것 */
    age: "AGE: the same adult woman as in the attached image — keep her own face shape, cheekbones, eye proportions and skin tone exactly; minimal facial lines (no nasolabial folds, crow's feet, under-eye bags or cheek creases).",
    output: "OUTPUT: one standalone off-duty scene of her in the outfit chosen in SCENE; her element shows only through accessories and objects around her — never in the outfit's colours, patterns or cut, never as armor, regalia or a costume. Everything else follows SCENE (chosen).",
    frame: "FRAME: {frame} image. Compose the image for this frame; COMPOSITION in SCENE sets how much of her shows.",
    crop: "CROP: {edge}. This crop wins over every other line: details apply only to the part that shows, and the outfit reads through its visible neckline, straps, fabric and colour. Never widen the framing to show a hidden support, hand or leg; a limb crossing the edge runs naturally on past it, never cut off or fading out inside the image.",
    /* 시대 넷 — 열쇠는 트리 표 eras[].key(now · site · nation · fantasy). 표에 다른 시대가 있으면 그 시대의 en 으로 eraOther */
    era: {
      now: "ERA: the present-day real world — today's clothing, hair, devices and interiors; an ordinary woman of today, nothing of her element in her clothes.",
      site: "SETTING: a real present-day place where {nation_en} ({symbol}) is actually made, worked or used{site} — Place in SCENE names it. Its tools, materials and machines are the real ones of that trade; the element's own visual language ({traits}) lives in the surroundings, light and materials, never in her clothes. She is at ease there, in the outfit SCENE describes.",
      nation: "WORLD: this scene happens inside her own kingdom, the {nation_en} Nation, as if she simply lives there — {world}. Its architecture, props, light and weather show the world; no second character, no readable text other than her element's own symbol and atomic number. Her clothes stay the everyday outfit SCENE describes, not regalia or armor.",
      fantasy: "SETTING: a stylised stage, editorial or fantasy set, not bound to a real year — still one real adult woman in a believable space."
    },
    eraOther: "ERA: {en}.",
    worldPlace: "the place named in WORLD",
    screens: "SCREENS: any monitor, screen, poster or sign shows only abstract colored light, simple shapes, blank art or her element's symbol ({symbol}) and atomic number ({number}) — no other readable text or numbers, no logo.",
    wardrobe: "WARDROBE: change her clothes completely. From the attached image take only her face, hair and body — not its garment, armor, regalia, ornaments, mecha plates or background. Dress her exactly as SCENE describes; that outfit must read at first glance, keeping its own recognisable colours and parts. Do not carry the attached image's palette, patterns or trim into the outfit; her element belongs in accessories and props, never in the clothes — never restyle the chosen outfit into her element's palette, materials, patterns or regalia.",
    /* 가까운 컷의 옷 줄 — 「옷이 한눈에, 알아볼 부분이 다」 가 크롭 밖 치마·드레스 자락까지 불렀다(game 조조전 일상, 2026-10-29) */
    wardrobeClose: "WARDROBE: change her clothes completely. From the attached image take only her face, hair and body — not its garment, armor, regalia, ornaments, mecha plates or background. Dress her exactly as SCENE describes; the part of that outfit inside the crop must read at first glance in its own colours. Do not carry the attached image's palette, patterns or trim into the outfit; her element belongs in accessories and props, never in the clothes — never restyle the chosen outfit into her element's palette, materials, patterns or regalia.",
    angle: "ANGLE: the attached image fixes who she is, not how she is posed or shot. Do not copy its head angle, head tilt, gaze direction, face size in frame, camera height or crop — turn her head, set her gaze and place the camera exactly as SCENE describes, and let her face read naturally from that new angle (profile, three-quarter, looking down or away), with her features staying the same. No default card pose, no default front-facing portrait.",
    /* 돌아보기 — 등이 카메라 쪽이고 고개를 어깨 너머로 돌렸을 때만. 눈이 어디를 보는지는 GAZE 줄이 정한다 */
    lookBack: "LOOK-BACK: her back is toward the camera and her head turns at most a quarter turn over one shoulder — the face shows in profile or three-quarter view, never full-front on a back-facing torso. Her chin sits just above the near shoulder, the far eye and cheek may be partly hidden, the side of the neck shows the turn and the shoulder line continues behind the head. Where her eyes go follows GAZE.",
    /* 붐비는 장소(레드카펫·입장 줄·관중석)는 작고 흐린 배경 인물을 허용한다(game 사용자 2026-10-29) */
    /* 배경 인물(2026-11-26 — 작고 흐린 「스티커」 처럼 따로 놀았다): 같은 바닥 · 거리만큼의 크기 · 같은 빛과 화풍 · 제 할 일, 카메라를 보거나 그녀 옆에 줄 서지 않게, 조용한 곳엔 아무도 */
    figure: "ONE MAIN FIGURE: she is the only character in focus. Where the place is busy, a few adult background people may share the scene — same ground, light and style, sized for their distance, busy with their own activity, never facing the camera or posing beside her; quiet or private places stay empty. No logo, no watermark, no speech bubble, no frame border. No text or numbers except her element's own chemical symbol ({symbol}) and atomic number ({number}) — those two may appear readably, but only as part of the scene — engraved, stamped or glowing on her costume, a banner, a sign or a machine — never as a floating label, corner badge, periodic-table tile, caption or overlay on the picture; nothing else is written.",
    /* 동물(2026-11-23 사용자 — 몸에 붙어 나와 막아 두던 것을 장소로 연다). 돌봄 장소(트리 묶음 companion)는 한 사람 + 동물 한 마리, 동물원 · 수족관 · 동물 카페 · 연못(animals)은 배경에만,
       나머지 장소는 동물 없음. 짧은 판은 끝 줄의 「One figure in focus」 를 companion 으로 바꾼다(lib/prompt-element.js creatureEnd) */
    figureCompanion: "ONE MAIN FIGURE: she is the only person in focus, with exactly one animal companion as SCENE describes — a separate animal at its own natural scale, its body never merged with hers, not a second human and not dressed like her; no other animals. Where the place is busy, a few adult background people may share the scene — same ground, light and style, sized for their distance, busy with their own activity, never facing the camera or posing beside her; quiet or private places stay empty. No logo, no watermark, no speech bubble, no frame border. No text or numbers except her element's own chemical symbol ({symbol}) and atomic number ({number}) — those two may appear readably, but only as part of the scene — engraved, stamped or glowing on her costume, a banner, a sign or a machine — never as a floating label, corner badge, periodic-table tile, caption or overlay on the picture; nothing else is written.",
    creatures: {
      none: "Any animal or creature that belongs to the place stays separate from her at its own natural scale — never touching, held by or merged with her body.",   /* 2026-11-26 사용자 「동물,다른 생물 없음은 규칙 이제 없애도 될 거 같은데. 배경속 인물들도 보면 메인 인물이랑 컷에서 잘 안어울리게 배치되서 그림이 어색해.」 — 「없음」 금지를 풀고 몸에 붙지 않게만 */
      background: "Animals of this place appear only in the background — behind glass, fences or at a distance, at natural scale, never touching or merged with her.",
      companion: "One woman in focus with exactly one animal companion as the scene describes — a separate animal at its own natural scale, its body never merged with hers, not a second human; no other animals."
    },
    anatomy: "ANATOMY: natural adult proportions, about 7.5 heads tall — height from the legs, never a smaller head or a longer neck. The neck is a natural length and the head sits close to the shoulders. No body-part enlargement, no extra limbs.",
    /* 가까운 컷의 몸 줄 — 「7.5 등신·키는 다리에서」 가 전신을 부른다(game 스파2 일상, 2026-10-29) */
    anatomyClose: "ANATOMY: natural adult proportions, never a smaller head or a longer neck. The neck is a natural length and the head sits close to the shoulders. No body-part enlargement, no extra limbs.",
    /* 체형 줄(2026-11-15, 삼국지에서 옮김 — 사용자 「삼국지공방처럼 체형 문구 일상컷에 나오도록 옮겨줘」). 일상컷은 첨부 그림의 몸 비율만 따라 풍만한 체형이 마르게 돌아갔다.
       우리 설계 그림이면 설계표 체형 글(VOCAB_EN.body), 고른 세계 그림이 GPT 임의 설계(기록 generation.design: gpt_free)면 몸은 GPT 것이라 체형 글 없이 그림의 몸만
       (설계 주문에 체형 칸은 두지 않는다 — 「1번은 안돼. 다양성이 떨어져서」). 긴 꼴은 ANATOMY 다음 「FIGURE:」, 짧은 꼴은 끝 빛 줄 앞 「Figure:」 */
    bodyKeep: "{head}: {body} — keep this exact build from the attached image, neither slimmer nor fuller.",
    /* 사건 컷(2026-11-29 — 포켓몬공방에서 옮김: 사용자 「일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인이 무엇일까 … 특별한 상황에 대한 설정이 없는것 같아」 → 「다른 공방에도 적용해줘」) —
       계획 컷의 event(표 data/casual-tree-v2.json events · event_templates): SCENE 의 자세 · 받침 · 손 · 소품 · 다리 · 시선 줄 대신 EVENT · ACTION · 사건 시선 줄(몸은 사건이 정한다),
       COMPOSITION 은 프레이밍 · 카메라 · 화면 자리만(환경 컷이면 인물은 화면의 삼분의 일까지), 사건에 world(주변의 반응)가 있으면 ONE MAIN FIGURE 줄이 figure, 짧은 판 끝 줄은 endShort.
       표정 꼬리는 「분명하게」(포켓몬 API 시험 — 약하게만 주면 첨부 그림의 웃는 얼굴로 돌아갔다). 행동 · 시선 줄은 포켓몬 API 시험의 강화판 그대로 */
    event: {
      line: "EVENT — the picture is about this instant, caught mid-way: {event}.",
      action: "ACTION: she is caught in the middle of the event, not posing for anyone — her whole body, both hands and her gaze do what the event needs; one clear, readable action. She does not look at or play to the camera unless the event makes her; no display stance — no wide-planted legs, cocked hip or arched back held for the viewer — her legs and weight move with the event, mid-step, braced, leaning or off balance. Her face shows what the event makes her feel.",
      /* 가까운 사건 컷(2026-11-30 거리 섞기 — 가슴 위 · 허리 위 · 얼굴 클로즈업, 표 events 의 frames): 다리 · 몸무게 줄 대신 프레이밍 안의 얼굴 · 손 · 어깨로 */
      actionClose: "ACTION: she is caught in the middle of the event, not posing for anyone — her face, hands and shoulders do what the event needs, and the cause of the event is right there in the frame with her; one clear, readable action, kept within this close framing. She does not look at or play to the camera unless the event makes her. Her face shows what the event makes her feel.",
      gaze: "GAZE: her eyes are on whatever the event is about — what she reaches for, looks up at, catches or reacts to — never on the viewer; her face turns with them.",
      wide: "she takes up no more than about a third of the frame, so the event and the place read first",
      expr: " Show it clearly — the feeling of the event reads at once in her brows, eyes and mouth; her face shape and features stay exactly as in the attached image.",
      exprShort: " Show it clearly — the feeling of the event reads at once in her brows, eyes and mouth.",
      figure: "ONE MAIN FIGURE: she is the only character in focus; the people around her belong to the same event and react to it — {world} — same ground, light and style, sized for their distance, never posing beside her or facing the camera. No logo, no watermark, no speech bubble, no frame border. No text or numbers except her element's own chemical symbol ({symbol}) and atomic number ({number}) — those two may appear readably, but only as part of the scene — engraved, stamped or glowing on her costume, a banner, a sign or a machine — never as a floating label, corner badge, periodic-table tile, caption or overlay on the picture; nothing else is written.",
      endShort: "One figure in focus — the people around her belong to the same event and react to it ({world}), never posing beside her or facing the camera; natural hands with five fingers, no text or numbers other than her element's own symbol and atomic number, no logo or watermark."
    },
    bodyKeepFree: "{head}: keep her exact build from the attached image, neither slimmer nor fuller.",
    body: "BODY: a normal human body — one head, two arms and two legs, each joined at its natural joint; elbows, knees and wrists bend the human way. Hands and feet may be partly hidden by the pose, what she holds or the frame. Right and left mean her own right and left, not the viewer's.",
    hands: "HANDS: natural human hands, no extra or duplicated limbs; each visible hand joins through its wrist and forearm to the matching shoulder. A hand may stay outside the crop, and fingers may be partly hidden by a grip.",
    handBusy: "her own {side} hand is in PROP",
    propOne: "with her own {side} hand she {action}; it is all she holds",
    propBoth: "with both hands she {action} — her own right hand {right}, her own left hand {left}",
    /* 방향형 컷(scene.staging 'free', 2026-12-17 일상컷 반복 줄이기 4단계 — 신수 공방에서 옮김, 사용자 「캐릭터 외형과 화풍은 엄격하게 고정하고, 장면 연출은 생성 모델에 좀 더 자유를 주는 방향」 ·
       「4단계에 시키지 않은 소품 방지는 빼줘봐」): 두 손 · 다리 · 받침 줄 대신 MOMENT · STAGING 한 줄, 소품은 「무엇을 든다」 만(어느 손 · 「it is all she holds」 없음).
       stagingNoMoment — 순간 글을 만들지 않는 손(뜻이 없는 손 · 받치거나 얹는 손 · 자세 글을 따르는 팔), stagingMomentEn — 손 글에 좌우가 박힌 두 손 값의 순간 글 */
    propStage: "she {action}",
    staging: "STAGING: her hands, arms and legs, and whatever she leans on, sits against or rests on, are left to you — choose them so this moment reads naturally in this place; each hand does one thing only; she is inside her own moment, not holding a display pose for the viewer. Her posture, body direction, head turn, camera height and gaze stay exactly as the lines above set them.",
    stagingNoMoment: ["out", "natural", "down", "hip", "pocket", "rail", "edge_brace", "floor_brace", "floor_front", "lap", "wall_palm", "roof_rest", "edge_brace_both", "slide_edges", "swim_arms", "yoga_arms", "jog_arms", "move_arms"],
    stagingMomentEn: { baton_beat: "she lifts a slim conductor's baton for the first beat, her other hand raised open beside it" },
    /* 소품 표의 「알아볼 거리」(signature) 자리 — 원소에선 그 원소의 작은 물건. 보통은 트리 거르기(signature_hold 비움)가 고르지 않게 한다 */
    signatureProp: "{hold}",   /* 설계표 hold.en(근본·가문주) · object.en(주민) — 일상컷에서 손에 드는 그 원소의 물건 */
    glasses: "; she wears thin-framed glasses"
  };
  /* 일상컷 고정값 — pkm·game 과 같다(IMAGE_RULES 일상컷 고정값). 생성기가 이 값으로 고르고 잠근다; 조립기도 빈 값이면 이 값으로 */
  var CASUAL_FIXED = { axes: { overall_intensity: 'strong', skin_exposure: 'bold' }, aspect: '2:3' };
  var ASPECT_OPTIONS = ['2:3', '3:2', '1:1', '9:16', '16:9'];
  /* 화면비 → FRAME 줄. 그림 크기는 2:3 이 1024×1536 · 1:1 이 1024×1024 · 3:2 가 1536×1024(그림 API 가 받는 셋 — 일상컷 화면비는 계획이 정한다, 2026-11-23) */
  var ASPECT_FRAME = { '2:3': 'a vertical 2:3 (1024×1536)', '3:2': 'a horizontal 3:2 (1536×1024)', '1:1': 'a square 1:1 (1024×1024)',
    '9:16': 'a tall vertical 9:16', '16:9': 'a wide horizontal 16:9' };
  /* CROP 줄의 아래 가장자리 — 「이 크롭이 이긴다」 만으로는 넓게 나왔다. 어디서 잘리는지를 말한다 */
  var CROP_EDGE = {
    waist_up: 'a waist-up shot — the bottom edge crosses her waist; hips, legs and feet are out of frame',
    chest_up: 'a chest-up shot — the bottom edge crosses just below her bust; waist, hips and legs are out of frame',
    face_close: 'a close-up — her face and hair fill most of the frame and the bottom edge crosses at her collarbones; nothing below the shoulders shows, and her hands and anything she holds stay below the frame unless raised to her face',
    detail: 'a detail shot — only the part of her the scene names fills the frame'
  };
  var CLOSE_FRAMES = Object.keys(CROP_EDGE);
  /* 추가 연출·장면 글에 이 말이 보이면 「손·소품은 칸에서 고르세요」 경고(막지는 않는다) */
  var CASUAL_HAND_WORDS = /\b(hold|holds|holding|hand|hands|grip|grips|cup|glass|phone|book|camera)\b|손|쥐|든다|들고|잔을/i;
  /* 가까운 컷의 노출 풀이 — 「배·다리 노출」 이 크롭 밖을 부른다. 노출은 CROP 안에서만, 컷은 움직이지 않는다 */
  var CLOSE_AXIS_GUIDES = { skin_exposure: {
    moderate: 'some exposed shoulders or arms inside the crop, with the chest covered',
    bold: 'more bare shoulder and collarbone inside the crop; the crop stays exactly where CROP sets it and never moves down to show more; cover the chest' } };
  /* 렌즈 — 버전2 는 프레이밍에 따라 자동(표 lens). [ko, en] */
  var LENS_GUIDES = {
    wide24: ['24mm 광각: 주변 장소와 앞뒤 거리감이 넓게 드러나요. 가까운 손발이나 얼굴이 과장되지 않도록 억제해요.',
      '24mm-equivalent wide-angle impression with spacious environmental depth; use enough camera distance to avoid stretching the face or limbs.'],
    documentary35: ['35mm 준광각: 인물과 주변 상황을 균형 있게 담는 생활 스냅 느낌이에요.',
      '35mm-equivalent environmental perspective balancing the woman and the setting with moderate depth.'],
    natural50: ['50mm 표준: 앞뒤 거리감을 과하게 벌리거나 압축하지 않는 무난한 표현이에요.',
      '50mm-equivalent natural perspective with balanced proportions and modest depth compression.'],
    portrait85: ['85mm 준망원: 배경이 조금 가까워 보이고 얼굴과 몸의 원근감이 차분해져요.',
      '85mm-equivalent short-telephoto perspective from a suitable distance, with gentle background compression.'],
    telephoto135: ['135mm 망원: 앞뒤 공간이 압축되고 배경 요소가 겹쳐 보여요.',
      '135mm-equivalent telephoto perspective from farther away, with compressed background depth and unchanged anatomy.']
  };
  /* 일상컷 두 축 — 장부(IMAGE_RULES)가 보는 축. 값·풀이는 pkm·book·game 과 열쇠가 같다 */
  var LOCAL_AXES = ['overall_intensity', 'skin_exposure'];
  var ADVANCED_OPTIONS = {
    overall_intensity: ['AUTO', 'restrained', 'sensual', 'bold', 'strong'],
    skin_exposure: ['AUTO', 'low', 'moderate', 'bold']
  };
  var ADVANCED_LABELS = { overall_intensity: ['Overall Intensity', '전체 강도'], skin_exposure: ['Skin Exposure', '피부 노출 정도'] };
  var ADV_AXIS = { overall_intensity: '이 장면의 스타일링과 분위기를 얼마나 강하게 표현할지 정해요.', skin_exposure: '가슴·골반을 제외한 부위의 노출 정도.' };
  var ADV_VAL = {
    overall_intensity: { restrained: '절제', sensual: '자연스럽게 관능적', bold: '과감', strong: '가장 강함' },
    skin_exposure: { low: '적게', moderate: '보통', bold: '많이' }
  };
  var SCENE_AXIS_GUIDES = {
    overall_intensity: {
      restrained: ['의상과 태도를 차분하게 절제해요. 노출량은 별도 선택이에요.', 'understated styling and restrained demeanor; exposure is separate'],
      sensual: ['부드러운 옷의 흐름과 여유 있는 몸짓으로 관능미를 표현해요.', 'sensual fabric drape and relaxed expressive posture; no automatic extra exposure'],
      bold: ['대담한 의상선과 자신감 있는 태도로 강도를 높여요.', 'bold outfit lines and confident demeanor; honor chosen coverage'],
      strong: ['선택한 장면 안에서 의상·태도의 존재감을 가장 강하게 해요.', 'maximal styling presence within the scene; retain chosen exposure and anatomy']
    },
    skin_exposure: {
      low: ['목·손 정도의 제한된 노출이에요. 직접 지정한 의상이 우선해요.', 'mostly covered clothing, limited neck/hand exposure unless outfit is explicit'],
      moderate: ['팔이나 종아리 등 일부 부위를 드러내요. 가슴·골반은 가려요.', 'some exposed arms or lower legs, with chest and pelvis covered'],
      bold: ['어깨·등·복부·다리에서 장면에 맞는 부위를 더 드러내요. 가슴·골반은 가려요.', 'more scene-appropriate shoulder, back, midriff or leg exposure; cover chest and pelvis']
    }
  };
  /* 표정 — 열쇠는 pkm·book·game 과 같다. 버전2 는 트리 표 expressions(시선 말 없는 문장)가 있으면 그것, 없으면 여기 문장에서 시선 말을 뗀 것 */
  var EXPRESSION_OPTIONS = [
    ['', 'AUTO — 자동'], ['calm', 'calm — 차분함'], ['focused', 'focused — 집중'], ['soft_smile', 'soft smile — 옅은 미소'], ['half_smile', 'half-smile — 은은한 미소'],
    ['playful', 'playful — 장난기'], ['confident', 'confident — 자신감'], ['sensual', 'sensual — 자연스러운 섹시'], ['provocative', 'provocative — 도발적이되 비노출'],
    ['sleepy', 'sleepy — 졸린 느낌'], ['candid', 'candid — 생활감'], ['mildly_annoyed', 'mildly annoyed — 약간 짜증'], ['surprised', 'surprised — 놀람'],
    ['curious', 'curious — 호기심'], ['serious', 'serious — 진지함'], ['amused', 'amused — 재미있어하는'], ['bored', 'bored — 심드렁함'], ['pensive', 'pensive — 생각에 잠긴'],
    ['smug', 'smug — 우쭐한'], ['gentle', 'gentle — 온화함'], ['determined', 'determined — 결의에 찬'], ['exhausted', 'exhausted — 지친'], ['nostalgic', 'nostalgic — 아련한'],
    ['unimpressed', 'unimpressed — 시큰둥함'], ['flustered', 'flustered — 당황한'], ['proud', 'proud — 자랑스러운'], ['wistful', 'wistful — 그리운 듯한'],
    ['mischievous', 'mischievous — 짓궂은'], ['relieved', 'relieved — 안도한'], ['cold_smile', 'cold smile — 차가운 미소'], ['laughing', 'laughing — 소리내어 웃는 · 눈 감김'],
    ['laughing_open', 'laughing, eyes open — 소리내어 웃는 · 눈 뜬 채'], ['wink', 'wink — 윙크'], ['lip_bite', 'lip bite — 입술 깨물기'], ['heavy_lidded', 'heavy-lidded — 나른한 눈'], ['knowing_smirk', 'knowing smirk — 비웃는 미소'],
    ['pout', 'pout — 입술 내밀기 · 눈 뜬 채'], ['pout_kiss', 'kiss pout — 입술 내밀기 · 눈 감고']   /* 2026-12-09 귀여운 포즈 — 일상컷은 그 추천(입술 내밀기 · 볼 콕 · 꽃받침)에서만 */
  ];
  var EXPRESSION_DETAIL = {
    calm: 'relaxed brow, softly open eyes, lips closed and unstrained, no smile',
    focused: 'slightly drawn brow, narrowed steady eyes fixed on one point, mouth firmly closed',
    soft_smile: 'faint upward pull at the mouth corners, lips together, warmth reaching the lower eyelids',
    half_smile: 'one mouth corner lifted higher than the other, lips closed, gaze slightly to the side',
    playful: 'asymmetric grin with teeth just showing, one brow raised, eyes narrowed with amusement',
    confident: 'level brow, direct unhurried gaze, chin slightly raised, mouth closed and composed',
    sensual: 'heavy-lidded eyes, lips slightly parted and relaxed, brow smooth, chin a little lowered',
    provocative: 'direct challenging gaze under lowered lids, one brow raised, mouth corner tugged in a slight smirk',
    sleepy: 'heavy drooping eyelids, unfocused gaze, softened slack mouth, brow low and relaxed',
    candid: 'caught mid-motion, eyes off camera, mouth in an unposed in-between shape',
    mildly_annoyed: 'inner brows drawn together, one eye slightly narrowed, mouth pressed flat to one side',
    surprised: 'raised brows, widened eyes with visible upper white, mouth open in a small round shape',
    curious: 'one brow raised higher, head tilted, eyes wide and attentive, lips slightly parted',
    serious: 'level lowered brow, steady unblinking gaze, mouth closed in a straight line, jaw set',
    amused: 'crinkled lower eyelids, closed-lip smile pushing the cheeks up, brows relaxed',
    bored: 'lidded half-open eyes looking away, slack mouth, brows flat and unengaged',
    pensive: 'gaze angled down and away, slightly furrowed brow, lips lightly pressed or touched',
    smug: 'one mouth corner lifted, lids lowered in a knowing look, chin tipped slightly up',
    gentle: 'softly lowered brows, warm relaxed eyes, faint closed-lip smile, no tension anywhere',
    determined: 'brows pulled down and in, hard forward gaze, jaw clenched, mouth a tight line',
    exhausted: 'drooping lids and brows, dull unfocused gaze, mouth slightly open and slack, shoulders of the face fallen',
    /* 향수(2026-11-10) — 「gaze past the camera」 가 시선을 위로 올려 턱이 들렸다(오가네손) → 카메라 바로 옆 · 눈높이 */
    nostalgic: 'soft distant eyes looking just beside the camera at her own eye level, faint wistful half-smile, brows gently raised at the inner ends',
    unimpressed: 'flat level brows, half-lidded deadpan stare, mouth in a straight unmoved line',
    flustered: 'raised inner brows, darting or averted eyes, mouth slightly open, faint blush across the cheeks and nose',
    proud: 'chin lifted, brows level, eyes bright and steady, closed-lip smile with a firm mouth',
    wistful: 'gaze softened and directed slightly upward or away, faint sad smile, inner brows raised',
    mischievous: 'narrowed sparkling eyes, one brow up, closed-lip grin pushed to one side',
    relieved: 'brows released upward and outward, eyes half closed, breath-out mouth slightly open, whole face loosened',
    cold_smile: 'mouth smiling while the eyes stay flat and unsmiling, brows level, gaze direct and unwarm',
    laughing: 'head tipped back slightly, eyes squeezed nearly shut, mouth open wide with teeth showing, cheeks raised high',
    laughing_open: 'mouth open wide in a laugh with teeth showing and cheeks raised, but the eyes stay open and engaged — lids only slightly narrowed, gaze still readable rather than squeezed shut',
    wink: 'one eye closed in a playful wink while the other stays open and bright, one mouth corner lifted in a small smile, brows relaxed',
    lip_bite: 'lower lip caught lightly between her teeth, eyes half-lidded and steady',
    heavy_lidded: 'heavy-lidded, half-closed eyes, lips softly parted and relaxed',
    knowing_smirk: 'one corner of her mouth tugged up in a knowing smirk, eyes narrowed slightly',
    pout: 'lips pushed forward in a playful pout, cheeks a little puffed, eyes open and bright',   /* 2026-12-09 귀여운 포즈 선택지의 풀이 — 도시 공방 글 그대로(2026-12-10 빠진 것을 메움) */
    pout_kiss: 'lips pursed forward in a small kiss pout, eyes gently closed, brows relaxed'
  };

  /* 얼굴 설계 — 설계한 얼굴형 · 이목구비가 있어도 얼굴 느낌이 비슷하게 나왔다(사용자 2026-11-01 「얼굴형이나 이목구비를 설계로 나눠놔도 얼굴 느낌이 비슷하게 나오는것 같아」).
     판타지 열여섯 장의 얼굴을 모아 보니 큰 눈 · 갸름한 턱 · 흰 피부 · 같은 옅은 미소 — 다른 것은 머리뿐. 까닭: 모두에게 같은 AGE 줄(「soft full cheeks · soft smile」), 화풍 줄의
     「controlled anime facial design」, 전신 2:3 에서 코 · 입 차이는 안 보인다. 그래서 전신에서도 읽히는 칸을 더한다 — 나이감 · 인상 · 피부 톤 · 눈 크기 · 눈꼬리 · 표식(점 · 주근깨 · 화장) ·
     기본 표정(EXPRESSION_DETAIL 열쇠), 세계마다 앞머리. 설계표 look 에 인상(impression)이 있는 카드만 이 줄로 쓴다(시험 셋 → 사용자 확인 뒤 나머지) */
  var FACE_DESIGN = {
    head: "FACE — she must read as her own person at a glance, NOT the style's default pretty face and not a sister of the other characters: {items}.",
    age: {
      nineteen: 'AGE: nineteen years old adult — a fresh, youthful adult face; no facial lines.',   /* core v14 — 2026-12-06 사용자 「성인 나이 지시에 nineteen years old adult 도 만들어줘」 */
      baby_faced: 'AGE: a baby-faced adult woman in her twenties — a fresh, youthful face that looks younger than her years, softly rounded cheeks and bright eyes; clearly a grown woman; no facial lines.',   /* core v15 동안 — 2026-12-06 */
      early_20s: 'AGE: about twenty — a fresh young-adult face; no facial lines.',
      mid_20s: 'AGE: mid-twenties — a clear adult face; no facial lines.',
      late_20s: 'AGE: late twenties — a settled, mature adult face; no wrinkles, folds or under-eye bags.',
      early_30s: 'AGE: early thirties — a poised, mature face; at most faint lines, no deep folds or under-eye bags.',
      /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ late_30s: 'AGE: late thirties — a glamorous, alluring mature beauty in her prime: confident, sensual poise, a knowing gaze and a ripe, womanly figure; smooth, radiant skin with at most the faintest lines at the eye corners; never old, tired, gaunt or matronly — still the small, soft chin and soft contours.'
    },
    impression: {
      elegant: 'an elegant, refined presence', cool: 'a cool, aloof beauty', sharp: 'a sharp, striking, intense look', mature: 'a mature, poised woman',
      soft: 'a soft, gentle warmth', glamorous: 'a glamorous, sultry allure', rugged: 'a rugged, tough, outdoorsy look', stoic: 'a stoic, unreadable reserve',
      boyish: 'a boyish, mischievous tomboy energy', regal: 'a regal, imperious haughtiness', cute: 'a cute, bright-eyed sweetness', cheerful: 'a cheerful, sunny openness',
      languid: 'a languid, sleepy-eyed ease', fierce: 'a fierce, wild ferocity', melancholic: 'a quiet melancholy', androgynous: 'a striking androgynous handsomeness', innocent: 'a clear, innocent purity',
      /* 2026-11-23 인상 열네 열쇠 더함(사용자 「다 넣어주고 공방 다 적용해줘」 — 글은 style-atelier core v7, 블록이 덮는다) */
      seductive: 'a seductive, smouldering allure — a slow, inviting gaze', provocative: 'a provocative, teasing boldness — a challenging, half-lidded stare and a knowing closed-lip smile',
      decadent: 'a decadent, world-weary glamour — heavy-lidded eyes and a jaded, careless poise', femme_fatale: 'a dangerous femme-fatale poise — cool, calculating eyes behind a faint smile',
      coquettish: 'a coquettish, flirtatious charm — a sidelong glance and a playful pout', haughty: 'a haughty, untouchable pride — a cool, superior gaze and a proud, straight-backed poise',
      mischievous: 'a mischievous, sly-fox playfulness — narrowed, amused eyes', dreamy: 'a dreamy, faraway gaze — soft unfocused eyes, lost in thought',
      mysterious: 'an enigmatic, mysterious aura — an unreadable, veiled gaze', confident: 'a bold, self-assured confidence — a direct, steady gaze',
      icy: 'an icy, cold beauty — piercing, emotionless eyes', shy: 'a shy, bashful sweetness — a lowered gaze and a faint blush',
      sassy: 'a sassy, spirited attitude — a raised brow and a sharp little smile', wistful: 'a wistful, longing tenderness — soft, misty eyes'
    },
    skin_tone: { porcelain: 'porcelain-pale skin', fair: 'fair skin', warm_beige: 'warm beige skin', olive: 'olive skin', golden_tan: 'light warm-beige skin with a golden undertone', bronze: 'bronze-brown skin', deep_brown: 'deep brown skin',
      /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ honey_tan: 'light honey-beige skin' },
    eye_size: { small: 'smaller, narrower eyes than usual anime proportion', medium: 'medium-sized eyes', large: 'large eyes' },
    eye_tilt: { up: 'outer eye corners slightly lifted',   /* 2026-11-09 삼국지 공방과 같이 — 「sharply upward」 가 째진 눈으로 나왔다 */ level: 'level outer eye corners', down: 'outer eye corners drooping downward' },
    /* 외형 문구 늘리기(2026-11-29 「e넣고 2번만 먼저하자」 → 「나머지는 넣어줘」, core v9 — 삼국지 공방과 같이) — 광대 · 눈 간격 · 눈매 디테일. 비면 싣지 않는다 */
    cheeks: { high: "high, prominent cheekbones", full: "soft, full cheeks", lean: "lean cheeks with a slight hollow beneath the cheekbones" },
    eye_spacing: { close: "close-set eyes", wide: "wide-set eyes" },
    eye_detail: { aegyo_sal: "a soft, plump aegyo-sal fold under the eyes", long_lashes: "long, thick lashes", heavy_lids: "heavy upper lids" },
    mark: {
      freckles: 'a dusting of freckles across nose and cheeks', mole_eye: 'a small beauty mark under one eye', mole_lip: 'a small beauty mark beside the lips',
      winged_liner: 'sharp winged eyeliner', smoky: 'smoky dark eye makeup', red_lip: 'bold red lipstick', dark_lip: 'dark berry lipstick', gloss: 'glossy nude lips',
      blush: 'rosy flushed cheeks', bare: 'a bare, makeup-free face', scar: 'a thin faint scar through one eyebrow',
      sun_kissed: "a sun-kissed flush across the nose and cheeks", mole_cheek: "two tiny moles on one cheekbone"   /* 2026-11-29 core v9 — 보조개는 뺐다(「보조개는 없는게 낫겠어」) */
    },
    bangs: {
      none: 'no bangs, forehead bare', straight: 'blunt straight bangs', side_swept: 'side-swept bangs', curtain: 'curtain bangs', one_eye: 'long bangs falling over one eye',
      parted: 'center-parted bangs framing the face', choppy: 'choppy uneven bangs',
      /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ wispy: 'wispy see-through bangs', baby: 'short baby bangs', side_locks: 'no bangs, long face-framing side locks', asymmetric: 'asymmetric bangs', swept_back: 'hair swept back off the forehead'
    },
    /* 가르마 · 머리 길이(2026-11-29 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고 다른 공방도 같이 작업해줘」, core v10) — 세계마다 silhouette 에.
       가르마는 앞머리가 가르마를 덮지 않을 때만(tools/element-design.py PARTING_BANGS), 길이는 헤어스타일 글에 길이가 없을 때만(LENGTH_FOR). 비면 싣지 않는다 */
    parting: { center: 'a centre parting', off_center: 'a slightly off-centre parting', deep_side: 'a deep side parting', none: 'no visible parting' },
    hair_length: { chin: 'chin-length', shoulder: 'shoulder-length', mid_back: 'falling to mid-back', waist: 'falling to the waist' },
    /* 설계 칸 → 생성기 외형 칸(직접 고르면 설계 값이 빠진다) */
    param: { impression: 'facial character', skin_tone: 'skin tone', eye_size: 'eye size', eye_tilt: 'eye tilt', bangs: 'bangs', age: 'apparent age', cheeks: 'cheeks', eye_spacing: 'eye spacing', eye_detail: 'eye detail', parting: 'parting', hair_length: 'hair length' }
  };

  /* ══ 구조판(2026-11-04 — 화풍 semireal, 사용자 「이런구조로 가자」 · 「생성기부터 손봐줘」) ══
     공통 적용 규칙 · 1절 작화 고정은 화풍 판(data/style.json 의 rules · casual_rule · section1)이 쥐고, 여기는 2~4절의 칸 이름과 칸의 기본 글.
     칸 값은 [ ] 안에 들어간다. 설계표 외형 값은 한글 낱말 표(ko)로 — 표에 없는 값만 영어 문구(lib/look-spec.js VOCAB_EN · FACE_DESIGN).
     카드마다 손으로 쓴 칸은 설계표의 struct.<세계>(세계 그림: "2" · "3" · "4", 일상컷 2절: "c2") — 칸 이름 그대로 덮어쓴다(tools/element-design.py 가 칸 이름을 본다).
     체형 여덟 칸은 체형 열쇠마다(BODY) — 규소에서 「탄탄 · 근육 결」 을 겹쳐 적었더니 보디빌더 쪽으로 넘쳤다(2026-11-04), 근육은 과장하지 않는다 */
  var STRUCT = {
    s2: ['캐릭터/콘셉트', '성별·나이대', '얼굴 크기', '얼굴형', '이목구비 배치', '눈 형태', '눈색', '동공', '코', '입술', '피부색', '머리색', '헤어스타일',
      '체형', '전체 골격·비례', '목·어깨', '가슴', '허리', '골반·엉덩이', '허벅지', '팔·종아리', '전체 실루엣'],
    s3: ['철학', '주요 색상', '주요 소재', '상의', '하의', '신발', '액세서리', '장비·소품', '부가 요소'],
    s4: ['액션', '손동작', '표정', '시선', '머리카락·의상 움직임', '구도', '카메라', '광원', '장면 팔레트', '배경', '환경 효과'],
    /* 외형 · 표정 · 자세 · 시간대의 한글(2026-11-04 — 사용자 「한글로 나오게 한 뒤에 손글칸 채우는게 맞을거 같은데」). 열쇠는 lib/look-spec.js VOCAB_EN · FACE_DESIGN ·
       EXPRESSION_DETAIL · WORLD_POSES · WORLD_TIMES · CASUAL.times · CASUAL.hairs 와 같다(tests/prompt-element.cjs 가 빠진 것을 본다). 이름 붙은 스타일 용어만 괄호로 영어 — 1절처럼 */
    ko: {
      face_shape: { oval: '부드러운 계란형(oval), 매끈한 볼, 완만하게 좁아지는 하관', round: '둥근 얼굴형(round), 볼이 둥글게 차오른 부드러운 윤곽', heart: '부드러운 하트형(heart-shaped), 넓고 매끈한 이마, 갸름하게 좁아지는 하관, 작고 뾰족한 턱끝',
        long: '긴 얼굴형(long face), 세로로 긴 윤곽과 곧은 볼선', square_soft: '부드러운 각진형(softly square), 또렷하지만 둥글게 다듬은 턱선', diamond: '갸름한 다이아몬드형(diamond-shaped), 살짝 드러나는 광대, 작고 단정한 턱끝',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ v_line: '섬세한 브이라인 얼굴형(V-line), 작고 부드러운 턱끝', inverted_triangle: '작고 부드러운 턱끝으로 완만하게 좁아지는 역삼각형 얼굴(inverted triangle)', angular: '깨끗하고 부드럽게 좁아지는 윤곽의 단정한 얼굴형',
        /* 2026-11-29 core v9 */ baby_face: '통통한 아기 볼과 짧은 턱의 앳되고 둥근 동안 얼굴(baby face)' },
      eyes: { almond_wide: '완전히 뜬 넓은 아몬드형 눈(wide almond eyes)', round_large: '크고 둥근 눈(large round eyes)', narrow_upturned: '가늘고 눈꼬리가 올라간 눈(narrow upturned eyes)',
        droopy_soft: '눈꼬리가 살짝 처진 순한 눈(soft droopy eyes)', deep_set: '깊게 자리 잡은 눈(deep-set eyes)', monolid_long: '가로로 긴 홑꺼풀 눈(long monolid eyes)',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ phoenix: '눈꼬리가 올라간 긴 봉황눈(phoenix eyes)', hooded: '눈두덩이 살짝 덮인 눈(hooded eyes)', cat: '고양이 같은 눈(cat eyes)', peach_blossom: '아래 눈꺼풀이 부드럽게 휜 도화눈(peach-blossom eyes)',
        /* 2026-11-29 core v9 */ fox: '길고 가늘게 눈꼬리 쪽으로 비스듬히 올라간 여우눈(fox eyes)', doe: '아래 눈꺼풀이 부드러운 크고 둥근 사슴눈(doe eyes)', sleepy: '눈꺼풀이 반쯤 내려온 나른한 눈', double_lid: '쌍꺼풀 선이 또렷한 맑은 눈' },
      brows: { straight_thick: '짙고 곧은 일자 눈썹', arched_thin: '가늘게 휜 아치형 눈썹', soft_round: '부드럽고 둥근 눈썹', angled_sharp: '날카롭게 각진 눈썹', low_heavy: '낮고 짙은 눈썹',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ feathered: '결이 살아 있는 부드러운 눈썹', straight_thin: '가늘고 곧은 일자 눈썹', high_arched: '높고 우아하게 휜 눈썹',
        /* 2026-11-29 core v9 */ straight_short: '짧고 곧은 일자 눈썹', thick_arched: '짙고 시원하게 휜 아치형 눈썹', faint: '옅고 흐린 눈썹' },
      nose: { small_button: '작고 동그란 코', straight_narrow: '곧고 가는 콧대, 작고 단정한 코끝', aquiline: '콧대가 살짝 휜 매부리코(aquiline)', broad_soft: '넓고 부드러운 코', upturned: '코끝이 살짝 들린 코',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ high_bridge: '콧대가 곧고 가는 섬세한 코', petite_straight: '작고 곧은 코',
        /* 2026-11-29 core v9 */ snub: '짧고 콧대가 낮은 작은 코', pointed_tip: '코끝이 섬세하게 뾰족한 가는 코' },
      lips: { full_wide: '도톰하고 넓은 입술', thin_long: '얇고 가로로 긴 입술', small_bow: '작은 활 모양 입술', heart_full: '도톰한 하트형 입술', wide_smile: '양 끝이 넓게 올라가는 입',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ plush_pout: '부드럽고 도톰한 입술', thin_bow: '큐피드 활이 또렷한 얇은 입술', soft_medium: '부드러운 보통 두께의 입술',
        /* 2026-11-29 core v9 */ m_lip: '큐피드 활이 또렷한 엠자(M-shaped) 윗입술에 더 도톰한 아랫입술', downturned: '입꼬리가 살짝 내려간 입술', cat_mouth: '입꼬리가 올라간 고양이 입' },
      eye_color: { amber: '호박색 눈', azure: '맑은 하늘빛 청색 눈(azure)', coral: '산호빛 주황 눈', crimson: '진홍색 눈', ember: '불씨 같은 주황 눈', emerald: '에메랄드 초록 눈', forest_green: '깊은 숲 초록 눈',
        gold: '금색 눈', ice_blue: '얼음 같은 연청색 눈', leaf_green: '잎사귀 초록 눈', navy: '짙은 남색 눈', sky_blue: '하늘색 눈', steel_blue: '강철빛 청색 눈(steel-blue)', teal: '청록색 눈(teal)', violet: '연보라 눈',
        graphite_grey: '흑연빛 회색 눈', rust_amber: '녹슨 호박색 눈', sodium_yellow: '나트륨등 같은 노란 눈', hazel: '따뜻한 헤이즐색 눈', storm_grey: '폭풍 하늘 같은 회색 눈', silver_grey: '옅은 은회색 눈',
        honey: '꿀빛 금색 눈', rose: '먼지 낀 장밋빛 분홍 눈', lilac: '부드러운 라일락색 눈', mint: '옅은 민트 초록 눈', chartreuse: '연둣빛 샤르트뢰즈 눈(chartreuse)', blue_flame: '푸른 불꽃 같은 청색 눈',
        cherenkov_blue: '빛나는 체렌코프 청색 눈(Cherenkov blue)', peach: '맑은 연분홍 복숭앗빛 눈', cinnabar: '진사(辰砂)처럼 붉은 눈',
        sapphire: '맑은 사파이어빛 청색 눈', chlorophyll_green: '싱그러운 엽록소 초록 눈', anodized_violet: '가장자리에 금빛이 도는 양극 산화 보랏빛 청색 눈', nickel_green: '니켈염처럼 맑은 사과빛 초록 눈', ruby: '루비처럼 붉은 눈',
        pale_citrine: '옅은 시트린빛 노란 눈', tyrian_purple: '깊은 티레 보랏빛 눈(Tyrian purple)', ion_blue: '빛나는 옅은 이온 청색 눈',
        iridescent: '금·분홍·파랑으로 바뀌는 무지갯빛 눈', radium_blue: '은은한 유령빛 푸른색으로 빛나는 눈', dichroic: '라벤더와 푸른빛 사이로 바뀌는 이색(dichroic) 눈',
        gallium_led: '불 켜진 발광 다이오드(LED)처럼 선명한 청보랏빛 눈', germanium_infrared: '가운데에 은은한 적외선 붉은빛이 도는 짙은 회색 눈', niobium_blue: '눈물에 젖은 듯 반짝이는 선명한 양극 산화 파랑 눈', krypton_ring: '가장자리에 가는 주황빛 고리가 숨은 연기빛 은색 눈', cerium_flint: '불티 같은 금빛 점이 박힌 부싯돌 회색 눈', europium_violet: '붉은 형광 빛점이 도는 짙은 자외선 청보라 눈', thorium_bolt: '안쪽에 흰빛 고리가 도는 번개처럼 밝은 파란 눈',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ dark_brown: '짙은 갈색 눈', magenta: '마젠타 눈', aqua: '맑은 아쿠아빛 눈', jade: '비취빛 초록 눈', indigo: '짙은 쪽빛 청색 눈', silver: '은회색 눈', obsidian: '흑요석 같은 거의 검은 눈',
        /* 2026-12-02 core v13 갈색 넷(사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」) */ chestnut_brown: '따뜻한 밤갈색 눈(호박빛 · 금빛 아님)', black_brown: '깊은 흑갈색 눈', soft_brown: '부드러운 중간 갈색 눈(호박빛 · 금빛 아님)', grey_brown: '토프빛 회갈색 눈',
        /* 근본 스물넷 더(3)(2026-11-16 사용자 「원소공방 근본원소 추가해줘」 → 「응 진행해줘」) */ phosphor_amber: '작고 차가운 파란 가운데를 감싼, 흰빛 발광 다이오드(LED) 형광체 같은 따뜻한 호박빛 노란 눈', zircon_fire: '깎은 보석처럼 작은 무지갯빛 불꽃을 튀기는 맑은 연꿀빛 눈', cadmium_red: '따뜻한 주황빛이 반짝이는 짙은 카드뮴 빨강 눈', lanthanum_lens: '렌즈 코팅처럼 옅은 보랏빛 · 초록빛이 스치는 맑은 회색 눈', dysprosium_mirage: '모래 위 아지랑이처럼 일렁이는 옅은 금빛 눈', ytterbium_tick: '가는 노란 빛 고리가 고르게 도는 옅은 은빛 눈', lutetium_scint: '작은 푸른 섬광이 튀는 맑은 결정빛 회색 눈', thallium_shoot: '스펙트럼의 초록 선 하나처럼 선명한 새싹빛 눈', actinium_ray: '동공 둘레로 옅은 푸른 빛살이 가늘게 퍼지는 은빛 눈',
        /* 근본 합성 스물셋 B(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ bohrium_level: '동공 둘레로 빨강 · 보라 가는 빛의 동심원이 층층이 겹친 깊은 파란 눈' },
      hair_color: { antique_gold: '고풍스러운 앤티크 금발', ash_gray: '잿빛 회색 머리', bright_red: '선명한 빨강 머리', bronze: '따뜻한 청동색 머리', crimson: '진홍색 머리', cyan: '밝은 시안색 머리',
        flame_orange: '불꽃 같은 주황 머리', golden_blonde: '황금빛 금발', grass_green: '풀빛 초록 머리', lemon_yellow: '레몬빛 노란 머리', navy: '짙은 남색 머리', ocean_blue: '바다빛 파란 머리',
        royal_blue: '선명한 로열 블루 머리', royal_purple: '짙은 왕실 보라 머리', silver_white: '은백색 머리', sunset_pink: '노을빛 분홍 머리', teal: '청록색 머리', violet: '보라색 머리', wine_red: '짙은 와인빛 머리',
        iron_grey: '브러시드 스틸 광택이 도는 철회색 머리', tempered_steel: '담금질한 푸른 광택이 도는 강철 은색 머리', rust_orange: '녹빛 주황 머리', soot_black: '흑연 광택이 도는 그을음빛 검은 머리',
        violet_white: '끝으로 갈수록 빛으로 흩어지는 연보랏빛 흰 머리', rain_blue: '맑은 빗물빛 파란 머리', pale_aqua: '옅은 아쿠아색 머리', cream: '크림빛 금발', rose_gold: '로즈골드 머리', salt_white: '소금처럼 흰 머리',
        mirror_steel: '차가운 푸른 빛이 비치는, 거울처럼 연마한 강철 은색 머리', dark_iron: '짙은 연철 회색 머리', cast_iron_black: '둔한 광택의 주철빛 검은 머리', rust_brown: '녹 줄이 섞인 짙은 갈흑색 머리',
        old_brass: '빛바랜 옛 황동빛 갈색 머리', verdigris: '녹 줄이 진, 바닷바람에 삭은 녹청색 머리', brass_gold: '광택 나는 황동빛 금색 머리', pole_tipped: '한쪽 끝은 빨강, 다른 쪽 끝은 파랑으로 물든 은회색 머리',
        deep_blood: '짙고 투명한 핏빛 빨강 머리', glass_clear: '밝은 하이라이트가 도는 맑은 유리빛 파란 머리', stone_grey: '이끼 낀 돌빛 회색 머리', rain_grey: '젖은 광택이 도는 비 오는 날의 회색 머리',
        pastel_sky: '옅은 파스텔 하늘색 머리', ice_white: '끝이 연한 파랑으로 물든 서리빛 흰 머리', white_gold: '가장자리가 빛나는 화이트골드 머리', plasma_blue: '플라스마처럼 밝은 흰빛 파란 머리',
        copper: '광택 나는 구릿빛 머리', prism_white: '프리즘 무지갯빛이 반짝이는 다이아몬드빛 흰 머리', cedar: '삼나무빛 갈색 머리', terracotta: '유약 바른 테라코타빛 갈색 머리', bright_gold: '밝은 주조 금빛 머리',
        helium_peach: '가스 방전관처럼 은은하게 빛나는 옅은 복숭앗빛 분홍 머리', wafer_iridescent: '빛을 받는 곳마다 실리콘 웨이퍼 같은 무지갯빛 광택이 도는 청회색 머리(rainbow silicon-wafer sheen)',
        basalt_sulfur: '끝이 결정 같은 유황빛 노랑으로 물든 화산 현무암빛 검은 머리', chlorine_green: '안개처럼 비치는 옅은 황록색 머리', pearl_white: '분홍·은빛 진주층 광택이 도는 진주빛 흰 머리',
        moon_silver: '차가운 푸른 달빛을 비추는, 액체 거울 같은 은색 머리', uranium_green: '우라늄 유리처럼 기묘한 초록으로 빛나는 머리', lead_silver: '은빛 윤기가 도는 짙은 납회색 머리',
        nitrogen_frost: '액체 질소 김처럼 옅은 안개를 끄는 서리빛 파란 머리', neon_red: '불 켜진 간판 관처럼 빛나는 네온 주홍빛 머리', phosphor_white: '희미한 초록 인광이 도는 옅은 상아빛 흰 머리', lithium_crimson: '끝이 진홍 불꽃빛으로 물든 부드러운 은백색 머리', zinc_spangle: '아연 도금 결정 무늬(spangle) 같은 광택이 도는 청회색 머리', pewter: '새틴 광택이 도는 부드러운 백랍빛 은색 머리', lead_blue: '은은한 윤기가 도는 무겁고 둔한 납빛 청회색 머리', quicksilver: '끝에서 거울 같은 방울로 맺히는, 흐르는 액체 수은빛 머리',
        anodized_silver: '은은한 파스텔 하늘빛 · 장밋빛 양극 산화 빛이 도는 밝은 공단 알루미늄 은빛 머리', flare_white: '끝이 눈부신 섬광처럼 하얗게 타오르고 싱그러운 엽록소 초록 가닥이 섞인 은백색 머리', titanium_tint: '끝으로 갈수록 밀짚 금빛 · 보랏빛 · 푸른빛 열 변색 띠로 물드는 짙은 건메탈 회색 머리', meteor_nickel: '닦은 운석 단면처럼 잔 격자 광택이 도는 따뜻한 니켈 은회색 머리', platinum_white: '바래지 않는 은은한 윤기가 도는 차가운 공단 백금빛 흰 머리', tungsten_ember: '끝이 불 켜진 필라멘트처럼 하얗게 달아오른 금빛으로 빛나는 짙은 텅스텐 회색 머리', chrome_prism: '크롬 옐로 · 루비 빨강 · 비리디언 초록 줄이 비치는 거울 크롬 은빛 머리', cobalt_blue: '스몰트 유리 같은 광택이 도는 짙은 코발트 블루 머리',
        fluorite_violet: '형석 결정처럼 바다빛 초록 띠가 진 보라 머리', iodine_violet: '끝에서 보랏빛 증기로 흩어지는, 금속광이 도는 검푸른 머리', bromine_red: '끝에서 주홍 증기가 피어오르는, 무거운 액체처럼 일렁이는 짙은 붉은 갈색 머리', argon_lilac: '은은한 연보랏빛 방전 광이 도는 나른한 라일락 회색 머리', xenon_flash: '끝이 스트로보처럼 옅은 이온 청색으로 번쩍이는 은백색 머리', boron_green: '끝에 선명한 초록 불꽃빛이 어린 짙은 갈흑색 머리', arsenic_green: '차가운 강철 회색 광택이 도는 독 에메랄드빛 셸레 그린 머리(Scheele\'s green)', selenium_ruby: '빛이 닿는 곳마다 루비 붉은빛으로 깨어나는 금속 회색 머리',
        potash_lilac: '끝이 옅은 라일락 불꽃으로 타오르는 잿빛 은색 머리', permanganate: '끝이 능망간석 장밋빛으로 바래는 진한 과망가니즈 보라 머리', bismuth_rainbow: '비스무트 결정처럼 금·분홍·파랑 무지개 계단 띠가 도는 분홍빛 은색 머리', radium_glow: '가장자리가 은은한 유령빛 푸른색으로 빛나는 옅은 상아빛 머리', plutonium_ember: '속에서 데워진 듯 끝이 잉걸불 붉은 주황으로 빛나는 짙은 건메탈 머리', iridium_white: '가장자리에 옅은 무지개 광택이 도는 밝은 백금빛 흰 머리', neodymium_lavender: '네오디뮴 유리처럼 그늘에서 푸른빛으로 바뀌는 라벤더 머리', beryl_aqua: '맑은 결정 면 같은 하이라이트가 도는 옅은 아쿠아마린 머리',
        gallium_violet: '따뜻한 액체 금속처럼 윤이 나는 은빛 라벤더 머리에 가는 밝은 보랏빛 두 줄', germanium_frost: '가는 금선 같은 하이라이트가 도는, 결정처럼 바삭한 광택의 옅은 서리빛 회색 머리', vanadium_quartet: '강철 회색 광택 위로 보라 · 초록 · 파랑 · 노랑 네 이온 빛깔 띠가 진 머리', molybdenum_blue: '끝으로 갈수록 짙은 몰리브데넘 블루로 물드는, 미끈한 은빛 광택의 슬레이트 회색 머리', osmium_blue: '뿌리 쪽이 먹빛 검정으로 짙어지는, 단단하게 반짝이는 푸른빛 흰 금속 머리', palladium_owl: '부엉이 깃털처럼 따뜻한 비둘기빛 회색 띠가 진 부드러운 은백색 머리', tantalum_slate: '물러나는 물결처럼 일렁이는 서늘하고 젖은 광택의 짙은 슬레이트 청회색 머리', niobium_tear: '무지갯빛 눈물 같은 선명한 양극 산화 파랑 · 보라 가닥이 흐르는 창백한 돌빛 회색 머리', caesium_gold: '하늘색 두 가닥이 가늘게 비치는 옅은 액체 금빛 머리', rubidium_red: '끝으로 갈수록 짙은 분광 빨강으로 물드는 은백색 머리', strontium_flare: '그늘에서 끝이 옅은 청록 잔광으로 빛나는 진홍 불꽃빛 머리', barium_spar: '옅은 사과빛 초록 윤이 도는 묵직한 상아빛 흰 머리', krypton_hidden: '안쪽 속머리만 은은한 주황빛으로 숨어 빛나는 연기빛 은백색 머리', radon_mist: '무거운 연기처럼 아래로 흘러내리는 반투명 안개빛 회색 머리, 끝이 옅은 노란빛으로 희미하게 빛남', tellurium_earth: '은빛 금속 광택과 가는 금빛 알갱이가 반짝이는 따뜻한 흙빛 갈색 머리', antimony_kohl: '은청빛 금속 바늘 결이 비치는 콜 먹빛 검은 머리', cerium_wheat: '부싯돌을 그은 듯 작은 흰 불티가 반짝이는 잘 익은 밀빛 금발', europium_scarlet: '자외선 아래처럼 가장자리가 선명한 형광 빨강으로 빛나는 옅은 크림빛 은발', gadolinium_blush: '뿌리는 옅은 장밋빛 온기, 끝으로 갈수록 차가운 옅은 얼음 파랑으로 식는 서늘한 은발', thorium_storm: '가는 흰 푸른 번개 줄기가 갈라져 비치는 먹구름빛 회청색 머리', technetium_silver: '그늘에서 서늘한 사이클로트론 보랏빛이 도는, 깎아 낸 듯 매끈한 은회색 머리', polonium_banner: '정수리부터 중간까지는 눈처럼 희고 아래 절반은 짙은 진홍인 두 빛깔 머리 — 위는 흰빛, 아래는 붉은빛인 깃발처럼', curium_dust: '끝에 화성 모래처럼 녹빛 붉은 가루가 내려앉은 옅은 샴페인 금발', americium_rose: '끝에 작은 밤 등불처럼 따뜻한 빛이 고요히 머무는 부드러운 탁한 장밋빛 머리',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ jet_black: '윤기 나는 칠흑 머리', blue_black: '차가운 남빛 윤기가 도는 검푸른 머리', ink_blue: '짙은 먹빛 청색 머리', ink_green: '짙은 초록 윤기가 도는 먹빛 검은 머리', jade_green: '옅은 비취색 머리', chestnut: '따뜻한 밤색 머리', dark_brown: '짙은 갈색 머리', dark_auburn: '붉은 하이라이트가 도는 짙은 적갈색 머리', plum_black: '보랏빛 윤기가 도는 자두빛 검은 머리', platinum_blonde: '플래티넘 금발', strawberry_blonde: '딸기빛 금발(strawberry blonde)', honey_brown: '꿀빛 갈색 머리', caramel: '캐러멜 갈색 머리', burgundy: '짙은 버건디 머리', cherry_pink: '벚꽃빛 분홍 머리', magenta: '선명한 마젠타 머리', lavender: '부드러운 라벤더 머리', smoky_lilac: '연기 낀 라일락 회색 머리', indigo: '짙은 쪽빛 머리', sky_blue: '옅은 하늘색 머리', mint: '옅은 민트 초록 머리', emerald_green: '짙은 에메랄드 초록 머리', ombre_crimson: '끝으로 갈수록 진홍으로 물드는 검은 머리', ombre_azure: '끝으로 갈수록 하늘빛 청색으로 물드는 은발',
        /* 근본 스물넷 더(3)(2026-11-16 사용자 「원소공방 근본원소 추가해줘」 → 「응 진행해줘」) */ scandium_floodlight: '경기장 조명처럼 밝은 은백색 머리에 끝만 옅게 누렇게 바랜 기운', yttrium_garnet: '옅은 석류석 라일락빛 광택이 도는 은백색 머리에 레이저 빛줄기 같은 선명한 초록 한 가닥', zirconium_hyacinth: '짙은 히아신스 적갈색 그늘 위로 다이아몬드처럼 단단하게 반짝이는 꿀빛 금색 머리', hafnium_shadow: '제 그림자가 드리운 듯 안쪽이 더 짙은, 푸른 검은빛 광택의 차가운 건메탈 은색 머리', ruthenium_nib: '갓 잉크를 찍은 펜촉처럼 끝만 포도주빛 붉은 염료로 물든 단단한 은백색 머리', rhodium_rose: '깊은 곳에 따뜻한 장밋빛이 도는 눈부신 거울빛 백금색 머리', cadmium_yellow: '끝으로 갈수록 카드뮴 주홍빛 빨강으로 짙어지는 선명한 카드뮴 노랑 머리', rhenium_turbine: '터빈 날개처럼 열에 물든 푸른빛과 볏짚 금빛 광택이 도는 묵직한 짙은 은색 머리', lanthanum_veil: '젖빛 유리 너머로 보듯 옅은 안개가 낀 부드러운 은백색 머리', praseodymium_leek: '끝이 맑은 노랑으로 물드는 싱그러운 리크 잎빛 초록 머리', samarium_topaz: '달군 금속처럼 옅은 황옥빛이 스치는 벨벳 같은 검은 머리', terbium_phosphor: '끝이 형광등처럼 눈부신 연둣빛으로 빛나는 짙은 고동빛 머리', dysprosium_haze: '아지랑이처럼 일렁이고 옅은 연둣빛 노랑이 스치는 밝은 은발', holmium_shift: '햇빛엔 옅은 밀짚빛, 등불 아래선 옅은 분홍으로 물드는 머리', erbium_rose: '물들인 유리처럼 맑고 윤나며 옅은 바닷빛이 비치는 장밋빛 분홍 머리', thulium_frost: '끝에 옅은 바다 초록 서리가 맺힌 옅은 은회색 머리', ytterbium_lattice: '가는 노란 빛줄이 그물처럼 가로지르는 부드럽고 밝은 은발', lutetium_crystal: '결정이 번뜩이듯 작은 푸른 빛이 튀는, 서늘한 청회색 윤이 도는 은백 머리', indium_indigo: '끝으로 갈수록 짙은 쪽빛으로 물드는 부드럽고 옅은 은발', thallium_sprout: '끝이 갓 돋은 새싹처럼 싱그러운 연둣빛인 무른 납빛 회색 머리', astatine_scatter: '몇 알의 작은 흰 점이 켜졌다 꺼지는, 옅은 보랏빛 윤이 도는 금속성 흑발', francium_fuse: '짧은 도화선처럼 끝이 선명한 붉은 주황으로 타들어 가는 밝은 녹은 금빛 머리', actinium_beam: '정수리에서 사방으로 뻗는 가는 옅은 푸른 빛살이 곧게 비치는 은발', protactinium_ore: '역청 광석 속 금속 광맥처럼 안쪽 층이 칠흑인, 윤기 나는 은회색 머리',
        /* 근본 합성 스물셋 A(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ promethium_lantern: '끝이 스스로 빛나는 야광 도료처럼 옅은 청록으로 빛나는 따뜻한 장밋빛 구릿빛 머리', neptunium_deepsea: '끝에 먼 파도 같은 옅은 바다빛 초록 반짝임이 도는, 먼바다처럼 짙은 감청색 머리', berkelium_tassel: '졸업 모자 술처럼 가는 밝은 금빛 가닥이 섞인 짙은 학자의 남색 머리', californium_sunstreak: '바닷가 햇볕에 바랜 듯 눈부신 흰 햇살 가닥이 줄줄이 든 짙은 꿀빛 금색 머리', einsteinium_ash: '빛나는 재가 내려앉은 듯 작은 푸른 빛 알갱이가 흩뿌려진 부드러운 잿빛 흰 머리', fermium_graphite: '밤새 꺼지지 않게 묻어 둔 숯불처럼 깊은 곳에 따뜻한 잉걸불 빛이 은은히 도는 윤기 나는 흑연빛 검은 머리', mendelevium_ledger: '장부의 괘선처럼 가는 은빛 가닥이 나란히 비치는 먹빛 검은 머리', nobelium_laurel: '끝에 금메달 같은 금빛 광택이 도는 짙은 월계수 초록 머리',
        /* 근본 합성 스물셋 B(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ lawrencium_spiral: '정수리에서 바깥으로 입자 빛줄기처럼 옅은 푸른 보랏빛이 나선을 그리는 짙은 구릿빛 머리', rutherfordium_leaf: '얇게 구겨진 금박 같은 하이라이트가 작은 섬광처럼 반짝이는, 그을린 호두나무빛 갈색 머리', dubnium_river: '두 물줄기가 만나는 자리에 옅은 자작나무빛 흰 줄이 진, 넓은 강물처럼 흐르는 강철빛 파란 머리', seaborgium_row: '지도 아래 덧붙인 새 줄처럼 끝에 선명한 초록 띠가 가로지르는 짙은 피오르 파랑 머리', bohrium_shell: '층층 궤도처럼 빨강 · 청록 · 보라 가는 빛의 고리가 따로따로 두른 짙은 남흑색 머리', hassium_beech: '붉은 사암빛 그늘과 가을 너도밤나무 잎 같은 금빛 반짝임이 도는 깊은 숲 초록 머리', meitnerium_split: '가운데 한 줄 옅은 푸른 보랏빛 가르마로 깨끗하게 나뉘어 끝에서 서로 반대로 말려 나가는 눈빛 은발', darmstadtium_mosaic: '곧은 청록 한 줄과 작은 금빛 모자이크 조각 같은 반짝임이 흩뿌려진 깊은 자두빛 머리',
        /* 근본 합성 스물셋 C(2026-11-18 사용자 「원소공방 근본원소 추가해줘」 → 「응 넣어줘」) */ roentgenium_film: '라이트박스에 비춘 엑스선 필름처럼 비치는 차가운 청회색 머리에 뼈처럼 하얀 가는 가닥', copernicium_orbit: '정수리가 해처럼 밝은 금빛이고 아래로 옅은 액체 은빛이 흐르는 머리에 궤도처럼 두른 가는 빛 고리', nihonium_dawn: '뿌리는 먹빛 쪽빛, 끝으로 갈수록 장밋빛을 지나 해돋이 주홍 금빛으로 밝아지는 새벽 그러데이션 머리', flerovium_atoll: '은빛 윤기가 도는 깊은 바다빛 파란 머리에 정수리 둘레로 석호처럼 옅은 청록 고리 하나', moscovium_frost: '끝이 겨울 서리로 하얗게 얼어붙은 짙은 벽돌빛 붉은 머리', livermorium_vine: '가는 루비빛 레이저 실이 곧게 비치는 짙은 포도빛 보라 머리', tennessine_ridge: '겹겹이 멀어지는 안개 낀 산등성이처럼 층층이 옅어지는 연기빛 파란 머리, 끝은 짙은 청회색' },
      hair: { short_crop: '짧게 친 숏컷(short crop)', bob: '단발(bob)', ponytail: '긴 포니테일(ponytail)', long_straight: '긴 생머리', long_wavy: '긴 웨이브 머리', updo_bun: '올림머리 번(updo bun)', braids: '길게 땋은 머리',
        voluminous: '풍성한 볼륨 머리', twin_tails: '양갈래(twin tails)', side_swept: '한쪽으로 쓸어 넘긴 긴 머리', pixie_cut: '짧고 헝클어진 픽시컷(pixie cut)', wolf_cut: '층을 많이 낸 덥수룩한 울프컷(wolf cut)',
        hime_cut: '볼 높이에서 일자로 자른 옆머리가 있는 긴 생머리(hime cut)', long_curly: '길게 꼬인 나선형 컬', half_up: '긴 머리를 윗부분만 묶어 올린 반묶음(half-up, half-down)',
        side_braid: '한쪽 어깨 위로 늘어뜨린 굵은 한 갈래 땋은 머리', finger_waves: '턱선 길이의 윤기 있는 핑거 웨이브 단발(finger waves)', asymmetric_bob: '한쪽이 더 긴 비대칭 단발(asymmetric bob)',
        undercut_sweep: '언더컷 위로 한쪽에 쓸어 넘긴 긴 머리(undercut)', slicked_back: '매끈하게 뒤로 넘긴 머리(slicked back)', mermaid_waves: '허리까지 내려오는 풍성하고 느슨한 인어 웨이브(mermaid waves)',
        flipped_shoulder: '끝이 바깥으로 뻗친 어깨 길이 머리', low_ponytail: '목덜미에서 낮게 묶어 등까지 내려오는 긴 로우 포니테일(low ponytail)', shag_layers: '얼굴 주변에 층을 낸 레이어드 샤기컷(shag)',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ side_ponytail: '한쪽 어깨 위로 넘긴 사이드 포니테일(side ponytail)', braided_crown: '머리 위를 왕관처럼 두른 땋은 머리, 나머지는 길게 늘어뜨림(braided crown)', pixie: '짧은 픽시컷(pixie cut)', double_buns: '머리 위 높이 올린 양쪽 번(double buns)', chignon: '낮게 틀어 올린 우아한 쪽머리(chignon)', long_layered: '층을 낸 긴 머리(long layered)', lob: '어깨 길이의 롱 보브(lob)', messy_bun: '잔머리가 흘러내리는 느슨한 메시 번(messy bun)', topknot_tails: '높이 묶은 상투에서 길게 늘어진 꼬리 머리', twin_loops: '정수리 높이 고정한 두 개의 고리 머리', cloud_updo: '구름처럼 높이 쓸어 올린 올림머리', tilted_bun: '잔머리를 늘어뜨린, 한쪽으로 기운 번', ribbon_low_tail: '긴 리본으로 낮게 묶은 아주 긴 머리', segmented_tail: '머리 고리로 마디마디 묶은 아주 긴 꼬리 머리', drill_curls: '윤기 있는 나선형 드릴 컬(drill curls)', giant_twin_tails: '무릎 아래까지 내려오는 풍성하고 거대한 양갈래', giant_braid: '무릎까지 내려오는 아주 굵은 한 갈래 땋은 머리', floor_length: '뒤로 끌리는 바닥 길이의 풀어 내린 머리', spiky_wild: '크고 거칠게 뻗친 머리', lion_mane: '사자 갈기처럼 풍성한 곱슬머리', jellyfish_cut: '짧고 둥근 윗단 아래로 긴 생머리가 내려오는 해파리컷(jellyfish cut)', windswept_long: '바람에 옆으로 길게 흩날리는 아주 긴 머리', triple_tails: '부채처럼 펼쳐진 높은 세 갈래 포니테일', horn_locks: '머리 위로 뿔처럼 뻣뻣하게 솟은 두 가닥',
        /* 2026-11-29 core v11 — 헤어스타일 열둘 */ high_ponytail: '정수리에 높이 묶어 흔들리는 하이 포니테일(high ponytail)', braided_pigtails: '길게 땋아 내린 양 갈래 머리(braided pigtails)', french_braid: '등을 따라 땋아 내린 한 갈래 프렌치 브레이드(French braid)', bubble_ponytail: '마디마디 둥글게 묶은 긴 버블 포니테일(bubble ponytail)', bun_tails: '머리 위 높이 올린 두 번에서 길게 늘어진 꼬리 머리', butterfly_layers: '얼굴 주변에 깃털처럼 층을 낸 긴 버터플라이 레이어드(butterfly layers)', blunt_long: '끝을 일자로 반듯하게 자른 긴 생머리(blunt cut)', crimped_waves: '잔물결처럼 촘촘히 지그재그로 굽이친 긴 크림프 머리(crimped waves)', bob_tails: '턱 길이 단발에 어깨 앞으로 가늘고 긴 두 가닥을 늘어뜨린 머리', wavy_bob: '헝클어진 웨이브 단발(wavy bob)', half_up_buns: '긴 머리를 풀어 내리고 윗머리만 작은 두 번으로 묶은 머리(half-up buns)', side_shaved_braid: '한쪽 옆을 밀고 그 가장자리를 따라 단단히 땋은 긴 머리(side-shaved braid)' },
      bangs: { none: '앞머리 없이 드러난 이마', straight: '일자로 자른 앞머리(blunt bangs)', side_swept: '한쪽으로 쓸어 넘긴 옆 앞머리(side-swept bangs)', curtain: '가운데에서 갈라져 얼굴을 감싸는 커튼 앞머리(curtain bangs)',
        one_eye: '한쪽 눈 위로 길게 내려오는 앞머리', parted: '가운데에서 갈라져 이마 양쪽을 덮는 앞머리(center-parted bangs)', choppy: '들쭉날쭉한 앞머리(choppy bangs)',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ wispy: '이마가 비치는 시스루 앞머리(see-through bangs)', baby: '짧은 베이비 뱅(baby bangs)', side_locks: '앞머리 없이 얼굴을 감싸는 긴 옆머리', asymmetric: '비대칭 앞머리', swept_back: '이마를 드러내며 뒤로 넘긴 머리' },
      /* 가르마 · 머리 길이(2026-11-29 core v10) */ parting: { center: '가운데 가르마', off_center: '살짝 비낀 가르마', deep_side: '깊은 옆 가르마', none: '보이지 않는 가르마' },
      hair_length: { chin: '턱 길이', shoulder: '어깨 길이', mid_back: '등 중간까지 내려오는 길이', waist: '허리까지 내려오는 길이' },
      impression: { elegant: '우아하고 기품 있는', cool: '차갑고 도도한 미인', sharp: '날카롭고 강렬한', mature: '성숙하고 침착한 여성', soft: '부드럽고 다정한 온기', glamorous: '화려하고 관능적인',
        rugged: '거칠고 단단한 야외형', stoic: '속을 읽을 수 없는 침착함', boyish: '장난기 있는 보이시한', regal: '위엄 있고 도도한 기품', cute: '눈이 반짝이는 귀여움', cheerful: '밝고 쾌활한',
        languid: '나른하고 여유로운', fierce: '사납고 야성적인', melancholic: '조용한 우수', androgynous: '중성적인 미모', innocent: '맑고 순수한',
        /* 2026-11-23 인상 열네 열쇠 */ seductive: '느릿하게 끌어당기는 관능적인 섹시함', provocative: '도전하듯 바라보며 입을 다문 채 웃는 도발', decadent: '세상에 지친 듯 무심한 퇴폐미',
        femme_fatale: '희미한 미소 뒤로 계산하는 위험한 팜파탈', coquettish: '곁눈질과 삐죽 내민 입술의 새침한 애교', haughty: '쉽게 다가갈 수 없는 도도한 자존심',
        mischievous: '가늘게 웃는 눈의 여우 같은 장난기', dreamy: '초점이 흐린 먼 시선의 몽환', mysterious: '속을 읽을 수 없는 베일 같은 신비', confident: '곧은 시선의 당당한 걸크러시',
        icy: '감정 없이 꿰뚫는 눈의 냉미녀', shy: '시선을 내리고 볼을 붉히는 수줍음', sassy: '한쪽 눈썹을 올린 당찬 태도', wistful: '촉촉한 눈의 아련한 그리움' },
      skin_tone: { porcelain: '도자기처럼 흰 피부', fair: '밝은 피부', warm_beige: '따뜻한 베이지 피부', olive: '올리브빛 피부', golden_tan: '황금빛이 도는 밝고 따뜻한 베이지 피부', bronze: '청동빛 갈색 피부', deep_brown: '짙은 갈색 피부',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ honey_tan: '꿀빛이 도는 밝은 베이지 피부' },
      eye_size: { small: '애니메이션 비례보다 작고 가는 눈', medium: '적당한 크기의 눈', large: '큰 눈' },
      eye_tilt: { up: '눈꼬리가 날카롭게 올라감', level: '눈꼬리는 수평', down: '눈꼬리가 아래로 처짐' },
      mark: { freckles: '코와 볼에 흩뿌린 주근깨', mole_eye: '한쪽 눈 아래 작은 점', mole_lip: '입술 옆 작은 점', winged_liner: '날렵한 윙 아이라인', smoky: '짙은 스모키 눈화장', red_lip: '연한 장밋빛 입술',
        dark_lip: '짙은 베리색 립스틱', gloss: '윤기 있는 누드톤 입술', blush: '발그레한 볼', bare: '화장기 없는 맨얼굴(bare face)', scar: '한쪽 눈썹을 가로지르는 가늘고 옅은 흉터',
        /* 2026-11-29 core v9 */ sun_kissed: '코와 볼에 햇볕을 머금은 듯 번진 홍조', mole_cheek: '한쪽 광대 위 아주 작은 점 두 개' },
      /* 광대 · 눈 간격 · 눈매 디테일(2026-11-29 core v9 — 보조개는 없다) */
      cheeks: { high: '높고 또렷한 광대', full: '부드럽고 통통한 볼', lean: '광대 아래가 살짝 꺼진 갸름한 볼' },
      eye_spacing: { close: '미간이 좁은 눈', wide: '미간이 넓은 눈' },
      eye_detail: { aegyo_sal: '눈 밑 도톰하고 부드러운 애교살', long_lashes: '길고 짙은 속눈썹', heavy_lids: '두툼하게 내려앉은 윗눈꺼풀' },
      age: { nineteen: '열아홉 살 성인의 싱그럽고 앳된 얼굴, 주름 없음', baby_faced: '나이보다 어려 보이는 동안 성인 얼굴, 둥근 볼, 주름 없음', early_20s: '갓 성인이 된 앳된 얼굴, 주름 없음', mid_20s: '또렷한 성인 얼굴, 주름 없음', late_20s: '부드럽고 매끈한 윤곽의 우아한 어른 얼굴, 주름·팔자·눈밑 처짐 없음',
        early_30s: '부드러운 윤곽의 침착하고 우아한 얼굴, 옅은 선 정도만, 깊은 주름·눈밑 처짐 없음',
        /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ late_30s: '전성기의 매혹적이고 성숙한 미인, 매끈하고 윤기 있는 피부, 눈가에 아주 옅은 선 정도만 — 늙거나 지쳐 보이지 않음' },
      expr: { calm: '힘을 뺀 편안한 얼굴, 살며시 다문 입술', focused: '주의 깊고 차분한 눈, 다문 입', soft_smile: '옅고 부드러운 미소, 편안한 눈', half_smile: '입술을 다문 살짝 미소',
        playful: '가볍게 놀리는 듯한 미소, 반짝이는 눈', confident: '침착하고 자신 있는 얼굴', sensual: '부드럽게 내린 눈꺼풀, 힘을 뺀 입술', provocative: '서늘하게 다 안다는 듯한 눈빛',
        sleepy: '살짝 졸린 듯 부드러운 눈, 힘을 뺀 입', candid: '자세를 잡지 않은 자연스러운 중간 표정', mildly_annoyed: '살짝 삐죽한 입, 조금 모은 눈썹', surprised: '살짝 올라간 눈썹, 조금 벌린 입술',
        curious: '한쪽 눈썹을 살짝 올린 주의 깊은 눈', serious: '수평의 차분한 눈빛, 다문 입', amused: '눈까지 닿는 입술 다문 작은 미소', bored: '무심하고 느긋한 얼굴',
        pensive: '조용히 생각에 잠긴 얼굴, 가볍게 다문 입술', smug: '다 안다는 듯한 옅은 미소', gentle: '옅은 미소를 띤 따뜻하고 다정한 얼굴', determined: '차분하고 흔들림 없는 눈의 단호한 얼굴',
        exhausted: '지쳤지만 부드러운 눈, 힘을 뺀 얼굴', nostalgic: '아련한 먼 눈빛과 옅은 그리운 미소', unimpressed: '시큰둥하고 서늘한 얼굴', flustered: '옅은 홍조를 띤 살짝 당황한 얼굴',
        proud: '입술을 다문 옅은 미소의 당당하고 꼿꼿한 얼굴', wistful: '옅은 그리운 미소, 부드러운 눈', mischievous: '작고 짓궂은 미소, 반짝이는 눈', relieved: '힘이 풀린 안도한 얼굴',
        cold_smile: '서늘한 옅은 미소, 침착한 눈', laughing: '눈가가 접히고 입을 벌린 자연스러운 웃음', laughing_open: '눈을 뜬 채 환하게 활짝 웃는 얼굴', wink: '작은 미소와 장난스러운 윙크', lip_bite: '아랫입술을 살짝 깨문 채 반쯤 내리깐 눈', heavy_lidded: '나른하게 반쯤 감은 눈, 살짝 벌린 입술', knowing_smirk: '한쪽 입꼬리만 올린 알 만하다는 미소, 살짝 가늘게 뜬 눈', pout: '입술을 장난스럽게 내밀고 볼을 살짝 부풀린 밝은 눈', pout_kiss: '눈을 살며시 감고 입술을 작게 내민 뽀뽀 표정' },
      pose: { stand_3q: '카메라 쪽 3/4으로 돌아 서서 한쪽 다리에 무게를 싣고, 한 손은 옆구리나 허리에 둠', stride: '한 발을 앞으로 내디디며 카메라를 향해 걸어 나오는 동작, 옷자락과 머리가 움직임',
        sit_throne: '그 세계에 속한 왕좌·계단·턱에 곧게 앉아 무릎을 모으거나 꼬고, 두 발이 다 보임', kneel: '한쪽 무릎을 꿇고 다른 발을 디딘 채 상체를 곧게 세워 카메라를 봄',
        lean: '그 세계의 구조물(문·난간·탱크·기둥)에 등을 기대고 팔은 편하게', arms_cross: '카메라를 정면으로 보고 팔짱을 낀 채 턱은 수평', hand_heart: '한 손을 가슴에 얹고 다른 손은 옆에 둔 조용하고 의례적인 자세' },
      time: { dawn: '새벽 첫 빛 — 차가운 푸른 그림자, 지평선의 가는 따뜻한 선', day: '맑은 한낮 빛, 선명한 그림자', golden: '석양 — 길고 따뜻한 빛, 짙은 주황 하늘',
        night: '밤 — 장면 속 불·등불·발광이 비추고 위는 어두운 하늘', storm: '다가오는 폭풍 — 무거운 구름, 옷과 머리를 흔드는 바람, 먼 번개', snow: '내리는 눈, 부드럽게 퍼진 빛, 가장자리와 어깨에 쌓인 눈',
        fog: '짙은 안개 — 먼 구조물은 실루엣으로 사라지고 가까운 빛이 안개 속에서 번짐' },
      ctime: { morning: '이른 아침 — 낮고 맑은 빛, 길고 부드러운 그림자', noon: '한낮 — 밝고 고른 빛', golden: '해 질 녘 — 따뜻하고 낮은 해, 긴 그림자', dusk: '땅거미 — 푸른 시간, 불이 켜지기 시작함',
        night: '밤 — 등·화면·창문이 비추고 바깥은 어두움', neon: '네온과 간판 빛 아래의 밤, 색색의 반사', lamplight: '실내의 따뜻한 등불이나 촛불, 나머지는 그늘',
        dawn: '새벽 — 막 밝아 오는 옅은 빛, 서늘하고 고요함', forenoon: '오전 — 맑고 산뜻한 낮빛, 짧고 부드러운 그림자', overcast: '흐린 낮 — 그림자 없는 부드러운 회백색 빛', day_indoor: '낮 실내 — 방을 고르게 채우는 밝은 빛', fluorescent: '차가운 흰 천장 조명, 평평하고 밝음' },
      chair: { tied: '느슨한 번이나 포니테일로 묶음, 몇 가닥이 흘러내림', down: '어깨 위로 풀어 내림', braid: '한쪽 어깨 위로 느슨하게 한 갈래로 땋음',
        hat: '옷에 어울리는 모자·캡·후드, 그 아래로 머리가 보임', wet: '젖어서 뒤로 넘기거나 물이 떨어지는 머리',
        half_up: '윗머리만 묶고 나머지는 풀어 내린 반묶음', messy_bun: '높이 느슨하게 틀어 올린 똥머리, 얼굴 둘레로 잔머리', side_tail: '한쪽 어깨 위로 느슨하게 낮게 묶음',
        twin_tails: '느슨하게 낮게 묶은 양갈래', pinned_up: '뒤로 틀어 올려 핀이나 집게로 고정, 몇 가닥이 흘러내림', one_side: '한쪽으로 넘겨 한 어깨 위로 흘러내림',
        tucked: '양쪽 귀 뒤로 단정하게 넘김', hairband: '부드러운 머리띠로 앞머리를 뒤로 넘김',
        sheep_towel: '작은 수건을 말아 찜질방 양머리로 감싸 올림, 관자놀이에 몇 가닥' }
    },
    /* 칸 이름 — 조립부(lib/prompt-element.js)가 이 열쇠로 부른다(한글을 조립부에 두지 않는다) */
    f: { concept: '캐릭터/콘셉트', age: '성별·나이대', faceSize: '얼굴 크기', faceShape: '얼굴형', placement: '이목구비 배치', eyes: '눈 형태', eyeColor: '눈색', pupil: '동공', nose: '코', lips: '입술',
      skin: '피부색', hairColor: '머리색', hair: '헤어스타일', body: '전체 골격·비례', neck: '목·어깨', bust: '가슴', waist: '허리', hips: '골반·엉덩이', thighs: '허벅지', limbs: '팔·종아리', silhouette: '전체 실루엣',
      philosophy: '철학', colors: '주요 색상', materials: '주요 소재', top: '상의', bottom: '하의', shoes: '신발', accessory: '액세서리', gear: '장비·소품', extra: '부가 요소',
      action: '액션', hands: '손동작', expr: '표정', gaze: '시선', motion: '머리카락·의상 움직임', frame: '구도', camera: '카메라', light: '광원', palette: '장면 팔레트', background: '배경', effects: '환경 효과' },
    /* 조립부가 잇는 말 — {p} 는 앞 낱말 받침에 맞춘 을/를 */
    words: {
      eul: '을', reul: '를',
      root: '원소 {ko}({symbol}, 원자 번호 {number}){p} 의인화한 {ko} 나라의 군주',
      lord: '{family}({family_en}){p} 의인화한 {nation} 나라 {family} 가문의 가문주',
      citizen: '{nation} 나라 {family} 가문의 주민 — 물건 {object}({object_en}){p} 의인화한 여성',
      citWear: ', 그 물건을 실물 크기의 의상으로 입는다', citMotif: ', 물건은 옷·장식의 재질·색·형태로만 담고 손에 들지 않는다',
      world: ' — {world} 세계', impression: ' · 첫인상: ', adult: '성인 여성',
      traitsN: '원소 성질 — ', traitsF: '가문 성질 — ', detail: ' — 의상 디테일: ', detailCit: ' — 작은 장식(물건이 의상을 이끈다): ',   /* 의상 디테일(2026-11-29) — 3절 상의 칸 끝 */
       object: '물건 — ', expo: ' · 노출: ', expoChosen: ' · 노출(고른 것): ',
      scene: '이번 장소: ', note: '장면 메모: ', legs: '다리: ', hands: { 'BOTH HANDS': '두 손', 'RIGHT HAND': '오른손', 'LEFT HAND': '왼손' },
      casualRule: '일상컷 규칙: ', sec: ['2.캐릭터 외형', '3. 코디네이션', '4. 장면']
    },
    /* 영어 줄이 가리키던 옛 머리말 → 구조판 칸 이름(정규식 글, 순서대로) */
    refs: [['\\bthe costume WORLD describes\\b', 'the costume in 상의'], ['\\bWORLD\\b', '배경'], ['\\bSCENE \\(chosen\\)', '이 문구'], ["\\bSCENE's\\b", '이 문구의'], ['\\bSCENE\\b', '이 문구'],
      ['\\bPROP\\b', '장비·소품'], ['\\bCROP\\b', '구도'], ['\\bGAZE\\b', '시선'], ['\\bCOMPOSITION\\b', '구도']],
    /* 생성기 외형 칸 → 2절 칸 열쇠(f). 1 은 그 칸의 설계 값을 고른 값으로 바꾸고, 0 은 고른 값을 앞에 붙인다. 없는 것(풀이 줄 포함)은 「직접 고른 외형」 칸 */
    paramField: {
      'apparent age': ['age', 1], 'body type': ['body', 1], 'height impression': ['body', 0], 'shoulder build': ['neck', 1], 'torso / chest build': ['bust', 1],
      'torso length': ['waist', 0], 'waist / hip silhouette': ['hips', 1], 'leg proportion': ['thighs', 0], 'lower-body build': ['thighs', 1], 'body measurements (B/W/H)': ['silhouette', 0],
      'skin tone': ['skin', 1], 'face shape': ['faceShape', 1], 'face length': ['faceShape', 0], 'face width': ['faceShape', 0], 'jaw & chin': ['faceShape', 0],
      'eye shape': ['eyes', 1], 'eye size': ['eyes', 0], 'eye tilt': ['eyes', 0], 'eye spacing': ['placement', 0], 'eyebrows': ['eyes', 0],
      'eye color': ['eyeColor', 1], 'heterochromia': ['eyeColor', 1], 'eye color consistency': ['eyeColor', 0], 'nose character': ['nose', 1], 'lips': ['lips', 1],
      'hair color': ['hairColor', 1], 'hairstyle': ['hair', 1], 'hair length': ['hair', 0], 'bangs': ['hair', 0], 'hair accent': ['hair', 0],
      'hair texture': ['hair', 0], 'hair volume': ['hair', 0], 'parting': ['hair', 0]
    },
    heading: ['체형'],   /* 값 없이 「체형:」 한 줄 — 아래 일곱 칸의 머리 */
    extra: { s2: '직접 고른 외형', s4: '덧붙임' },   /* 생성기에서 고른 외형 · 덧붙임 칸이 있을 때만 맨 끝에 */
    bodyKeys: ['전체 골격·비례', '목·어깨', '가슴', '허리', '골반·엉덩이', '허벅지', '팔·종아리', '전체 실루엣'],
    body: {
      petite: ['작고 아담한 체격, 몸에 맞는 자연스러운 다리 비율', '가는 목, 좁고 부드러운 어깨선', '작고 자연스러운 볼륨', '가는 허리', '작고 부드러운 골반', '가늘고 매끈한 허벅지', '가는 팔과 종아리, 작은 손목과 발목', '작고 균형 잡힌 아담한 실루엣'],
      slender: ['가늘고 늘씬한 체격, 긴 다리', '자연스러운 목 길이, 부드러운 어깨선', '적당한 볼륨', '잘록한 허리', '허리와 자연스럽게 이어지는 골반', '가늘고 매끈한 허벅지', '길고 가는 팔과 종아리, 가는 손목과 발목', '곧고 가는 늘씬한 실루엣'],
      lanky: ['마르고 다리가 긴 체격', '자연스러운 목 길이, 곧은 어깨선', '작은 볼륨', '곧게 떨어지는 허리', '좁은 골반', '길고 가는 허벅지', '길고 가는 팔과 종아리', '길쭉하고 가벼운 실루엣'],
      athletic: ['탄력 있고 균형 잡힌 운동형 체격', '자연스러운 목 길이, 곧은 어깨선', '적당한 볼륨', '단단하고 잘록한 허리', '안정적인 골반', '매끈하고 탄력 있는 허벅지 — 근육이 도드라지지 않음', '매끈한 팔과 종아리, 가는 손목과 발목', '균형 잡힌 실루엣, 부드러운 곡선 위에 은은한 탄력 — 근육을 과장하지 않음(no visible muscle definition)'],
      curvy: ['굴곡진 체격', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리', '허리와 대비되는 둥글고 넓은 골반', '윗부분에 볼륨 있는 허벅지, 무릎을 향해 완만하게 좁아지는 형태', '부드러운 팔과 종아리, 가는 손목과 발목', '부드럽고 굴곡이 분명한 실루엣'],
      tall_statuesque: ['키가 크고 다리가 긴 당당한 체격', '자연스러운 목 길이, 곧은 어깨선', '균형 잡힌 볼륨', '잘록한 허리', '허리와 대비되는 골반', '길고 매끈한 허벅지', '긴 팔과 종아리, 가는 손목과 발목', '길고 곧은 조각 같은 실루엣'],
      broad_strong: ['어깨가 넓고 힘 있는 체격', '자연스러운 목 길이, 넓고 곧은 어깨', '적당한 볼륨', '단단한 허리', '안정적인 골반', '힘 있는 허벅지 — 근육이 도드라지지 않음', '힘 있되 매끈한 팔과 종아리', '넓은 어깨에서 내려오는 힘 있는 실루엣 — 보디빌더처럼 근육을 과장하지 않음(no visible muscle definition)'],
      hourglass: ['모래시계형 체격', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '확실히 잘록한 허리, 갈비뼈에서 골반으로 이어지는 매끄러운 굴곡', '가슴과 균형을 이루는 넓은 골반', '윗부분에 자연스러운 볼륨, 무릎을 향해 완만하게 좁아지는 형태', '부드러운 팔과 종아리, 가는 손목과 발목', '가슴·허리·골반의 대비가 분명한 모래시계형'],
      voluptuous: ['풍만한 체격', '자연스러운 목 길이, 부드러운 어깨선', '아주 풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리', '넓고 풍성한 골반과 엉덩이', '풍성한 허벅지', '부드럽고 둥근 팔과 종아리', '가슴·골반·허벅지가 풍성한 곡선 실루엣'],
      busty_slender: ['길고 늘씬한 체격, 긴 다리', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리, 갈비뼈에서 골반으로 이어지는 매끄러운 굴곡', '허리와 대비되는 넓이, 부드러운 볼륨', '윗부분에 자연스러운 볼륨, 무릎을 향해 완만하게 좁아지는 형태', '길고 늘씬한 팔과 종아리, 가는 손목과 발목', '가슴·허리·골반의 대비가 분명하며 곡면이 자연스럽게 이어지는 늘씬한 모래시계형'],
      curvy_athletic: ['탄력 있고 굴곡진 체격, 긴 다리', '자연스러운 목 길이, 곧은 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리, 갈비뼈에서 골반으로 이어지는 매끄러운 굴곡', '허리와 대비되는 둥근 골반, 부드러운 볼륨', '윗부분에 자연스러운 볼륨, 무릎을 향해 완만하게 좁아지는 형태 — 근육이 도드라지지 않음', '매끈한 팔과 종아리, 가는 손목과 발목', '가슴·허리·골반의 대비가 분명한 모래시계형, 부드러운 곡선 위에 은은한 탄력(soft curves with subtle tone) — 근육이 도드라지지 않게(no visible muscle definition)'],
      /* 2026-11-12 core v6 두 체형(삼국지에서 만든 글) — 슬림 근육형은 은은한 세로 복근, 아담한 풍만형은 작은 키에 큰 볼륨 */
      lean_toned: ['날씬하고 단단한 체격', '자연스러운 목 길이, 은은하게 다듬어진 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '가늘고 단단한 허리, 은은하게 드러나는 세로 복근', '허리와 자연스럽게 이어지는 골반', '매끈하고 탄력 있는 허벅지', '살짝 다듬어진 팔과 매끈한 종아리, 가는 손목과 발목', '군살 없이 날씬하고 단단한 실루엣, 은은한 세로 복근과 살짝 다듬어진 팔 — 보디빌더처럼 근육을 과장하지 않음'],
      petite_voluptuous: ['작은 키의 아담하고 다부진 골격에 풍만한 체격', '가는 목, 좁고 부드러운 어깨선', '아주 풍만하고 묵직한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리', '허리와 대비되는 넉넉하고 둥근 골반', '사실적인 굵기의 허벅지', '사실적인 팔과 종아리, 작은 손목과 발목', '작은 몸에 가슴·골반의 볼륨이 풍성한 아담한 곡선 실루엣'],
      /* 2026-11-16 삼국지 공방에서 옮김(사용자 「응 다 옮겨주고」) */ 
      tall_curvy: ['키가 크고 다리가 긴 당당한 굴곡 체격', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리, 갈비뼈에서 골반으로 이어지는 매끄러운 굴곡', '가슴과 균형을 이루는 넓은 골반', '길고 매끈한 허벅지, 윗부분에 자연스러운 볼륨', '긴 팔과 종아리, 가는 손목과 발목', '키가 크고 다리가 긴 굴곡진 실루엣'],
      strong_curvy: ['어깨가 넓고 힘 있는 굴곡 체격', '자연스러운 목 길이, 넓고 곧은 어깨', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '단단하고 또렷한 허리선', '넓고 둥근 골반', '힘 있는 허벅지 — 근육이 도드라지지 않음', '힘 있되 매끈한 팔과 종아리', '넓은 어깨에 가슴·골반의 볼륨이 분명한 힘 있는 곡선 실루엣 — 보디빌더처럼 근육을 과장하지 않음'],
      petite_curvy: ['작고 아담한 굴곡 체격, 몸에 맞는 자연스러운 다리 비율', '가는 목, 좁고 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리', '허리와 대비되는 둥근 골반', '부드럽고 매끈한 허벅지', '가는 팔과 종아리, 작은 손목과 발목', '작은 몸에 볼륨이 분명한 아담한 곡선 실루엣'],
      pear_curvy: ['서양배형 굴곡 체격', '자연스러운 목 길이, 좁고 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리', '어깨보다 넓고 풍성하게 둥근 골반', '굵고 풍만한 허벅지', '부드러운 팔과 종아리, 가는 손목과 발목', '좁은 어깨에서 넓고 둥근 골반으로 퍼지는 서양배형 실루엣'],
      willowy_curvy: ['버들처럼 길고 낭창한 체격, 긴 팔다리', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '가늘고 잘록한 허리', '허리와 대비되는 둥근 골반', '길고 가는 허벅지, 윗부분에 부드러운 볼륨', '길고 가는 팔과 종아리, 가는 손목과 발목', '길고 낭창하면서 곡선이 부드러운 실루엣'],
      /* 2026-11-29 core v11 — 체형 여섯 */
      athletic_hourglass: ['단단한 운동형 모래시계 체격', '자연스러운 목 길이, 다듬어진 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '날카롭게 잘록한 허리', '힘 있고 둥근 골반', '탄력 있고 힘 있는 허벅지', '다듬어진 팔과 매끈한 종아리, 가는 손목과 발목', '다듬어진 어깨와 팔 아래로 가슴·허리·골반의 대비가 분명한 모래시계형 — 보디빌더처럼 근육을 과장하지 않음'],
      soft_plush: ['부드럽고 통통한 굴곡 체격', '자연스러운 목 길이, 둥글고 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '부드럽게 둥근 배로 이어지는 허리', '넓고 부드러운 골반', '풍성한 허벅지', '부드럽고 둥근 팔과 종아리', '어디나 부드럽고 포근한 곡선 실루엣'],
      long_legged_curvy: ['짧은 상체에 아주 긴 다리의 굴곡 체격', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '잘록한 허리', '허리와 대비되는 둥근 골반', '아주 길고 매끈한 허벅지', '긴 팔과 아주 긴 종아리, 가는 손목과 발목', '긴 다리가 먼저 읽히는 굴곡진 실루엣'],
      muscular_curvy: ['근육이 드러나는 굴곡 체격', '자연스러운 목 길이, 근육이 보이는 어깨', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '복근이 또렷한 허리', '넓은 골반', '근육이 보이는 허벅지', '근육이 보이는 팔과 종아리', '근육과 곡선이 함께 보이는 힘 있는 실루엣 — 근육은 운동선수 정도, 보디빌더처럼 부풀리지 않음'],
      wasp_waist: ['극적인 굴곡 체격', '자연스러운 목 길이, 부드러운 어깨선', '풍만한 볼륨, 자연스럽게 연결되는 둥근 입체감', '타고난 아주 가는 허리 — 코르셋 없이', '극적으로 넓고 둥근 골반', '풍성한 허벅지', '부드러운 팔과 종아리, 가는 손목과 발목', '아주 가는 허리와 넓은 골반의 대비가 극적인 실루엣'],
      top_heavy_slim: ['날씬한 골격에 상체가 풍만한 체격', '자연스러운 목 길이, 넓은 가슴판과 부드러운 어깨선', '아주 풍만하고 묵직한 볼륨', '가는 허리', '좁고 날씬한 골반', '가늘고 매끈한 허벅지', '가는 팔과 가는 종아리', '풍만한 상체 아래로 날씬한 골반과 가는 다리가 이어지는 실루엣']
    },
    age: { nineteen: '열아홉(성인)', baby_faced: '동안', early_20s: '20대 초반', mid_20s: '20대 중반', late_20s: '20대 후반', early_30s: '30대 초반',
late_30s: '30대 후반' },
    tier: { root: '군주', lord: '가문주', citizen: '주민' },
    /* 세계 그림 칸의 기본 글 — 설계 값이 없는 칸 */
    fixed: {
      faceSize: '신체 대비 작은 얼굴',
      placement: '자연스러운 미간, 비교적 짧은 중안면, 균형 잡힌 눈·코·입 배치',
      pupil: '작고 둥근 짙은 동공',
      noDesign: '설계 지정 없음 — 화풍과 장면에 맞게',
      accessory: '원소 기호 "{symbol}"와 원자 번호 "{number}"{number_eul} 새긴 장식 하나',   /* 2026-11-06 「한 번씩만」 뺐다 — 본인 원소 기호 · 번호는 그림 여러 곳에 나와도 된다(헬륨 메카 탱크, 사용자 「이름을 알 수 있어서 더 좋은거 같아」), 그 밖의 글자만 금지(배경 끝 문장) */
      handsEmpty: '없음 — 두 손은 비어 있고 아무것도 들지 않는다',
      handsWear: '없음 — 물건은 실물 크기의 의상으로 입고, 두 손은 비어 있다',
      sameAsTop: '상의 칸의 의상 설명을 따름',
      noneExtra: '없음',
      action: '카메라를 향해 천천히 한 걸음 내딛는 동작',
      hands: '양손을 몸 옆에 두고 손가락을 자연스럽게 느슨하게 굽힘 — 아무것도 들지 않음',
      handsPose: '자세 칸대로 — 아무것도 들지 않음',
      expr: '입술을 다문 차분한 표정',
      gaze: '관객을 향함',
      motion: '머리끝과 옷자락이 가볍게 흩날림',
      frame: '세로 2:3, 머리부터 발끝까지 포함한 전신, 인물을 화면 중앙에 크게 배치',
      camera: '얼굴 높이에서 수평으로 잡은 시점(eye-level camera) — 턱은 들지도 당기지도 않고 얼굴에 올려다보는 원근 없음, 몸과 얼굴을 카메라 쪽으로 살짝 돌린 완만한 3/4 방향',   /* 2026-11-06 낮은 시점 → 수평 3/4. 올려다본 세계 그림을 일상컷이 붙이면 하관이 길고 턱이 무거운 얼굴로 따라갔고, 정면은 일상컷 고개 각도를 굳혔다(갸라도스 시험) — 사용자 「수평 정면 3/4 구도를 기본으로 하자」 */
      light: '밝은 주광, 머리카락 가장자리의 가는 역광(rim light)',
      text: '글자는 "{symbol}"와 "{number}" 말고는 쓰지 않는다 — 그 둘도 옷 · 깃발 · 간판 · 기계에 새기거나 빛나는 장면 속 글자로만, 그림 위에 뜬 라벨 · 모서리 배지 · 주기율표 칸 · 자막으로는 그리지 않는다. 생물·두 번째 인물 없음',
      effects: '장면에 맞는 옅은 공기 효과, 바닥의 작은 반사'
    },
    /* 세계마다 3 · 4절 기본 글 — 손글 칸이 없는 카드의 옷 · 빛. 옛 영어 세계 옷 문장(WORLDS 의 tail)을 그대로 쓰지 않는다:
       스팀펑크의 「muted palette · riding trousers · hazy gaslight」 가 그림을 실사 · 갈색으로 끌었다(2026-11-04 헬륨 — 광택 소재 · 파스텔 · 보조광 · 빛 입자로 맞췄고, 승마 바지는 사용자가 뺐다).
       옷 칸은 노출과 따로 — 열고 닫는 것은 철학 칸의 노출 글이 정한다 */
    worlds: {
      fantasy: {
        philosophy: '하이 판타지 왕실·전사 의상 — 성질을 판갑·금속 장식·옷 문양의 은은한 마법 빛으로',
        top: '원소 성질을 담은 금속 목가리개와 양쪽 어깨에 대칭으로 얹힌 판갑 견갑, 그 아래 성질의 색을 담은 비단 상의 — 코르셋 없음',
        bottom: '바닥까지 흐르는 긴 타바드나 로브, 허리를 두르는 가는 금속 사슬띠',
        shoes: '발등을 감싸는 금속 샌들 부츠',
        extra: '성질을 담은 작은 보석 하나를 박은 가는 서클릿, 어깨 뒤로 흐르는 망토',
        citTop: '물건의 실루엣·부품·재질이 한눈에 읽히도록 천·단조 금속·장식으로 옮긴 판타지풍 의상과 머리 장식 — 코르셋·현대 소재·기계 없음',
        light: '밝은 낮빛, 차가운 하늘 반사광, 머리카락 가장자리의 가는 역광(rim light), 판갑 문양의 은은한 마법 빛',
        effects: '떠다니는 작은 빛 입자, 매끈한 바닥에 비치는 인물'
      },
      steampunk: {
        philosophy: '공상 모험 이야기 속 빅토리아풍 탐험가·장인의 우아한 현장 복장 — 성질을 광택 황동 장치와 빛나는 유리 부품으로',
        top: '윤기 있는 실크 하이넥 블라우스, 팔꿈치 위로 걷어 올린 소매, 허리에서 단추를 채운 은은한 광택의 새틴 조끼',
        bottom: '짧은 버슬 스커트, 허리의 윤기 나는 가죽 벨트와 광택 황동 고정쇠',
        shoes: '끈으로 묶는 윤기 나는 가죽 부츠',
        extra: '목에 건 광택 황동 고글, 벨트에 매단 성질을 담은 작은 유리관이나 계기 — 갑옷·망토·관 없음',
        citTop: '물건의 실루엣·부품·재질이 한눈에 읽히도록 실크·가죽·광택 황동 장식으로 옮긴 빅토리아풍 의상과 머리 장식 — 갑옷·망토·코르셋 없음',
        light: '밝고 따뜻한 햇빛, 흰 구름에 반사된 부드러운 하늘빛, 머리카락 가장자리의 가는 역광(rim light), 성질을 담은 장치의 빛이 옷 가장자리에 은은하게 번지는 보조광',
        palette: '밝고 화사한 파스텔 톤(high-key pastel) — 갈색·짙은 황동으로 가라앉지 않게',
        hair: '묶거나 모자·고글 속에 넣지 않고 풀어 둔 그대로',
        hairTied: '모자·고글 속에 넣지 않음',   /* 원래 묶는 머리 모양(포니테일 · 땋은 머리 · 반묶음)엔 「풀어 둔 그대로」 가 부딪힌다(2026-11-04 우라늄) */
        tiedHair: ['ponytail', 'low_ponytail', 'twin_tails', 'braids', 'side_braid', 'half_up', 'updo_bun',
          /* 2026-11-16 삼국지에서 옮긴 묶은 머리 */ 'side_ponytail', 'braided_crown', 'double_buns', 'chignon', 'messy_bun', 'topknot_tails', 'twin_loops', 'cloud_updo', 'tilted_bun', 'ribbon_low_tail', 'segmented_tail', 'giant_twin_tails', 'giant_braid', 'triple_tails',
          /* 2026-11-29 core v11 */ 'high_ponytail', 'braided_pigtails', 'french_braid', 'bubble_ponytail', 'bun_tails', 'half_up_buns', 'side_shaved_braid'],
        effects: '장치 주변에 떠다니는 작은 빛 입자, 배관에서 피어오르는 옅고 하얀 증기, 밝은 바닥에 비치는 인물'
      },
      mecha: {
        philosophy: '미래형 메카 슈트 — 판 · 관절 · 바인더 · 발광선이 성질을 싣고, 판은 관절이 보이는 단단한 장갑으로 읽혀야 한다(천이나 드레스가 아니다)',
        bottom: '상의와 이어지는 장갑 — 설계 문장대로',
        shoes: '장갑 부츠 — 설계 문장대로',
        extra: '등 뒤 유닛이 모티브를 실을 수 있다',
        light: '밝은 주광, 차가운 반사광, 머리카락 가장자리의 가는 역광(rim light), 장갑 이음새의 은은한 발광',
        effects: '떠다니는 작은 빛 입자, 반질한 바닥에 비치는 인물과 발광'
      }
    },
    /* 세계마다 소재 기본 글 — 금지어를 한글로 */
    materials: {
      fantasy: '판갑·금 세공·비단·가죽, 은은한 마법 빛 — 코르셋·현대 소재·기계 없음',
      steampunk: '윤기 있는 실크·새틴·가죽·광택 황동 — 갑옷·망토·코르셋 없음',
      mecha: '단단한 장갑판·관절·발광선 — 천이나 드레스로 읽히지 않게'
    },
    /* 일상컷 칸의 기본 글 */
    casual: {
      concept: '첨부한 {world} 세계 그림의 그 여성 — {who}가 보내는 쉬는 날의 한 장면',
      same: '첨부 그림 그대로',
      age: '첨부 그림 그대로 — 성인 여성',
      hair: '첨부 그림 그대로 — 길이와 머리 모양을 바꾸지 않음',
      hairChange: '첨부 그림의 색·길이 그대로 — {hair}',
      philosophy: '그 장소에 맞는 평상복 — 원소는 작은 장신구나 주변 물건으로만, 옷의 색·무늬·재단은 그 옷 고유의 것',
      colors: '그 옷 고유의 색',
      materials: '그 옷 고유의 소재',
      shoes: '의상과 장소에 맞게',
      accessory: '원소의 시각 언어({traits})를 담은 작은 장신구 하나, 팔레트 {palette}',
      handsEmpty: '없음 — 두 손에 든 것은 손동작 칸대로',
      palette: '첨부 그림과 같은 밝기·채도·톤',
      motion: '장면에 맞게 자연스럽게',
      exprNone: '장면에 맞는 옅은 표정',
      exprTail: ' — 눈썹·눈꺼풀·입꼬리로만 옅게, 얼굴 생김새는 첨부 그림 그대로',
      text: '생물·두 번째 인물 없음 — 붐비는 곳이면 흐릿한 배경 인물만',
      /* 동물(2026-11-23) — 동물원 · 수족관 · 동물 카페 · 연못(트리 animals)은 배경에만, 돌봄 장소(묶음 companion)는 장면이 말한 한 마리 */
      textAnimals: '이 장소의 동물은 배경에만 — 유리 · 울타리 너머나 멀리, 실제 크기로, 그녀에게 닿거나 몸에 섞이지 않게. 두 번째 인물 없음 — 붐비는 곳이면 흐릿한 배경 인물만',
      textCompanion: '장면이 말한 동물 한 마리만 곁에 — 실제 크기의 따로 된 동물, 몸이 그녀와 섞이지 않고 사람이 아니다. 다른 동물 · 두 번째 인물 없음 — 붐비는 곳이면 흐릿한 배경 인물만',
      /* 2026-11-06 사용자 — 카메라 · 자세가 얼굴을 길게 · 턱을 무겁게 만들지 않게. 일상컷 규칙 줄 끝 · 1절 NEGATIVE 줄 끝에, 일상컷만 */
      faceLock: 'From any camera angle or pose — low or high camera, chin resting on a hand, profile, looking back — keep the reference image’s face shape, jaw length and face length-to-width ratio; perspective and pose must never lengthen her lower face or make her jaw look heavier than in the reference.',
      negative: 'face lengthened by the camera angle, heavy jaw',
      /* 사건 컷(2026-11-29) — 표정은 사건이 일으킨 감정을 분명하게, 주변 사람은 같은 사건에 반응(world) */
      exprNoneEvent: '사건이 그녀에게 일으킨 감정',
      exprTailEvent: ' — 사건이 일으킨 감정이 눈썹·눈·입에 한눈에 분명하게, 얼굴 생김새는 첨부 그림 그대로',
      textEvent: '주변 사람들은 같은 사건에 반응한다 — {world} — 같은 바닥 · 빛 · 화풍, 거리만큼의 크기로, 그녀 옆에서 포즈를 잡거나 카메라를 보지 않게'
    }
  };

  root.AtelierSpec = {
    FACE_DESIGN: FACE_DESIGN,
    WORLDS: WORLDS, TIERS: TIERS, CITIZEN_WEAR: CITIZEN_WEAR, ROOT_HANDS: ROOT_HANDS,
    TRAITS_HEAD: TRAITS_HEAD, FAMILY_HEAD: FAMILY_HEAD, PALETTE_HEAD: PALETTE_HEAD,
    OUTPUT: OUTPUT, POSE_DEFAULT: POSE_DEFAULT, WORLD_POSES: WORLD_POSES, WORLD_TIMES: WORLD_TIMES, SCENE_HEAD: SCENE_HEAD, CITIZEN_MECHA: CITIZEN_MECHA, CITIZEN_EXPOSURE_BOLD: CITIZEN_EXPOSURE_BOLD, CHEST: CHEST, EXPR_HEAD: EXPR_HEAD, BODY_LINE: BODY_LINE, RULES: RULES, NOTES: NOTES, FILES: FILES, VISTA: VISTA,
    SILHOUETTES: { fantasy: FANTASY_SILHOUETTES, steampunk: STEAMPUNK_SILHOUETTES, mecha: MECHA_SILHOUETTES }, SILHOUETTE_HEAD: SILHOUETTE_HEAD, SIL_POOLS: SIL_POOLS, SIL_TAGS: SIL_TAGS, PALETTE_ALT: PALETTE_ALT, OUTFIT_DETAILS: OUTFIT_DETAILS,
    WORLD_FREE: WORLD_FREE, OUTFIT_FREE: OUTFIT_FREE, FREE_DESIGN: FREE_DESIGN, WORLD_SHORT: WORLD_SHORT, CASUAL: CASUAL, CASUAL_FIXED: CASUAL_FIXED, ASPECT_OPTIONS: ASPECT_OPTIONS, ASPECT_FRAME: ASPECT_FRAME, CROP_EDGE: CROP_EDGE, CLOSE_FRAMES: CLOSE_FRAMES,
    CASUAL_HAND_WORDS: CASUAL_HAND_WORDS, CLOSE_AXIS_GUIDES: CLOSE_AXIS_GUIDES, LENS_GUIDES: LENS_GUIDES,
    LOCAL_AXES: LOCAL_AXES, ADVANCED_OPTIONS: ADVANCED_OPTIONS, ADVANCED_LABELS: ADVANCED_LABELS, ADV_AXIS: ADV_AXIS, ADV_VAL: ADV_VAL, SCENE_AXIS_GUIDES: SCENE_AXIS_GUIDES,
    EXPRESSION_OPTIONS: EXPRESSION_OPTIONS, EXPRESSION_DETAIL: EXPRESSION_DETAIL, STRUCT: STRUCT
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ── core:v15 begin 786b05d9d1a7 — style-atelier core/v15/vocab.json 에서 core/sync.cjs 가 옮긴 것. 손으로 고치지 않는다 ── */
(function (S) {
  if (!S) return;
  var C = {"FACE_DESIGN":{"age":{"nineteen":"AGE: nineteen years old adult — a fresh, youthful adult face; no facial lines.","baby_faced":"AGE: a baby-faced adult woman in her twenties — a fresh, youthful face that looks younger than her years, softly rounded cheeks and bright eyes; clearly a grown woman; no facial lines.","early_20s":"AGE: about twenty — a youthful face; no facial lines.","mid_20s":"AGE: mid-twenties — a young-adult face; no facial lines.","late_20s":"AGE: late twenties — a clear adult face; no wrinkles, folds or under-eye bags.","early_30s":"AGE: early thirties — a poised, graceful face; at most faint lines, no deep folds or under-eye bags.","late_30s":"AGE: late thirties — a glamorous, alluring mature beauty in her prime: confident, sensual poise, a knowing gaze and a ripe, womanly figure; smooth, radiant skin with at most the faintest lines at the eye corners; never old, tired, gaunt or matronly."},"impression":{"elegant":"an elegant, refined presence","cool":"a cool, aloof beauty","sharp":"a sharp, striking, intense look","mature":"a mature, poised woman","soft":"a soft, gentle warmth","glamorous":"a glamorous, sultry allure","rugged":"a rugged, tough, outdoorsy look","stoic":"a stoic, unreadable reserve","boyish":"a boyish, mischievous tomboy energy","regal":"a regal, imperious haughtiness","cute":"a cute, bright-eyed sweetness","cheerful":"a cheerful, sunny openness","languid":"a languid, sleepy-eyed ease","fierce":"a fierce, wild ferocity","melancholic":"a quiet melancholy","androgynous":"a striking androgynous handsomeness","innocent":"a clear, innocent purity","seductive":"a seductive, smouldering allure — a slow, inviting gaze","provocative":"a provocative, teasing boldness — a challenging, half-lidded stare and a knowing closed-lip smile","decadent":"a decadent, world-weary glamour — a cool, unhurried gaze with eyes fully open and a jaded, careless poise","femme_fatale":"a dangerous femme-fatale poise — cool, calculating eyes behind a faint smile","coquettish":"a coquettish, flirtatious charm — a sidelong glance and a playful pout","haughty":"a haughty, untouchable pride — a cool, superior gaze and a proud, straight-backed poise","mischievous":"a mischievous, sly-fox playfulness — narrowed, amused eyes","dreamy":"a dreamy, faraway gaze — soft unfocused eyes, lost in thought","mysterious":"an enigmatic, mysterious aura — an unreadable, veiled gaze","confident":"a bold, self-assured confidence — a direct, steady gaze","icy":"an icy, cold beauty — piercing, emotionless eyes","shy":"a shy, bashful sweetness — a lowered gaze and a faint blush","sassy":"a sassy, spirited attitude — a raised brow and a sharp little smile","wistful":"a wistful, longing tenderness — soft, misty eyes"},"skin_tone":{"porcelain":"porcelain-pale skin","fair":"fair skin","warm_beige":"warm beige skin","olive":"olive skin","golden_tan":"light warm-beige skin with a golden undertone","bronze":"bronze-brown skin","deep_brown":"deep brown skin","honey_tan":"light honey-beige skin"},"eye_size":{"small":"smaller eyes","medium":"","large":"large eyes"},"eye_tilt":{"up":"outer eye corners lifted","level":"level outer eye corners","down":"outer eye corners turned down"},"cheeks":{"high":"high, prominent cheekbones","full":"soft, full cheeks","lean":"lean cheeks with a slight hollow beneath the cheekbones"},"eye_spacing":{"close":"close-set eyes","wide":"wide-set eyes"},"eye_detail":{"aegyo_sal":"a soft, plump aegyo-sal fold under the eyes","long_lashes":"long, thick lashes","heavy_lids":"heavy upper lids"},"mark":{"freckles":"a dusting of freckles across nose and cheeks","mole_eye":"a small beauty mark under one eye","mole_lip":"a small beauty mark beside the lips","winged_liner":"sharp winged eyeliner","smoky":"smoky dark eye makeup","red_lip":"a soft rose-red tint on the lips","dark_lip":"dark berry lipstick","gloss":"glossy nude lips","blush":"rosy flushed cheeks","bare":"a bare, makeup-free face","scar":"a thin faint scar through one eyebrow","sun_kissed":"a sun-kissed flush across the nose and cheeks","mole_cheek":"two tiny moles on one cheekbone"},"bangs":{"none":"no bangs, forehead bare","straight":"blunt straight bangs","side_swept":"side-swept bangs","curtain":"curtain bangs","one_eye":"long bangs falling over one eye","parted":"center-parted bangs framing the face","choppy":"choppy uneven bangs","wispy":"wispy see-through bangs","baby":"short baby bangs","side_locks":"no bangs, long face-framing side locks","asymmetric":"asymmetric bangs","swept_back":"hair swept back off the forehead"},"parting":{"center":"a centre parting","off_center":"a slightly off-centre parting","deep_side":"a deep side parting","none":"no visible parting"},"hair_length":{"chin":"chin-length","shoulder":"shoulder-length","mid_back":"falling to mid-back","waist":"falling to the waist"},"param":{"impression":"facial character","skin_tone":"skin tone","eye_size":"eye size","eye_tilt":"eye tilt","bangs":"bangs","age":"apparent age","cheeks":"cheeks","eye_spacing":"eye spacing","eye_detail":"eye detail","parting":"parting","hair_length":"hair length"}},"EXPRESSION_DETAIL":{"calm":"a relaxed, unforced face, lips gently closed","focused":"attentive, steady eyes, mouth closed","soft_smile":"a faint soft smile, relaxed eyes","half_smile":"a slight smile, lips closed, eyes open","playful":"a light teasing smile, bright eyes","confident":"a composed, self-assured look","sensual":"softly lidded eyes, lips relaxed","provocative":"a cool, knowing look","sleepy":"softly drowsy eyes, relaxed mouth","candid":"a natural, unposed in-between expression","mildly_annoyed":"a faint pout, brows slightly drawn","surprised":"lightly raised brows, lips slightly parted","curious":"one brow slightly raised, attentive eyes","serious":"a level, steady look, mouth closed","amused":"a small closed-lip smile that reaches the eyes","bored":"an idle, unbothered look","pensive":"a quiet, thoughtful look, lips lightly closed","smug":"a faint knowing smile","gentle":"a warm, gentle look with a faint smile","determined":"a firm, resolute look with calm, steady eyes","exhausted":"tired but soft eyes, a relaxed face","nostalgic":"a soft faraway look with a faint wistful smile","unimpressed":"a cool, unimpressed look","flustered":"a slightly flustered look with a light blush","proud":"a proud, poised look with a faint closed-lip smile","wistful":"a faint wistful smile, soft eyes","mischievous":"a small sly smile, bright eyes","relieved":"a relaxed, relieved look","cold_smile":"a faint cool smile, calm composed eyes","laughing":"a natural laugh, eyes crinkled, mouth open in a smile","laughing_open":"a bright open laugh, eyes open and engaged","wink":"a playful wink with a small smile"},"FRAME":{"s1":"1. STYLE","s2":"2. CHARACTER","s3":"3. {costume} — {genre}","s4":"4. SCENE","s5":"5. CONSTRAINTS","anatomy":"Anatomy: one head, two arms and two legs, each joined at its natural joint; natural hands with five fingers.","avoid":"Avoid: {list}."}};
  Object.keys(C).forEach(function (t) { if (t === "FRAME") { S.CORE_FRAME = C[t]; return; } if (!S[t]) return; Object.keys(C[t]).forEach(function (g) {
    if (!(g in S[t])) return;
    if (C[t][g] && typeof C[t][g] === "object") { if (!S[t][g] || typeof S[t][g] !== "object") return; Object.keys(C[t][g]).forEach(function (k) { if (k in S[t][g]) S[t][g][k] = C[t][g][k]; }); }
    else S[t][g] = C[t][g];
  }); });
  S.CORE_VERSION = "v15";
})((typeof window !== "undefined" ? window : globalThis).AtelierSpec);
/* ── core:v15 end ── */

/* ── casual-colors begin — style-atelier shared/data/casual-common.json colors 에서 shared/sync-casual.cjs 가 옮긴 것. 손으로 고치지 않는다 ── */
(function (S) {
  var L = S.OUTFIT_COLORS || (S.CASUAL || {}).colors, HUE = null;
  var A = {"pastel":[{"key":"pistachio","ko":"피스타치오","en":"soft pastel pistachio green","hue":"green"},{"key":"pastel_apricot","ko":"파스텔 살구","en":"soft pastel apricot","hue":"orange"}],"vivid":[{"key":"vivid_violet","ko":"비비드 바이올렛","en":"vivid violet","hue":"purple"},{"key":"bright_turquoise","ko":"밝은 터키석","en":"bright turquoise","hue":"teal"},{"key":"poppy_red","ko":"양귀비 레드","en":"warm poppy red","hue":"red"}],"earth":[{"key":"cinnamon","ko":"시나몬","en":"warm cinnamon brown","hue":"brown"},{"key":"baked_terracotta","ko":"구운 테라코타","en":"baked terracotta","hue":"orange"},{"key":"earth_moss","ko":"이끼 그린","en":"earthy moss green","hue":"green"}],"mono":[{"key":"ash_black","ko":"워싱 블랙","en":"washed ash black","hue":"black"},{"key":"black_ivory","ko":"블랙 앤 아이보리","en":"black with ivory trim","hue":"black"}],"jewel":[{"key":"ruby","ko":"루비","en":"glowing ruby red","hue":"red"},{"key":"tanzanite","ko":"탄자나이트","en":"deep tanzanite blue","hue":"blue"},{"key":"peridot","ko":"페리도트","en":"bright peridot green","hue":"green"}],"denim":[{"key":"black_denim","ko":"블랙 데님","en":"washed black denim","hue":"black"},{"key":"raw_denim","ko":"생지 데님","en":"dark raw-denim blue","hue":"blue"}],"pattern":[{"key":"breton","ko":"브레통 줄무늬","en":"a navy-and-cream Breton stripe","hue":"blue"},{"key":"toile","ko":"투알 무늬","en":"a blue-on-white toile print","hue":"blue"},{"key":"wine_paisley","ko":"와인 페이즐리","en":"a wine-red paisley print","hue":"red"},{"key":"camel_argyle","ko":"카멜 아가일","en":"a camel-and-cream argyle","hue":"brown"},{"key":"gold_stars","ko":"금빛 별무늬","en":"tiny gold stars on midnight blue","hue":"blue"}],"neutral":[{"key":"vanilla","ko":"바닐라","en":"pale vanilla cream","hue":"white"},{"key":"dove_greige","ko":"비둘기빛 그레이지","en":"soft dove greige","hue":"grey"}],"metallic":[{"key":"emerald_foil","ko":"에메랄드 포일","en":"emerald-green foil metallic","hue":"green"},{"key":"sapphire_foil","ko":"사파이어 포일","en":"sapphire-blue foil metallic","hue":"blue"}],"neon":[{"key":"neon_coral","ko":"네온 코랄","en":"neon coral","hue":"orange"},{"key":"neon_mint","ko":"네온 민트","en":"neon mint green","hue":"green"}],"dusty":[{"key":"dusty_mauve","ko":"더스티 모브","en":"dusty muted mauve","hue":"purple"},{"key":"dusty_teal","ko":"더스티 틸","en":"muted dusty teal","hue":"teal"}],"deep":[{"key":"deep_forest","ko":"딥 포레스트","en":"deep forest green","hue":"green"},{"key":"black_cherry","ko":"블랙 체리","en":"deep black-cherry red","hue":"red"}],"twotone":[{"key":"sky_choc","ko":"하늘 · 초콜릿","en":"sky blue and chocolate brown","hue":"blue","hues":["blue","brown"]},{"key":"pink_scarlet","ko":"핑크 · 레드","en":"soft pink and bright red","hue":"pink","hues":["pink","red"]},{"key":"lilac_olive","ko":"라일락 · 올리브","en":"soft lilac and olive green","hue":"purple","hues":["purple","green"]},{"key":"mint_wine","ko":"민트 · 와인","en":"pale mint and wine red","hue":"teal","hues":["teal","red"]}],"tonal":[{"key":"tonal_red","ko":"레드 톤온톤","en":"layered reds — rose red, crimson and deep wine","hue":"red","hues":["red"]},{"key":"tonal_ivory","ko":"아이보리 톤온톤","en":"layered off-whites — ivory, oat and pale sand","hue":"white","hues":["white"]},{"key":"tonal_teal","ko":"틸 톤온톤","en":"layered teals — seafoam, turquoise and deep teal","hue":"teal","hues":["teal"]}],"pop":[{"key":"choc_sky","ko":"초콜릿 + 하늘 포인트","en":"mostly chocolate brown with one clear sky-blue piece or trim","hue":"brown","hues":["brown","blue"]},{"key":"black_scarlet","ko":"블랙 + 레드 포인트","en":"mostly black with one bright red piece or trim","hue":"black","hues":["black","red"]},{"key":"white_lilac","ko":"화이트 + 라일락 포인트","en":"mostly crisp white with one soft lilac piece or trim","hue":"white","hues":["white","purple"]}],"block":[{"key":"block_sky","ko":"하늘 · 토마토 · 아이보리","en":"sky blue, tomato red and ivory","hue":"blue","hues":["blue","red","white"]},{"key":"block_plum","ko":"플럼 · 핑크 · 머스터드","en":"plum, hot pink and mustard","hue":"purple","hues":["purple","pink","yellow"]},{"key":"block_forest","ko":"포레스트 · 하늘 · 베이지","en":"forest green, pale blue and beige","hue":"green","hues":["green","blue","brown"]}]};
  var G = [{"key":"sorbet","ko":"소르베 · 과즙","en":"a fresh sorbet palette such as lemon sorbet, melon, grapefruit or mango","words":["sorbet","melon","grapefruit","mango","blueberry","lychee"],"shades":[{"key":"lemon_sorbet","ko":"레몬 소르베","en":"pale lemon-sorbet yellow","hue":"yellow"},{"key":"melon","ko":"멜론","en":"juicy melon green","hue":"green"},{"key":"grapefruit","ko":"자몽","en":"fresh grapefruit pink","hue":"pink"},{"key":"mango","ko":"망고","en":"ripe mango orange","hue":"orange"},{"key":"blueberry_milk","ko":"블루베리 우유","en":"milky blueberry purple","hue":"purple"},{"key":"lychee","ko":"리치","en":"soft lychee white","hue":"white"}]},{"key":"cozy","ko":"포근한 겨울톤","en":"a cosy winter palette such as snow white, cranberry, gingerbread or fir green","words":["snow-white","cranberry","gingerbread","glacier","fir-green","mulled-plum"],"shades":[{"key":"snow_white","ko":"눈 화이트","en":"soft snow-white","hue":"white"},{"key":"cranberry","ko":"크랜베리","en":"rich cranberry red","hue":"red"},{"key":"gingerbread","ko":"진저브레드","en":"warm gingerbread brown","hue":"brown"},{"key":"glacier","ko":"빙하 블루","en":"pale glacier blue","hue":"blue"},{"key":"fir_green","ko":"전나무 그린","en":"frosted fir-green","hue":"green"},{"key":"mulled_plum","ko":"뱅쇼 플럼","en":"warm mulled-plum purple","hue":"purple"}]},{"key":"aurora","ko":"오로라 · 홀로그램","en":"an iridescent finish such as opal, holographic silver, soap-bubble pink or oil-slick black","words":["opal","holographic","soap-bubble","oil-slick","pearlescent","aurora"],"shades":[{"key":"opal","ko":"오팔","en":"milky opal with a faint rainbow sheen","hue":"white"},{"key":"holo_silver","ko":"홀로그램 실버","en":"holographic silver with a rainbow sheen","hue":"grey"},{"key":"soap_pink","ko":"비눗방울 핑크","en":"iridescent soap-bubble pink","hue":"pink"},{"key":"oil_slick","ko":"오일슬릭 블랙","en":"oil-slick black with a violet-green sheen","hue":"black"},{"key":"pearl_lilac","ko":"진주 라일락","en":"pearlescent lilac","hue":"purple"},{"key":"aurora_teal","ko":"오로라 틸","en":"aurora teal with a violet glow","hue":"teal"}]}];
  if (!L) return;
  var by = function (k) { return L.filter(function (g) { return g.key === k; })[0]; };
  var fits = function (g, s) { return g.multi || !g.words || (!/,| and | or /.test(s.en) && g.words.some(function (w) { return new RegExp('\\b' + w + '\\b').test(s.en); })); };
  var W = {"metallic":["foil"],"neon":["neon coral","neon mint"],"dusty":["mauve","dusty teal"],"deep":["deep forest","black-cherry"]}; if (HUE) Object.keys(W).forEach(function (k) { var g = by(k); if (g && g.words) W[k].forEach(function (w) { if (g.words.indexOf(w) < 0) g.words.push(w); }); });
  var used = {}; L.forEach(function (g) { (g.shades || []).forEach(function (s) { used[s.key] = 1; }); });
  var put = function (g, s) { if (g && g.shades && !used[s.key] && fits(g, s)) { used[s.key] = 1; g.shades.push(s); } };
  Object.keys(A).forEach(function (k) { A[k].forEach(function (s) { put(by(k) || (HUE && k !== 'pattern' ? by(HUE[s.hue]) : null), s); }); });
  var at = L.length; L.some(function (g, i) { if (g.line) { at = i; return true; } });
  G.forEach(function (g) { if (by(g.key)) return; var r = { key: g.key, ko: g.ko, en: g.en }; if (HUE) { r.words = g.words; r.card = ''; } r.shades = g.shades; L.splice(at++, 0, r); });
})((typeof window !== 'undefined' ? window : globalThis).AtelierSpec);
/* ── casual-colors end ── */
