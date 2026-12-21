#!/usr/bin/env python3
"""기질 쌍(temperament pair) 배정 — 카드마다 base 하나 + second 하나 → data/temper-cast.json.

2026-12-03 새 기질 체계(사용자 승인 — 엔진은 pkm-atelier 에서 짓고 나중에 옮겨 온다). 카드 열쇠는 계획기
(tools/casual-plan.cjs · lib/prompt-element.js 의 cards) 그대로 — 근본 118(mg · k · fe) + 가문주 · 주민(fe-steel · fe-steel-sword).

차례:
  1. 초안 — 원소 성질 규칙(분류 · 상태 · 합성) + 설계표 persona / traits.en · 인상 · 표정 낱말 거르기
  2. 검토 — 198 카드를 하나씩 읽고 고친 쌍(REVIEW, 출처 한 토막 src 와 함께). 몸짓 · 소품으로 보이는 기질 먼저
  3. 퍼짐 — base 한 가지 15 % 이하, 쌍 하나 4 % 이하

  python3 tools/temper-cast.py          # 쓰고 분포 · 초안과 다른 수를 찍는다
  python3 tools/temper-cast.py --dry    # 쓰지 않고 분포만
검사는 node tests/temper-cast.cjs(어휘 · base ≠ second · 카드 다 · 차례).
"""
import json, os, sys, collections

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'data', 'temper-cast.json')

BASE = {'shy': '수줍음', 'bold': '대담', 'calm': '침착', 'cheerful': '명랑', 'haughty': '도도', 'gentle': '다정',
        'mischievous': '장난', 'curious': '호기심', 'drowsy': '나른', 'fiery': '다혈질', 'aloof': '시크', 'earnest': '성실'}
SECOND = {'glutton': '먹보', 'elegant': '우아', 'defiant': '맞받아침', 'sulky': '삐침', 'nimble': '날렵', 'wary': '경계',
          'bravado': '허세', 'frugal': '절제', 'charming': '애교', 'tenacious': '집념', 'clumsy': '덜렁', 'tidy': '깔끔',
          'collector': '수집욕', 'timid': '겁', 'caring': '보살핌'}

# ── 1. 초안 ─────────────────────────────────────────────
NATURE = {   # 분류 → (base, second)
    'noble_gas': ('aloof', 'calm'), 'alkali': ('fiery', 'mischievous'), 'alkaline_earth': ('calm', 'tenacious'),
    'halogen': ('fiery', 'collector'), 'transition': ('earnest', 'tenacious'), 'post_transition': ('gentle', 'caring'),
    'metalloid': ('curious', 'tidy'), 'nonmetal': ('cheerful', 'curious'), 'lanthanide': ('calm', 'elegant'),
    'actinide': ('bold', 'frugal'), 'unknown': ('curious', 'bold'),
}
KW_BASE = [   # persona 낱말 → base (앞에 있을수록 먼저)
    ('수줍', 'shy'), ('나른', 'drowsy'), ('졸린', 'drowsy'), ('게으른', 'drowsy'), ('장난', 'mischievous'), ('짓궂', 'mischievous'),
    ('호기심', 'curious'), ('궁금', 'curious'), ('성급', 'fiery'), ('성질 급', 'fiery'), ('사나', 'fiery'), ('뜨거운', 'fiery'),
    ('여왕', 'haughty'), ('귀부인', 'haughty'), ('자부심', 'haughty'), ('대담', 'bold'), ('당당', 'bold'), ('호탕', 'bold'),
    ('다정', 'gentle'), ('상냥', 'gentle'), ('너그러', 'gentle'), ('잘 웃', 'cheerful'), ('밝고', 'cheerful'), ('환한', 'cheerful'),
    ('부지런', 'earnest'), ('묵묵', 'earnest'), ('모범생', 'earnest'), ('말수 적', 'aloof'), ('차갑', 'aloof'), ('고고', 'aloof'),
    ('차분', 'calm'), ('침착', 'calm'), ('조용', 'calm'),
]
KW_SECOND = [
    ('먹어', 'glutton'), ('탐욕', 'collector'), ('우아', 'elegant'), ('받아치', 'defiant'), ('날렵', 'nimble'), ('파수', 'wary'),
    ('과시', 'bravado'), ('꺾이지', 'tenacious'), ('버티', 'tenacious'), ('끈질', 'tenacious'), ('모은다', 'collector'),
    ('정확', 'tidy'), ('단정', 'tidy'), ('매혹', 'charming'), ('위장', 'charming'), ('겁', 'timid'), ('지키', 'caring'),
]
IMP_BASE = {'shy': 'shy', 'languid': 'drowsy', 'dreamy': 'drowsy', 'cheerful': 'cheerful', 'haughty': 'haughty', 'regal': 'haughty',
            'icy': 'aloof', 'cool': 'aloof', 'fierce': 'fiery', 'sassy': 'fiery', 'mischievous': 'mischievous', 'boyish': 'cheerful',
            'soft': 'gentle', 'mature': 'calm', 'stoic': 'earnest', 'rugged': 'earnest', 'innocent': 'curious', 'confident': 'bold'}


def draft(card, tier, nation_el, persona, impression):
    base, second = NATURE.get(nation_el['category'], ('calm', 'earnest'))
    if nation_el.get('synthetic') and tier == 'root':
        second = 'curious' if base != 'curious' else 'bold'
    hit = next((b for w, b in KW_BASE if w in persona), None) or IMP_BASE.get(impression)
    if hit: base = hit
    s = next((x for w, x in KW_SECOND if w in persona), None)
    if s: second = s
    if second == base: second = 'tenacious' if base != 'tenacious' else 'caring'
    return base, second


# ── 2. 검토 — 198 카드 하나씩 (base, second, 출처) ──────────────
REVIEW = {
    # 근본 118
    'h': ('cheerful', 'curious', '늘 위로 오르는 나라 — 인상 innocent · 호기심'),
    'he': ('aloof', 'nimble', '무엇과도 섞이지 않는 귀족인데, 늘 땅에서 조금 떠 있다'),
    'li': ('fiery', 'caring', '성질 급한 알칼리 전사들의 맏이 … 들뜬 마음을 가라앉히는 약'),
    'be': ('haughty', 'charming', '달콤한 얼굴 아래 독을 숨긴, 가볍고 꼿꼿한 보석의 귀부인'),
    'b': ('earnest', 'defiant', '투박하고 고집 세고 믿음직하다'),
    'c': ('calm', 'charming', '모든 나라와 손잡는 외교 대국'),
    'n': ('calm', 'drowsy', '좀처럼 반응하지 않는 차분한 나라 — 인상 languid'),
    'o': ('cheerful', 'caring', '모든 것을 태우고, 모든 것을 살린다'),
    'f': ('fiery', 'collector', '가장 손이 빠르고 탐욕스러운 … 한번 쥔 것은 절대 놓지 않아서'),
    'ne': ('aloof', 'bravado', '손댈 수 없는 고고함과 눈부신 과시가 한 몸에'),
    'na': ('fiery', 'defiant', '성질 급한 전사 민족. 물만 만나면 불꽃을 내며 터지지만'),
    'mg': ('shy', 'cheerful', '평소엔 수줍고 조용하다가 한순간 섬광이 되는'),
    'al': ('cheerful', 'frugal', '가볍고 밝고, 출신을 잊지 않는 소탈한 하늘의 일꾼'),
    'si': ('calm', 'earnest', '가장 흔하고 참을성 있는 원소 … 칩이 되어 생각한다'),
    'p': ('mischievous', 'fiery', '어둠 속에서 홀로 빛나는 … 스스로 불붙는 위험한 원소'),
    's': ('bold', 'mischievous', '화산과 지옥불의 나라 … 냄새부터 위험하다'),
    'cl': ('aloof', 'tidy', '표백한 흰빛처럼 차갑고 단정하다'),
    'ar': ('drowsy', 'caring', '가장 나른하다 … 졸린 눈의 수호 귀족'),
    'k': ('fiery', 'bravado', '알칼리 전사들 가운데 가장 거칠어 … 웃으며 싸우고'),
    'ca': ('calm', 'tenacious', '뼈와 진주와 대리석의 나라 … 천천히, 단단하게'),
    'sc': ('earnest', 'aloof', '예언대로 나타나 말없이 증명하는, 곧은 북녘의 증인'),
    'ti': ('calm', 'tenacious', '말수 적고 꺾이지 않는 거인의 후예'),
    'v': ('bold', 'charming', '아름다움과 굳셈을 함께 가진, 네 얼굴의 사랑의 여신'),
    'cr': ('haughty', 'bravado', '화려하고 자신만만한 멋쟁이 — flamboyant, vain'),
    'mn': ('gentle', 'tenacious', '부드럽게 웃으며 모든 색을 입어 보지만 결코 꺾이지 않는 기사'),
    'fe': ('earnest', 'bold', '무겁고 땅에 붙어 있고 부지런하며 … 공업과 전쟁의 대국'),
    'co': ('mischievous', 'collector', '은을 훔쳐 가고 … 짓궂고 재주 많은 푸른 장인'),
    'ni': ('gentle', 'calm', '오래 버티고 늘 곁에 있는, 철의 차분한 동반자'),
    'cu': ('earnest', 'cheerful', '따뜻하고 부지런한 붉은 금속'),
    'zn': ('earnest', 'caring', '남을 지키느라 하얗게 닳아 가는 것을 기꺼워하는'),
    'ga': ('mischievous', 'gentle', '따뜻한 손에 기대 녹아내리는 다정한 장난꾸러기'),
    'ge': ('haughty', 'earnest', '한 치 어긋남 없이 들어선, 자부심 강한 모범생'),
    'as': ('calm', 'elegant', '가장 오래되고 가장 우아한 독 … 웃는 얼굴로 기다리는, 참을성 있는 여사제'),
    'se': ('shy', 'drowsy', '빛을 받아야 피어나는 수줍은 몽상가'),
    'br': ('haughty', 'collector', '가장 화려한 … 바다의 염료 상인 … 사치스럽고 위험하고'),
    'kr': ('aloof', 'shy', '좀처럼 모습을 드러내지 않는 … 말수 적은 은둔 귀족'),
    'rb': ('fiery', 'calm', '가장 뜨거운 성미를 가장 차갑게 다스려'),
    'sr': ('cheerful', 'caring', '마지막 불꽃처럼 밝고, 꺼진 뒤에도 오래 곁을 비추는 다정한 아가씨'),
    'y': ('gentle', 'caring', '동생과 짝을 빛나게 하고 정작 저는 은빛으로 조용한, 다정한 맏언니'),
    'zr': ('cheerful', 'bravado', '진짜 같은 반짝임을 함께 지닌, 화려한 이야기꾼'),
    'nb': ('calm', 'tenacious', '눈물이 마르지 않는 … 슬픔을 무지개로 바꾸는 바위의 딸'),
    'mo': ('earnest', 'tenacious', '늘 남의 이름으로 불리면서도 묵묵히 무게를 받치는'),
    'tc': ('curious', 'nimble', '눈을 반짝이는 막내 장인'),
    'ru': ('cheerful', 'tenacious', '가장 작은 끝에서 가장 오래 버티는, 야무진 막내'),
    'rh': ('haughty', 'elegant', '가장 비싼 거울빛 아래 장밋빛 소금을 숨긴, 당당한 여왕'),
    'pd': ('curious', 'elegant', '무엇이든 조용히 받아들이고 걸러 내는, 부엉이 눈의 지혜'),
    'ag': ('aloof', 'elegant', '달의 금속 … 차갑고 순수하다'),
    'cd': ('cheerful', 'mischievous', '해맑게 웃는 노랑 뒤에 독을 숨긴 아가씨'),
    'in': ('shy', 'gentle', '여리고 잘 울지만 … 다정한 쪽빛 아가씨'),
    'sn': ('gentle', 'timid', '휘면 작게 우는 소리를 내고, 추위에 오래 두면 회색 가루로 부서지는'),
    'sb': ('mischievous', 'glutton', '검은 눈매로 웃으며 남의 잡것을 먹어 치우는 회색 늑대'),
    'te': ('bold', 'caring', '털털하고 든든한 대지의 언니'),
    'i': ('gentle', 'caring', '움켜쥐기보다 건네주는 쪽 … 바다의 약사'),
    'xe': ('calm', 'bold', '차분하고 대담한 방랑자'),
    'cs': ('fiery', 'tidy', '가장 성급한 알칼리 전사가 세상에서 가장 정확한 박자를 센다'),
    'ba': ('gentle', 'elegant', '감춰진 속을 조용히 드러내 주는 너그러운 돌의 귀부인'),
    'la': ('gentle', 'shy', '늘 맨 앞에 서는 이름이면서 정작 자신은 뒤에 숨어'),
    'ce': ('cheerful', 'fiery', '손끝에 불티를 달고 다니는, 털털하고 성미 급한 수확제의 불꽃'),
    'pr': ('cheerful', 'nimble', '짝을 떠나 제 초록을 찾은, 손이 야무지고 잘 웃는 동생'),
    'nd': ('drowsy', 'charming', '모든 것을 끌어당기는 나른한 매혹'),
    'pm': ('mischievous', 'bold', '대담하고 장난스러운 불 도둑'),
    'sm': ('earnest', 'frugal', '제 공은 드러내지 않고 맡은 자리를 끝까지 버티는'),
    'eu': ('haughty', 'wary', '냉정하게 진짜를 가려내는 여왕'),
    'gd': ('shy', 'caring', '추울 때만 끌어안는, 수줍고 다정한 겨울의 의사'),
    'tb': ('curious', 'calm', '귀를 기울이고, 떨림으로 말하는 초록의 악사'),
    'dy': ('aloof', 'tenacious', '좀처럼 잡히지 않는, 그러나 한번 곁에 서면 열기 속에서도 놓지 않는'),
    'ho': ('calm', 'haughty', '침착하고 위엄 있는 섬 도시의 여주인'),
    'er': ('gentle', 'earnest', '받은 말을 흐리지 않고 더 또렷하게 멀리 전하는, 상냥하고 말씨 고운'),
    'tm': ('aloof', 'wary', '가장 먼 곳에 홀로 서서 아무도 오지 않는 끝을 지키는'),
    'yb': ('earnest', 'tidy', '말수 적고 정확한, 빛으로 숨 쉬는 시간지기'),
    'lu': ('bold', 'elegant', '이름 다툼에서 끝내 제 도시의 이름을 지켜 낸, 작고 단단하고 세련된'),
    'hf': ('shy', 'calm', '언니와 똑같은 얼굴로 정반대의 일을 하는, 조용하고 무거운 그림자'),
    'ta': ('aloof', 'charming', '감질나게 하는(tantalize) 차가운 매혹'),
    'w': ('aloof', 'fiery', '금만큼 무겁고 말이 없는, 꺼지지 않는 외로운 늑대'),
    're': ('bold', 'tenacious', '가장 뜨거운 자리를 끝까지 지키는, 굳센 마지막 수호자'),
    'os': ('aloof', 'sulky', '냄새 고약하고 무뚝뚝하지만'),
    'ir': ('haughty', 'calm', '무엇에도 흔들리지 않는 무지갯빛 판관'),
    'pt': ('aloof', 'haughty', '차갑고 고결한 심판관 — aloof, exacting'),
    'au': ('cheerful', 'haughty', '따뜻하고 자랑스러운 나라'),
    'hg': ('mischievous', 'nimble', '어떤 손에도 붙잡히지 않는다 … 빠르고 변덕스럽고'),
    'tl': ('mischievous', 'charming', '새싹처럼 해맑게 웃으며 어디든 스며드는 위장의 명수'),
    'pb': ('calm', 'caring', '모든 붕괴가 끝나 쉬는 … 방사선 앞을 막아 서는 방패'),
    'bi': ('drowsy', 'gentle', '거의 영원한 계단을 쌓는 다정한 몽상가'),
    'po': ('fiery', 'earnest', '짧은 생을 조국의 이름에 건 … 어린 망명 기사'),
    'at': ('shy', 'fiery', '아무도 한 줌 붙잡아 본 적 없는, 들끓다 사라지는 불안정한 공주'),
    'rn': ('shy', 'aloof', '아무도 모르게 곁에 머물다 가는, 수줍고 쓸쓸한 유령 아가씨'),
    'fr': ('fiery', 'nimble', '가장 늦게 와서 가장 먼저 떠나는, 22분짜리 성급한 불꽃'),
    'ra': ('gentle', 'charming', '모두에게 사랑받다 두려움이 된, 상냥하고 쓸쓸한 무대의 여왕'),
    'ac': ('bold', 'haughty', '한 줄기 빛살로 무리 전체에 이름을 준, 당당한 맏이'),
    'th': ('bold', 'cheerful', '천둥처럼 크게 웃고 산처럼 오래 버티는 털털한 여전사'),
    'pa': ('calm', 'caring', '우라늄의 품에서 딸 악티늄을 … 참을성 있고 너그러운 어미'),
    'u': ('bold', 'frugal', '장엄하지만 가둬야 하는 원소'),
    'np': ('aloof', 'bold', '해안이 끝난 곳에서 다시 시작되는, 조용하고 서늘한 먼바다의 전사'),
    'pu': ('aloof', 'caring', '따뜻한 손을 가진 과묵한 등불지기'),
    'am': ('gentle', 'wary', '작고 상냥한 밤의 파수꾼'),
    'cm': ('calm', 'elegant', '먼 돌에 말을 거는, 침착하고 우아한 학자'),
    'bk': ('bold', 'earnest', '똑 부러지고 당찬 수석 학생'),
    'cf': ('bold', 'fiery', '황금 섬의 여전사 여왕처럼 당당하고 뜨거운 나라'),
    'es': ('curious', 'clumsy', '제 결정을 깨뜨리며 늘 새로 생각하는, 작고 호기심 많은 천재 소녀'),
    'fm': ('earnest', 'wary', '마지막 문 앞에서 묵묵히 불씨를 지키는, 듬직하고 말수 적은 문지기'),
    'md': ('haughty', 'tidy', '빈칸까지 기록해 두고 … 엄격하고 위엄 있는 기록 서고의 주인'),
    'no': ('bold', 'bravado', '폭약의 불꽃과 월계관의 금빛 … 화려하고 위험한 시상식의 여주인'),
    'lr': ('cheerful', 'nimble', '빙빙 돌수록 신이 나는 막내 기술자'),
    'rf': ('bold', 'defiant', '무엇이 날아와도 받아치는, 대담하고 호탕한 장군'),
    'db': ('calm', 'defiant', '오래 다툰 이름을 끝내 지켜 낸, 말수 적고 단단한 강의 딸'),
    'sg': ('curious', 'earnest', '지도 가장자리 너머가 늘 궁금한, 작고 부지런한 탐험가'),
    'bh': ('calm', 'gentle', '층을 건너뛸 때마다 한 가지 빛을 내는, 생각이 깊고 너그러운 기사'),
    'hs': ('drowsy', 'elegant', '깊은 숲 속 잠든 성처럼 고요하고 기품 있는 공녀'),
    'mt': ('calm', 'defiant', '조용하지만 꺾이지 않는 … 폭탄을 만드는 일을 끝내 거절했다'),
    'ds': ('bold', 'nimble', '곧은 길을 달려 무거운 것을 빚는, 멋을 아는 자신만만한 장인'),
    'rg': ('aloof', 'gentle', '겉의 광채를 지나 속의 뼈대를 비추는, 말수 적고 너그러운 투시자'),
    'cn': ('drowsy', 'curious', '가운데는 따로 있다고 조용히 일러 주는 사색가 — 인상 dreamy'),
    'nh': ('cheerful', 'tenacious', '기다림 끝에 가장 먼저 아침을 여는, 참을성 있고 환한'),
    'fl': ('curious', 'bold', '이론 속 섬을 찾아 노를 젓는, 씩씩하고 호기심 많은 탐험가'),
    'mc': ('aloof', 'fiery', '차갑고 위엄 있지만 그 안에 불을 품은 성주'),
    'lv': ('mischievous', 'cheerful', '생기 넘치고 장난기 많은 골짜기의 아가씨'),
    'ts': ('mischievous', 'tenacious', '산골의 피들 소리처럼 거칠고 들뜬, 작지만 끈질긴 막내'),
    'og': ('aloof', 'drowsy', '깜빡이며 사라지는 유령 왕국'),
    # 수소 가문 · 주민
    'h-water': ('drowsy', 'gentle', '하늘에서 내려오는 물. 수증기·구름·비·안개 — 인상 dreamy'),
    'h-water-bottle': ('calm', 'tidy', 'pure drinking water — condensation droplets'),
    'h-water-well': ('gentle', 'caring', 'a stone well … a rope and a bucket'),
    'h-water-rain': ('aloof', 'sulky', 'carried as an umbrella and a rain cloak — 표정 unimpressed'),
    'h-water-steam': ('fiery', 'mischievous', 'a steam boiler with a whistle — 표정 mischievous'),
    'h-balloon': ('cheerful', 'charming', '가볍다는 것을 눈에 보이게 하는 사람들 — 인상 coquettish'),
    'h-balloon-balloon': ('cheerful', 'clumsy', 'a bunch of pale hydrogen balloons on strings — 표정 surprised'),
    'h-balloon-airship': ('drowsy', 'calm', 'a rigid airship — 인상 dreamy · calm'),
    'h-fuel': ('fiery', 'earnest', '로켓을 밀어 올리고, 연료전지로 물만 남기는 깨끗한 불'),
    'h-fuel-fuelcell': ('earnest', 'frugal', 'a drip of pure water — 표정 focused'),
    'h-fuel-rocket': ('bold', 'bravado', 'a white tapered body … a pale blue exhaust flame — confident'),
    'h-star': ('haughty', 'bold', '가장 오래되고 가장 먼 미래의 사람들 — 인상 haughty'),
    'h-star-sun': ('cheerful', 'bold', 'a disc of white-gold fire with a corona — glamorous'),
    'h-star-fusion': ('aloof', 'frugal', 'a ring of magnets holding a white-blue plasma'),
    'h-oil': ('gentle', 'shy', '기름 속에 갇힌 가벼움 … 맑게 타오르는 양초'),
    'h-oil-candle': ('shy', 'calm', 'a bright still flame — 인상 melancholic'),
    'h-oil-gaslamp': ('calm', 'earnest', 'a Victorian street gas lamp — cool · calm'),
    # 탄소
    'c-diamond': ('haughty', 'aloof', '가장 단단하고 가장 맑은 가문 — cold transparency'),
    'c-diamond-ring': ('gentle', 'elegant', 'a solitaire diamond ring — elegant · gentle'),
    'c-diamond-drill': ('earnest', 'tenacious', 'an industrial diamond-tipped drill bit — focused'),
    'c-graphite': ('drowsy', 'clumsy', 'soft smudged shading — 인상 languid · bored'),
    'c-graphite-pencil': ('curious', 'shy', 'a wooden pencil, sharpened — cute · pensive'),
    'c-steel': ('aloof', 'tenacious', '쇠를 단단하게 만드는 한 줌의 숯 — the hardening side'),
    'c-steel-charcoal': ('drowsy', 'fiery', 'glossy black sticks cracked with ember-red glow — sleepy'),
    'c-steel-castpot': ('cheerful', 'glutton', 'a heavy black cast-iron cauldron pot — amused'),
    'c-steel-damascus': ('aloof', 'nimble', 'a Damascus-steel dagger — icy · focused'),
    'c-fire': ('gentle', 'caring', '장작과 석탄, 숯불이 제 몸을 내주어 빛과 열이 된다'),
    'c-fire-campfire': ('cheerful', 'caring', 'a campfire … a ring of stones — boyish · confident'),
    'c-fire-coal': ('calm', 'fiery', 'a lump of black coal glowing at its cracks — mature'),
    'c-oil': ('haughty', 'glutton', '땅속 깊은 검은 금 — decadent · smug'),
    'c-oil-oillamp': ('gentle', 'frugal', 'a wick knob and a warm steady flame'),
    'c-oil-drum': ('mischievous', 'clumsy', 'a dented rim … glossy black oil spilled over its lip'),
    'c-wood': ('earnest', 'nimble', 'carved joints and curls of sawdust — the shaped, made side'),
    'c-wood-scroll': ('calm', 'elegant', 'a long paper scroll on carved wooden rollers — elegant · pensive'),
    'c-wood-barrel': ('cheerful', 'glutton', 'a coopered oak barrel … a wooden tap'),
    # 산소
    'o-water': ('gentle', 'caring', '땅에 고여 생명을 품는 물'),
    'o-water-sea': ('bold', 'elegant', "a sailor's cloak of waves — glamorous · confident"),
    'o-water-spring': ('curious', 'cheerful', 'a mountain spring welling up — innocent · curious'),
    'o-water-glacier': ('aloof', 'calm', 'a deep blue-white river of ancient ice — icy · calm'),
    'o-water-pond': ('drowsy', 'elegant', 'a still lotus pond — elegant · gentle'),
    'o-breath': ('calm', 'frugal', 'the calm of a slow breath'),
    'o-breath-tank': ('bold', 'earnest', 'an oxygen cylinder — boyish · determined'),
    'o-breath-helmet': ('curious', 'clumsy', 'a copper diving helmet — cheerful · curious'),
    'o-rust': ('mischievous', 'glutton', '쇠를 먹어 들어가는 쪽 — the hungry side of oxygen'),
    'o-rust-ochre': ('mischievous', 'bold', 'a daubed red handprint — sassy · amused'),
    'o-rust-mars': ('aloof', 'defiant', 'the planet Mars … swirling dust storms — unimpressed'),
    'o-rust-anchor': ('calm', 'tenacious', 'a heavy rusted ship\'s anchor — stoic'),
    'o-blood': ('bold', 'caring', '숨을 싣고 온몸을 도는 붉은 강 — confident'),
    'o-blood-heart': ('gentle', 'charming', 'a ruby-and-gold reliquary locket — seductive'),
    'o-blood-cell': ('cheerful', 'earnest', 'a red blood cell drifting in a stream of many — cute · curious'),
    'o-fire': ('fiery', 'bold', '바람을 불어넣어 불을 살리고 키운다 — fierce'),
    'o-fire-bellows': ('earnest', 'fiery', "a blacksmith's bellows blowing a spray of sparks — determined"),
    'o-fire-torch': ('bold', 'haughty', 'a tall bright flame — regal · proud'),
    'o-fire-match': ('fiery', 'timid', 'one match just struck and flaring — surprised'),
    'o-wood': ('cheerful', 'gentle', '숨 쉬는 숲 — cheerful · playful'),
    'o-wood-leaf': ('shy', 'gentle', 'glowing translucent where the sun shines through — shy'),
    'o-wood-oldtree': ('calm', 'caring', 'a hollow trunk … a wide crown — stoic · calm'),
    # 나트륨 · 금
    'na-salt': ('cheerful', 'caring', '염전과 밥상의 가문 — the nourishing side of salt'),
    'na-salt-jar': ('gentle', 'frugal', 'a glazed earthenware salt jar with a wooden lid'),
    'na-salt-saltpan': ('earnest', 'cheerful', 'a wooden rake, a windmill pump — boyish · playful'),
    'au-coin': ('haughty', 'collector', '값을 매기는 가문 … stacked bars — decadent · smug'),
    'au-coin-goldcoin': ('calm', 'frugal', 'a stamped gold coin with a milled edge — mature'),
    'au-coin-bar': ('calm', 'wary', 'a cast gold bar with a stamped face — stoic · serious'),
    'au-jewel': ('haughty', 'charming', '몸에 두르는 금의 가문 — seductive'),
    'au-jewel-crown': ('haughty', 'aloof', 'a tall gold crown — haughty · cold smile'),
    'au-jewel-ring': ('shy', 'charming', 'a plain gold band ring — shy · flustered'),
    # 철
    'fe-steel': ('bold', 'tenacious', '곧고 빛나고 믿음직하다 — 철나라의 기둥'),
    'fe-steel-sword': ('aloof', 'defiant', 'a forged steel longsword — icy · serious'),
    'fe-steel-nail': ('earnest', 'frugal', 'a flat round head on a tall slim pointed shaft'),
    'fe-steel-bridge': ('calm', 'caring', 'a riveted iron truss bridge — mature · calm'),
    'fe-steel-rail': ('earnest', 'calm', 'a long rail worn shiny on top — elegant · pensive'),
    'fe-rust': ('drowsy', 'collector', '버려진 것, 오래된 것, 땅에 묻혔다 파낸 것의 가문'),
    'fe-rust-armor': ('earnest', 'defiant', 'an old rusted iron armor — rugged · determined'),
    'fe-rust-key': ('shy', 'collector', 'an old rusted iron key — wistful · nostalgic'),
    'fe-rust-wreck': ('drowsy', 'aloof', 'a rusting iron ship hull run aground — melancholic'),
    'fe-magnet': ('cheerful', 'collector', '길을 찾아 주고, 떨어진 것을 모은다'),
    'fe-magnet-compass': ('curious', 'earnest', 'a trembling magnetized needle — cheerful · curious'),
    'fe-magnet-horseshoe': ('mischievous', 'charming', 'a U-shaped horseshoe magnet — coquettish · wink'),
    'fe-blood': ('fiery', 'charming', 'a warmth that iron elsewhere lacks — seductive'),
    'fe-blood-bloodbag': ('shy', 'caring', 'a transfusion blood bag — soft · gentle'),
    # 가문주 스물다섯 · 주민 쉰하나 더(2026-12-21) — 규소 · 칼슘 · 구리 · 은 · 염소 · 질소 · 황 · 알루미늄 · 주석 · 수은
    'si-glass': ('calm', 'timid', '모래가 불을 지나 투명해진 가문 — 금이 가면 숨기지 못한다'),
    'si-glass-slipper': ('shy', 'nimble', 'a pair of clear glass slippers — 자정에 달아난 신'),
    'si-glass-hourglass': ('calm', 'wary', 'golden sand falling through a narrow neck — 흐르는 시간을 지켜본다'),
    'si-quartz': ('aloof', 'elegant', '땅속에서 천천히 자란 여섯 모 기둥 — 앞날이 비친다고 했다'),
    'si-quartz-crystalball': ('drowsy', 'charming', 'a mist turning slowly inside — 먼 곳을 보는 눈'),
    'si-quartz-clock': ('earnest', 'tidy', 'a thin tuning-fork-shaped quartz crystal — 한 치 어김없는 박자'),
    'si-chip': ('curious', 'collector', '손톱만 한 판 위에 도시 하나를 그려 넣는다'),
    'si-chip-board': ('mischievous', 'tidy', 'gold traces turning at neat right angles — 길을 골라 다니는 장난꾼'),
    'si-chip-solar': ('cheerful', 'tenacious', 'an aluminium frame tilted to the sun — 하루 종일 해를 따라간다'),
    'ca-pearl': ('gentle', 'tenacious', '모래 한 알을 겹겹이 감싸 달로 만든 가문'),
    'ca-pearl-necklace': ('calm', 'elegant', 'a triple-strand pearl necklace — 흐트러짐 없는 세 줄'),
    'ca-pearl-conch': ('curious', 'timid', 'a glossy pink lip curling open — 귀를 대면 바다 소리'),
    'ca-bone': ('calm', 'caring', '살아 있을 땐 조용히 떠받치고 떠난 뒤에도 가장 오래 남는다'),
    'ca-bone-fossil': ('drowsy', 'tenacious', 'a curled skeleton pressed flat — 오래 잠들어 있었다'),
    'ca-bone-whistle': ('shy', 'charming', 'a hollow ivory tube with five finger holes — 가장 오래된 노래'),
    'ca-marble': ('haughty', 'elegant', '기둥이 되어 신전을 받치고 끌 끝에서 사람이 되어 나온다'),
    'ca-marble-column': ('earnest', 'caring', 'a fluted marble column — 묵묵히 지붕을 받친다'),
    'ca-marble-chesspiece': ('mischievous', 'elegant', 'a marble chess queen — 어디로든 움직이는 말'),
    'ca-marble-chalk': ('cheerful', 'clumsy', 'a powdery cylinder, dust on the fingers — 어디든 묻히고 다닌다'),
    'cu-bronze': ('calm', 'bold', '종이 되어 도시를 깨우고 동상이 되어 광장에 남는다'),
    'cu-bronze-bell': ('bold', 'caring', 'a flared lip, a heavy clapper — 한 번 울리면 온 도시가 듣는다'),
    'cu-bronze-statue': ('aloof', 'tenacious', 'one hand worn bright by touch — 광장에서 꼼짝하지 않는다'),
    'cu-brass': ('cheerful', 'bravado', '나팔을 불고 톱니를 돌리며 닦아 줄수록 신이 난다'),
    'cu-brass-trumpet': ('bold', 'charming', 'a wide flared bell — 숨길 줄 모르는 큰 소리'),
    'cu-brass-gear': ('curious', 'nimble', 'toothed wheels of three sizes — 가만히 있지 못한다'),
    'cu-wire': ('curious', 'nimble', '누구의 말이든 싣고 가지만 엿들은 말은 옮기지 않는다'),
    'cu-wire-telegraph': ('aloof', 'wary', 'a paper tape of dots and dashes — 말수 대신 신호로'),
    'cu-wire-coil': ('fiery', 'charming', 'violet sparks — 가까이 가면 머리카락이 선다'),
    'ag-mirror': ('aloof', 'elegant', '거짓말은 못 하지만 보여 줄 각도는 고를 줄 안다'),
    'ag-mirror-handmirror': ('haughty', 'charming', 'a rose-engraved back — 제 얼굴을 제일 좋아한다'),
    'ag-mirror-telescope': ('drowsy', 'curious', 'a great curved silvered mirror — 먼 빛만 바라본다'),
    'ag-silverware': ('gentle', 'wary', '독이 닿으면 먼저 검어지니 믿는 사람에게만 상을 차린다'),
    'ag-silverware-teapot': ('gentle', 'caring', 'a round fluted belly — 누구에게나 따뜻하게 따른다'),
    'ag-silverware-flute': ('shy', 'elegant', 'a long slim tube — 숨결만큼 작은 목소리'),
    'ag-photo': ('calm', 'collector', '한순간을 붙잡아 두고 어둠 속에서만 천천히 꺼내 보여 준다'),
    'ag-photo-camera': ('bold', 'curious', 'a brass lens — 똑바로 바라본다'),
    'ag-photo-film': ('drowsy', 'collector', 'a glossy dark ribbon — 지난 장면을 감아 둔다'),
    'cl-salt': ('drowsy', 'caring', '독한 기체였던 염소가 순해져 땅속에 잠든 옛 바다'),
    'cl-salt-saltlamp': ('gentle', 'drowsy', 'warm light from inside — 곁에 두면 졸음이 온다'),
    'cl-salt-saltlake': ('calm', 'curious', 'a skin of water mirroring the whole sky — 하늘을 통째로 담는다'),
    'cl-bleach': ('haughty', 'tidy', '깔끔한 척하지만 함부로 섞으면 화를 낸다'),
    'cl-bleach-laundry': ('cheerful', 'caring', 'sheets and shirts snapping in the wind — 바람만 불면 신이 난다'),
    'cl-bleach-pool': ('bold', 'tidy', 'white tiles, lane ropes — 넓고 시원하고 규칙이 있다'),
    'n-air': ('calm', 'caring', '숨의 다섯에 넷을 말없이 채우며 있는 줄 모르게 곁에 있다'),
    'n-air-kite': ('mischievous', 'nimble', 'a long ribbon tail, a taut string — 줄만 풀면 달아난다'),
    'n-air-windmill': ('earnest', 'caring', 'four latticed canvas sails — 바람을 받아 묵묵히 돈다'),
    'n-frost': ('aloof', 'defiant', '손대면 금세 얼지만 저는 끓고 있다고 우긴다'),
    'n-frost-icecream': ('cheerful', 'glutton', 'glossy swirls, a cherry on top — 저부터 한 입'),
    'n-frost-cryoflask': ('shy', 'caring', 'a silvered double-walled vacuum flask — 속마음이 새지 않는다'),
    's-powder': ('fiery', 'bravado', '참을성은 심지 길이만큼이고 뒤끝은 연기만큼이다'),
    's-powder-firework': ('cheerful', 'bravado', 'a burst of coloured stars — 한 번뿐이라도 화려하게'),
    's-powder-cannon': ('bold', 'clumsy', 'a thick black barrel, a smoking muzzle — 목소리가 너무 크다'),
    's-volcano': ('drowsy', 'fiery', '땅의 목구멍으로 숨 쉬는 가문 — 화가 가라앉으면 사람들을 데운다'),
    's-volcano-crater': ('aloof', 'fiery', 'a glowing orange lake inside — 겉은 재, 속은 불'),
    's-volcano-onsen': ('gentle', 'drowsy', 'milky water, steam — 들어오면 아무도 서두르지 않는다'),
    's-rubber': ('cheerful', 'defiant', '늘여도 제자리로 돌아오니 삐쳐도 오래 못 간다'),
    's-rubber-boot': ('curious', 'clumsy', 'rain drops sliding off — 웅덩이마다 들어간다'),
    's-rubber-tire': ('bold', 'nimble', 'deep tread blocks — 어느 길이든 달린다'),
    'al-corundum': ('bold', 'elegant', '흙 속에서 산소와 굳게 맺혀 보석이 된 가문 — 속은 하나다'),
    'al-corundum-ruby': ('fiery', 'charming', 'deep red with a glowing heart — 뜨거운 속을 감추지 않는다'),
    'al-corundum-sapphire': ('calm', 'charming', 'a six-rayed star of light on its dome — 고요 속의 별 하나'),
    'al-alloy': ('cheerful', 'frugal', '다 쓰이면 녹아서 또 다른 것으로 돌아온다'),
    'al-alloy-airplane': ('bold', 'earnest', 'riveted wings, a spinning propeller — 활주로만 보면 달린다'),
    'al-alloy-can': ('mischievous', 'bold', 'a pull ring — 따는 순간 톡 쏜다'),
    'sn-bronze': ('bold', 'earnest', '아주 조금 들어가 구리를 단단하게 하고 소리와 날을 세웠다'),
    'sn-bronze-cymbal': ('cheerful', 'clumsy', 'wide thin discs — 살짝만 건드려도 쨍'),
    'sn-bronze-spear': ('earnest', 'aloof', 'a leaf-shaped golden blade, a long ash shaft — 한 점만 겨눈다'),
    'sn-tinplate': ('curious', 'wary', '안쪽의 쇠가 녹슬까 봐 늘 한 겹 더 껴입고 다닌다'),
    'sn-tinplate-soldier': ('shy', 'tenacious', 'a painted tin soldier — 한 자리를 끝까지 지킨다'),
    'sn-tinplate-wateringcan': ('gentle', 'curious', 'a long spout with a round rose — 날마다 새싹을 살핀다'),
    'hg-cinnabar': ('haughty', 'charming', '왕의 이름을 찍고 잡귀를 막던 주홍 — 불에 닿으면 달아난다'),
    'hg-cinnabar-seal': ('earnest', 'haughty', 'a square face with raised lines — 한 번 찍으면 무르지 않는다'),
    'hg-cinnabar-talisman': ('mischievous', 'wary', 'a yellow strip with sweeping red strokes — 귀신보다 먼저 놀래킨다'),
    'hg-gauge': ('calm', 'wary', '유리 속에 갇혀 세상의 열과 무게를 재던 가문 — 물러날 때를 안다'),
    'hg-gauge-thermometer': ('shy', 'fiery', 'a slim tube with a silver line — 부끄러우면 금세 오른다'),
    'hg-gauge-barometer': ('drowsy', 'wary', 'a round dial, a tall glass tube — 비 오기 전이면 몸이 먼저 안다'),
}


def load():
    d = json.load(open(os.path.join(ROOT, 'data', 'element-design.json'), encoding='utf-8'))
    E = {e['key']: e for e in d['elements']}
    cards = []   # lib/prompt-element.js cards() 와 같은 차례 · 같은 열쇠
    for n in d['nations']:
        imp = lambda x: ((x.get('look') or {}).get('face') or {}).get('impression', '')
        cards.append((n['key'], 'root', E[n['key']], n.get('persona', ''), imp(n)))
        for f in n.get('families') or []:
            cards.append((n['key'] + '-' + f['key'], 'lord', E[n['key']], f.get('persona', ''), imp(f)))
            for c in f.get('citizens') or []:
                cards.append((n['key'] + '-' + f['key'] + '-' + c['key'], 'citizen', E[n['key']], '', imp(c)))
    return cards


def main():
    cards = load()
    keys = [c[0] for c in cards]
    missing = [k for k in keys if k not in REVIEW]
    extra = [k for k in REVIEW if k not in keys]
    if missing or extra:
        sys.exit('검토 표가 카드와 다르다 — 빠짐 %s · 남음 %s' % (missing, extra))
    out, changed = {}, 0
    for key, tier, el, persona, imp in cards:
        b, s, src = REVIEW[key]
        assert b in BASE and (s in SECOND or s in BASE) and b != s, key
        if draft(key, tier, el, persona, imp) != (b, s): changed += 1
        out[key] = {'base': b, 'second': s, 'src': src}

    N = len(out)
    roots = [k for k in out if '-' not in k]
    print('카드 %d (근본 %d · 가문주 · 주민 %d) — 검토에서 초안과 다른 쌍 %d' % (N, len(roots), N - len(roots), changed))
    for name, field, ko in (('base', 'base', BASE), ('second', 'second', {**SECOND, **BASE})):
        cnt = collections.Counter(v[field] for v in out.values())
        cr = collections.Counter(out[k][field] for k in roots)
        print('\n%s  (전체 / 근본)' % name)
        for k, v in cnt.most_common():
            print('  %-12s %-4s %3d %5.1f%%   %3d' % (k, ko[k], v, 100 * v / N, cr[k]))
    pairs = collections.Counter((v['base'], v['second']) for v in out.values())
    print('\n많은 쌍')
    for (b, s), v in pairs.most_common(10):
        print('  %-12s + %-11s %2d %4.1f%%' % (b, s, v, 100 * v / N))
    top_b = max(collections.Counter(v['base'] for v in out.values()).values()) / N
    top_p = pairs.most_common(1)[0][1] / N
    print('\nbase 최대 %.1f%% (≤ 15) · 쌍 최대 %.1f%% (≤ 4)' % (100 * top_b, 100 * top_p))

    if '--dry' not in sys.argv:
        lines = ['  %s: %s' % (json.dumps(k), json.dumps(out[k], ensure_ascii=False)) for k in sorted(out)]
        open(OUT, 'w', encoding='utf-8').write('{\n' + ',\n'.join(lines) + '\n}\n')
        print('썼다', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
