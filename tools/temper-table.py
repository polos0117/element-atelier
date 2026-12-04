# 기질 표 data/temper.json 을 짓는다 — 네 공방 같은 사본(pkm 에서 먼저). python3 tools/temper-table.py data/temper.json
import json, re, sys
OUT = sys.argv[1]

BASE = [  # 열쇠, 한글, 지시문 낱말, 사진 속 뜻
 ('shy', '수줍음', 'shy', 'turns half away and makes herself small; hides behind a hand, a sleeve or her own things'),
 ('bold', '대담', 'bold', 'steps forward and takes up space; chin up, elbows wide, reaches first'),
 ('calm', '침착', 'calm', 'does not flinch; level shoulders, small exact moves, stays where she is'),
 ('cheerful', '명랑', 'cheerful', 'big open moves; waves, bounces, throws her arms up'),
 ('haughty', '도도', 'haughty', 'chin raised, body turned a little aside; treats the moment as beneath her'),
 ('gentle', '다정', 'gentle', 'leans toward others; open palms, soft rounded shoulders, cradles things'),
 ('mischievous', '장난', 'mischievous', 'plots and pranks; fangs, claws, hidden hands, a finger-gun'),
 ('curious', '호기심', 'curious', 'leans her face right up to things; pokes, peers, takes them apart'),
 ('drowsy', '나른', 'languid', 'slumps and lolls; cheek on her arm, yawning, things dangling from her fingers'),
 ('fiery', '다혈질', 'hot-tempered', 'jabs, stamps and lunges; fists, bared teeth, shoulders thrust forward'),
 ('aloof', '시크', 'cool and aloof', 'body turned away, minimum effort; one-handed, arms folded, never facing it fully'),
 ('earnest', '성실', 'earnest', 'does it properly; back straight, both hands, exactly centred'),
]
SECOND = [
 ('glutton', '먹보', 'food-loving', 'food is always within reach; a pastry by her mouth, a fork loaded too full'),
 ('elegant', '우아', 'elegant', 'little finger lifted, a teacup by its handle, every finger placed'),
 ('defiant', '맞받아침', 'defiant', 'squares up and stares back; jabs a finger, juts her chin'),
 ('sulky', '삐침', 'sulky', 'arms crossed, turned half away, cheeks puffed, lower lip out'),
 ('nimble', '날렵', 'nimble', 'quick hops, catches things mid-air, spins things across her knuckles'),
 ('wary', '경계', 'wary', 'pulls back from the new thing; clamps her bag to her side'),
 ('bravado', '허세', 'show-off', 'puffs up and flexes while her other hand gives her away'),
 ('frugal', '절제', 'restrained', 'takes only what she needs; a plain glass of water, one berry'),
 ('charming', '애교', 'cute and coaxing', 'head tilted right over, hands under her chin, a pinched dimple'),
 ('tenacious', '집념', 'tenacious', 'will not let go; heels dug in, white-knuckled grip'),
 ('clumsy', '덜렁', 'clumsy', 'something is always slipping, tipping or being knocked over'),
 ('tidy', '깔끔', 'neat', 'straightens, squares and smooths everything around her'),
 ('collector', '수집욕', 'collecting', 'pockets small finds, lays her treasures out in rows'),
 ('timid', '겁', 'timid', 'shrinks behind cover, clutches the nearest edge'),
 ('caring', '보살핌', 'caring', 'turns to steady or tend someone else first'),
]
FAMILIES = {
 'camera': {'ko': '카메라 앞 — 브이 · 포즈'},
 'stranger': {'ko': '남들 앞 — 사람이 있는 곳'},
 'familiar': {'ko': '익숙한 것 — 자기 소품 · 취미 · 집'},
 'ev.mishap': {'ko': '사건 — 실수 · 고장', 'kinds': ['mishap', 'craft_fail', 'breakdown']},
 'ev.encounter': {'ko': '사건 — 만남 · 설렘', 'kinds': ['encounter', 'romance']},
 'ev.prank': {'ko': '사건 — 장난(그가 거는 쪽)', 'kinds': ['prank']},
 'ev.festive': {'ko': '사건 — 축제 · 축하 · 계절', 'kinds': ['festival', 'celebration', 'seasonal']},
 'ev.challenge': {'ko': '사건 — 승부 · 서두름 · 일', 'kinds': ['challenge', 'rush', 'work_moment']},
 'ev.wonder': {'ko': '사건 — 날씨 · 발견 · 고요', 'kinds': ['weather', 'discovery', 'stillness']},
 'world.weapon': {'ko': '세계컷 — 무기를 든 손'},
 'world.tool': {'ko': '세계컷 — 도구를 든 손'},
 'world.vessel': {'ko': '세계컷 — 잔 · 그릇 · 먹을 것을 든 손'},
 'world.item': {'ko': '세계컷 — 작은 물건(부채 · 두루마리 · 꽃 …)을 든 손'},
 'world.empty': {'ko': '세계컷 — 빈손 · 손에서 나는 힘'},
}
EV = ['ev.mishap', 'ev.encounter', 'ev.festive', 'ev.challenge', 'ev.wonder']   # 처음 다섯 갈래(EVB 차례) — 장난(ev.prank)은 아래 PRANK

# 행: (기질, 자리, 영어, 한글, 표정, 손 수[, 덧칸])
R = []
def row(t, s, en, ko, ex, h, **kw): R.append(dict(trait=t, sit=s, en=en, ko=ko, expr=ex, hands=h, **kw))

# ── shy 수줍음
row('shy', 'camera', "{hand} holds a small V sign up in front of her mouth like a little screen, two fingers clearly up, elbow tucked to her side; she turns one shoulder to the lens, chin dipped, eyes sliding off sideways", '브이로 입가 가림 · 어깨 돌림', 'flustered', 1)
row('shy', 'camera', "she half-hides her face behind her raised shoulder; {hand} keeps a small V sign low beside her chin, two fingers clearly up, and {other} tugs her sleeve down over her knuckles", '어깨 뒤로 반쯤 숨고 낮은 브이 · 소매 당김', 'soft_smile', 2)
row('shy', 'stranger', "she has shrunk back from the people around her, shoulders drawn up, both hands clutching her bag strap against her chest, chin tucked low", '한 발 물러나 가방끈 꼭 쥠', 'flustered', 2)
row('shy', 'stranger', "she has turned her body half away from the onlookers, {hand} pressing the backs of its fingers to her cheek, her head ducked toward her shoulder", '몸 반쯤 돌리고 손등을 뺨에', 'pensive', 1)
row('shy', 'familiar', "she curls small around her own things, knees drawn together, {hand} absently smoothing the same strand of hair, her head bent low over them", '몸 작게 말고 머리카락 쓸기', 'soft_smile', 1)
row('shy', 'familiar', "she hunches close over what she is doing, {hand} cupped around it as if to hide it from view, the tip of her tongue just showing", '하던 것을 손으로 가리고 웅크림', 'focused', 1)
row('shy', 'ev.mishap', "she has frozen with her shoulders up at her ears, {hand} flown to cover her mouth, her other arm pressed tight to her side as she shrinks back", '어깨 움츠리고 손으로 입 가림', 'flustered', 1)
row('shy', 'ev.encounter', "she has ducked half behind her own raised forearm, {hand} curled at her collar, her whole body turned a little away", '팔 뒤로 반쯤 숨고 몸 돌림', 'flustered', 1)
row('shy', 'ev.festive', "she hangs back at the very edge of it, one shoulder against the nearest post, clapping small and quick with both hands close under her chin", '가장자리에서 턱 밑 작은 박수', 'soft_smile', 2)
row('shy', 'ev.challenge', "she braces with her elbows tucked in tight and her knees pressed together, head lowered and shoulders hunched as if bracing to be seen", '팔꿈치 붙이고 고개 숙여 버팀', 'determined', 0)
row('shy', 'ev.wonder', "she has gone stock-still with both hands clasped tight against her chest, leaning toward it from the waist while her feet stay planted", '두 손 가슴에 모으고 허리만 기울임', 'surprised', 2)
row('shy', 'world.weapon', "standing half-turned with her shoulders drawn in, {held}, chin dipped, her eyes sliding sideways away from the viewer", '반쯤 돌아 어깨 움츠림 · 무기를 가슴에', 'flustered', 1, grip='held close against her chest')
row('shy', 'world.tool', "standing half-turned with her shoulders drawn in, {held}, chin dipped, her eyes sliding sideways away from the viewer", '반쯤 돌아 도구를 내미는 듯', 'soft_smile', 1, grip='held at waist height, tilted forward toward the viewer as if half-offering it')
row('shy', 'world.empty', "standing half-turned with her shoulders drawn in, {held}, her other forearm folded across her waist, chin dipped, her eyes sliding sideways away from the viewer", '반쯤 돌아 팔로 허리 감쌈', 'flustered', 1, grip='held low and close to her hip')
row('shy', 'gap', "for once she throws herself into it with a big open grin, then the blush catches up and {hand} flies up to her cheek", '기분 반전 — 활짝 웃다 손이 뺨으로', 'laughing_open', 1)

# ── bold 대담
row('bold', 'camera', "she leans into the lens with her elbows wide, {hand} thrusting a V sign right at the camera, two fingers clearly up and spread, chin up and shoulders squared", '팔꿈치 벌리고 브이를 렌즈에 들이밂', 'confident', 1)
row('bold', 'camera', "{other} is fisted on her hip and {hand} holds a V sign high above her head, two fingers clearly up; her chest is out and her shoulders thrown back", '한 손 허리 · 브이 머리 위로', 'proud', 2)
row('bold', 'stranger', "she squares up to the crowd with her shoulders back, both thumbs hooked in her waistband, chin up, taking up all the space around her", '엄지 허리에 걸고 어깨 폄', 'confident', 2)
row('bold', 'stranger', "she has stepped out into the open, {hand} raised high to wave the onlookers closer, shoulders back", '앞으로 나서 구경꾼 손짓', 'proud', 1)
row('bold', 'familiar', "she leans back with her elbows thrown wide, {hand} slung over whatever is nearest, her own things spread all around her", '팔꿈치 벌리고 젖혀 앉음 · 물건 펼침', 'confident', 1)
row('bold', 'familiar', "she tackles her task with her sleeves shoved up past the elbows, both forearms working hard, her shoulders squared to it", '소매 걷고 두 팔로 덤빔', 'determined', 2)
row('bold', 'ev.mishap', "she squares her shoulders and laughs it off with {hand} planted on her hip, chin up", '어깨 펴고 허리에 손 · 웃어넘김', 'laughing_open', 1)
row('bold', 'ev.encounter', "she has stepped right up to them with her chest out, {hand} already thrust out for a handshake, chin up", '가슴 펴고 먼저 악수 손', 'confident', 1)
row('bold', 'ev.festive', "she has thrown both arms up high with her fists closed, shoulders back, right in the middle of it all", '한가운데서 두 주먹 번쩍', 'laughing_open', 2)
row('bold', 'ev.challenge', "she plants her feet wide and leans into it with her whole weight, jaw set, elbows out", '다리 벌리고 온몸으로 밀어붙임', 'determined', 0)
row('bold', 'ev.wonder', "she strides straight toward it, {hand} already reaching out to touch it, her chest leading", '곧장 다가가 먼저 손 뻗음', 'curious', 1)
row('bold', 'world.weapon', "standing with her feet planted wide and her chest out, {held}, chin raised toward the viewer", '다리 벌리고 가슴 폄 · 무기를 어깨에', 'confident', 1, grip='swung up across her shoulders')
row('bold', 'world.tool', "standing with her feet planted wide and her chest out, {held}, chin raised toward the viewer", '다리 벌리고 도구를 내지름', 'proud', 1, grip='thrust out toward the viewer at arm\'s length')
row('bold', 'world.empty', "standing with her feet planted wide and her chest out, {held}, her other fist on her hip, chin raised toward the viewer", '다리 벌리고 손을 앞으로 내지름', 'confident', 1, grip='thrust forward toward the viewer at full arm\'s length')
row('bold', 'gap', "for once she hangs back, shoulders drawn in, {hand} rubbing the back of her neck, her head ducked", '기분 반전 — 뒷목 긁으며 움츠림', 'flustered', 1)

# ── calm 침착
row('calm', 'camera', "she holds perfectly still with her shoulders level, {hand} holding a plain V sign upright beside her cheek, two fingers clearly up, her head straight and square to the lens", '미동 없이 브이 · 어깨 수평', 'calm', 1)
row('calm', 'camera', "{hand} holds a V sign steady at chest height, two fingers clearly up, while {other} rests flat in front of her; her back is straight and her head level", '가슴 높이 브이 · 다른 손 반듯이', 'serious', 2)
row('calm', 'stranger', "she keeps her back straight and her hands folded loosely in front of her, head level and unhurried while everything moves around her", '손 모으고 흔들림 없음', 'calm', 2)
row('calm', 'stranger', "she has turned her head to watch the bustle with her chin level, {hand} resting still on her bag, nothing about her hurried", '고개만 돌려 소란을 봄', 'pensive', 1)
row('calm', 'familiar', "she works through her task in one slow, even motion, {hand} steady on it, her shoulders loose and level", '느리고 고른 손놀림', 'focused', 1)
row('calm', 'familiar', "she pauses with {hand} resting flat on her own things, her back straight, simply taking stock of them", '물건 위에 손 얹고 살핌', 'pensive', 1)
row('calm', 'ev.mishap', "without leaning or turning her head, she has caught it in {hand}, her shoulders not moving at all", '고개도 안 돌리고 한 손으로 받음', 'calm', 1)
row('calm', 'ev.encounter', "she inclines her head in a small nod, both hands still folded in front of her, her shoulders level and unmoved", '손 모은 채 작은 끄덕임', 'gentle', 2)
row('calm', 'ev.festive', "she keeps still in the middle of the rush with her hands folded, only her head turned to take it all in", '소란 속에서 손 모으고 고개만', 'soft_smile', 2)
row('calm', 'ev.challenge', "she holds herself level and steady with her elbows tucked in, every move small and exact", '팔꿈치 붙이고 작고 정확하게', 'focused', 0)
row('calm', 'ev.wonder', "she has gone completely still, her head tilted a little toward it, {hand} lifted halfway and held there", '멈춰 서서 손을 반쯤 든 채', 'pensive', 1)
row('calm', 'world.weapon', "standing straight and perfectly still, {held}, her shoulders level and her head straight toward the viewer", '곧게 서서 무기를 옆에 세움', 'calm', 1, grip='held upright and steady at her side')
row('calm', 'world.tool', "standing straight and perfectly still, {held}, her shoulders level and her head straight toward the viewer", '곧게 서서 도구를 허리 앞에', 'serious', 1, grip='held level in front of her waist')
row('calm', 'world.empty', "standing straight and perfectly still, {held}, her shoulders level and her head straight toward the viewer", '곧게 서서 손을 허리 높이에 고정', 'calm', 1, grip='held level at waist height, perfectly still')
row('calm', 'gap', "for once she has lost her composure completely, both hands thrown up beside her head, shoulders jerked up", '기분 반전 — 두 손 번쩍 · 어깨 튐', 'surprised', 2)

# ── cheerful 명랑
row('cheerful', 'camera', "she leans toward the lens with her head tilted, {hand} popping a big V sign up beside her eye, two fingers clearly up, her shoulders lifted high", '고개 기울이고 눈가에 큰 브이', 'laughing_open', 1)
row('cheerful', 'camera', "{hand} holds a V sign out toward the lens, two fingers clearly up, and {other} is flung out wide to the side; her whole upper body leans into the shot", '브이 내밀고 다른 팔 활짝', 'playful', 2)
row('cheerful', 'stranger', "she is waving at someone across the way with {hand} high over her head, her whole upper body swinging with it", '머리 위로 크게 손 흔듦', 'laughing_open', 1)
row('cheerful', 'stranger', "she has turned to chat with someone just out of frame, leaning toward them, {hand} gesturing wide", '몸 기울여 말 걸며 손짓', 'amused', 1)
row('cheerful', 'familiar', "she sways her shoulders as she works, humming, {hand} tapping out a beat on her own things", '어깨 흔들며 손으로 박자', 'amused', 1)
row('cheerful', 'familiar', "she holds up what she has been making at arm's length in {hand}, leaning back to admire it with her shoulders lifted", '만든 것을 팔 뻗어 들어 봄', 'proud', 1)
row('cheerful', 'ev.mishap', "she has thrown her head back laughing, {hand} slapping her own forehead, her shoulders shaking", '고개 젖히고 이마 탁', 'laughing_open', 1)
row('cheerful', 'ev.encounter', "she has flung {hand} up in a big wave, her whole body leaning toward them", '온몸 기울여 크게 손 흔듦', 'amused', 1)
row('cheerful', 'ev.festive', "she has joined right in, both arms up and swinging, her whole body moving with the crowd", '두 팔 들고 같이 흔듦', 'laughing_open', 2)
row('cheerful', 'ev.challenge', "she pumps {hand} in a quick fist, her shoulders bouncing, turned toward the others", '주먹 불끈 · 어깨 들썩', 'playful', 1)
row('cheerful', 'ev.wonder', "she has spun toward it with both hands pressed together under her chin, her shoulders lifted high", '돌아서며 두 손 턱 밑에 모음', 'surprised', 2)
row('cheerful', 'world.weapon', "standing with one knee bent and her weight bouncing forward, {held}, her other hand flung out in a wave at the viewer", '한 무릎 굽혀 들썩 · 다른 손 흔듦', 'laughing_open', 1, grip='swung up over one shoulder')
row('cheerful', 'world.tool', "standing with one knee bent and her weight bouncing forward, {held}, her other hand flung out in a wave at the viewer", '앞으로 쏠려 도구 번쩍 · 손 흔듦', 'playful', 1, grip='held up high beside her head')
row('cheerful', 'world.empty', "standing with one knee bent and her weight bouncing forward, {held}, her other hand waving at the viewer", '한 무릎 굽혀 들썩 · 손 번쩍', 'laughing_open', 1, grip='flung up high beside her head')
row('cheerful', 'gap', "for once she has gone quiet, shoulders dropped, {hand} hugging her own elbow, her head bowed a little", '기분 반전 — 조용히 팔꿈치 감쌈', 'wistful', 1)

# ── haughty 도도
row('haughty', 'camera', "she lifts her chin and turns her face a little aside; {hand} shows a small V sign at shoulder height with the back of the hand to the camera, two fingers clearly up, little finger lifted", '턱 들고 손등 브이 · 새끼손가락', 'cold_smile', 1)
row('haughty', 'camera', "she leans back with her chin high; {hand} flicks a lazy V sign beside her shoulder, two fingers clearly up, and {other} rests on her hip", '턱 높이 젖히고 느긋한 브이', 'confident', 2)
row('haughty', 'stranger', "she has turned her shoulder to the people around her, chin lifted high, {hand} flicking her hair back over her shoulder", '어깨 돌리고 머리 넘김', 'cold_smile', 1)
row('haughty', 'stranger', "she keeps her chin raised and her arms folded across her chest, her body angled away from the crowd", '턱 들고 팔짱 · 몸 비낌', 'unimpressed', 2)
row('haughty', 'familiar', "she leans back with her chin raised, {hand} draped over her own things as if they were a throne", '물건에 팔 걸치고 옥좌처럼', 'proud', 1)
row('haughty', 'familiar', "she holds her own thing out at arm's length in {hand}, chin raised and head tilted back, judging it", '팔 뻗어 들고 고개 젖혀 품평', 'unimpressed', 1)
row('haughty', 'ev.mishap', "she has drawn herself up straight with her chin high, {hand} brushing off her sleeve as if nothing happened", '꼿꼿이 서서 소매 털기', 'cold_smile', 1)
row('haughty', 'ev.encounter', "she has stopped with her chin raised and holds out {hand} palm down, as if expecting it to be kissed", '턱 들고 손등을 내밂', 'confident', 1)
row('haughty', 'ev.festive', "she watches from the side with her arms folded and her chin raised, her weight on one hip", '옆에서 팔짱 · 한쪽 골반', 'unimpressed', 2)
row('haughty', 'ev.challenge', "she flicks her hair back with {hand}, chin high and shoulders back, as if the result were obvious", '머리 넘기며 턱 높이', 'proud', 1)
row('haughty', 'ev.wonder', "she leans in with her chin still raised, {hand} lifted to her collarbone, her eyebrows arched high", '턱 든 채 기울이고 손은 쇄골', 'curious', 1)
row('haughty', 'world.weapon', "standing tall with her chin raised and her body turned a little aside, {held}, looking down at the viewer from the corners of her eyes", '턱 들고 비스듬히 · 무기를 가볍게 늘어뜨림', 'cold_smile', 1, grip='hanging point-down at her side from two fingertips')
row('haughty', 'world.tool', "standing tall with her chin raised and her body turned a little aside, {held}, as if bored of it", '턱 들고 도구를 옆으로 심드렁하게', 'unimpressed', 1, grip='held out to one side at hip height, dangling from two fingertips')
row('haughty', 'world.empty', "standing tall with her chin raised and her body turned a little aside, {held}, as if presenting a jewel to the viewer", '턱 들고 손바닥 위로 보석 바치듯', 'confident', 1, grip='lifted palm up at shoulder height')
row('haughty', 'gap', "for once her poise has collapsed: she bends right down to it, shoulders hunched, {hand} held out low with the fingertips wiggling, cooing at it", '기분 반전 — 몸 낮춰 손가락 꼼지락', 'soft_smile', 1)

# ── gentle 다정
row('gentle', 'camera', "she leans her head toward {hand}, which holds a soft V sign right beside her cheek, two fingers clearly up, while {other} rests open over her heart", '브이 쪽으로 고개 · 다른 손 가슴에', 'gentle', 2)
row('gentle', 'camera', "she tips her head to one side and holds a small V sign low near her chin with {hand}, two fingers clearly up, her shoulders soft and rounded toward the lens", '고개 기울이고 턱 옆 작은 브이', 'soft_smile', 1)
row('gentle', 'stranger', "she has bent a little toward someone just out of frame, {hand} resting lightly on their arm at the frame edge", '옆 사람에게 몸 기울여 팔에 손', 'gentle', 1)
row('gentle', 'stranger', "she has stepped aside to make room, {hand} raised palm open to let others pass, her shoulders turned in welcome", '비켜서며 손바닥으로 길 내줌', 'soft_smile', 1)
row('gentle', 'familiar', "she cradles her own things close in both arms, her chin resting lightly on top of them", '두 팔로 감싸 안고 턱 얹음', 'gentle', 2)
row('gentle', 'familiar', "she smooths her own things with slow strokes of {hand}, her head bent tenderly over them", '천천히 쓰다듬으며 고개 숙임', 'soft_smile', 1)
row('gentle', 'ev.mishap', "she has bent toward it with both hands cupped out to catch and steady it, her shoulders rounded in", '두 손 오므려 받쳐 줌', 'relieved', 2)
row('gentle', 'ev.encounter', "she opens both arms wide toward them, her head tilted, her shoulders soft", '두 팔 벌려 맞음', 'gentle', 2)
row('gentle', 'ev.festive', "she claps softly with her hands close in front of her chest, leaning her shoulder toward the person beside her", '가슴 앞 작은 박수 · 옆 사람 쪽으로', 'amused', 2)
row('gentle', 'ev.challenge', "she gives the other side a small encouraging nod, {hand} pressed to her chest, her shoulders easy", '가슴에 손 얹고 상대에게 끄덕', 'calm', 1)
row('gentle', 'ev.wonder', "she has drawn {hand} slowly to her chest, her head tilted toward it, her whole body softened", '손을 천천히 가슴으로', 'nostalgic', 1)
row('gentle', 'world.weapon', "standing with her shoulders relaxed and her head tilted a little, {held}, her other hand open toward the viewer", '어깨 풀고 무기 끝 내림 · 손 내밂', 'gentle', 1, grip='lowered point-down at her side')
row('gentle', 'world.tool', "standing with her shoulders relaxed and her head tilted a little, {held}", '고개 기울이고 도구를 품에', 'soft_smile', 1, grip='cradled in both hands at her waist')
row('gentle', 'world.empty', "standing with her shoulders relaxed and her head tilted a little, {held}, as if offering its glow to the viewer", '고개 기울이고 손을 낮게 내밂', 'gentle', 1, grip='held out low toward the viewer, palm up')
row('gentle', 'gap', "for once she puffs up to scold: {hand} on her hip and {other} wagging one finger, her chest pushed out", '기분 반전 — 허리 손 · 손가락 까딱 꾸중', 'mildly_annoyed', 2)

# ── mischievous 장난
row('mischievous', 'camera', "{hand} holds a V sign beside her eye, two fingers clearly up, while {other} hooks into a claw beside her face; she leans in with the tip of her tongue poking out", '브이 + 다른 손 발톱 · 혀 내밂', 'mischievous', 2)
row('mischievous', 'camera', "she ducks low into the corner of the frame and pops {hand} up over the edge in a V sign, two fingers clearly up, one eye squeezed shut in a wink", '프레임 구석에서 브이 쏙 · 윙크', 'wink', 1)
row('mischievous', 'stranger', "she has turned half away from the people around her, hunched over something cupped in both hands, one shoulder raised as if hiding a secret", '등 돌려 두 손에 뭔가 숨김', 'mischievous', 2)
row('mischievous', 'stranger', "she is creeping up behind someone just out of frame, both hands raised with the fingers curled, shoulders hunched", '살금살금 다가가 두 손 들어 놀래킬 참', 'playful', 2)
row('mischievous', 'familiar', "she balances her own thing upside down on top of her head, both arms held out wide to keep it there", '물건을 머리에 얹고 두 팔 벌림', 'playful', 2)
row('mischievous', 'familiar', "she pokes at her task with one finger of {hand}, shoulders hunched and head cocked, about to set it off on purpose", '손가락으로 쿡 · 일부러 일 낼 참', 'mischievous', 1)
row('mischievous', 'ev.mishap', "she has snatched it up and is hiding it behind her back with both hands, shoulders lifted innocently", '얼른 집어 등 뒤로 숨김', 'half_smile', 2)
row('mischievous', 'ev.encounter', "she has spun around with {hand} raised in a finger-gun at them, her weight thrown onto one hip", '돌아서며 손가락 총', 'wink', 1)
row('mischievous', 'ev.festive', "she has pinched a piece of the decorations and wears it on her head, both arms held out wide in a pose", '장식 하나 슬쩍해 머리에 · 두 팔 포즈', 'playful', 2)
row('mischievous', 'ev.challenge', "she sticks out her tongue at the other side and pulls down one lower eyelid with {hand}, her shoulders cocked", '메롱 · 눈꺼풀 당김', 'playful', 1)
row('mischievous', 'ev.wonder', "she has leaned in and pokes at it with one fingertip of {hand}, her shoulders hunched up gleefully", '몸 기울여 손끝으로 쿡', 'mischievous', 1)
row('mischievous', 'world.weapon', "standing with her weight on one hip and her body leaning sideways, {held}, her other hand making a finger-gun at the viewer", '한쪽 골반 · 무기 빙글 · 손가락 총', 'mischievous', 1, grip='spun mid-twirl in one hand at waist height')
row('mischievous', 'world.tool', "standing with her weight on one hip and her body leaning sideways toward the viewer, {held}", '한쪽 골반 · 도구를 던져 올림', 'playful', 1, grip='tossed up mid-air above her palm')
row('mischievous', 'world.empty', "standing with her weight on one hip and her body leaning sideways toward the viewer, {held}, as if about to throw it like a pebble", '한쪽 골반 · 힘을 튕겨 던질 참', 'mischievous', 1, grip='flicked up toward the viewer')
row('mischievous', 'gap', "for once the prank is on her: she has stopped dead with both hands still raised, her shoulders sagging and her lower lip pushed out", '기분 반전 — 장난이 빗나가 손 든 채 멈춤', 'mildly_annoyed', 2)

# ── curious 호기심
row('curious', 'camera', "she leans her nose almost onto the lens with her head cocked; {hand} holds a V sign at her collarbone, two fingers clearly up, and {other} reaches a fingertip toward the glass", '코가 렌즈에 닿을 듯 · 쇄골 브이 · 손끝 뻗음', 'curious', 2)
row('curious', 'camera', "she tilts her whole upper body sideways to peer round the camera, {hand} keeping a V sign up beside her face, two fingers clearly up", '상체 기울여 카메라 옆을 들여다봄', 'candid', 1)
row('curious', 'stranger', "she cranes forward from the waist to see past the people in front of her, {hand} gripping her bag strap", '허리 숙여 사람들 너머를 봄', 'curious', 1)
row('curious', 'stranger', "she has stopped dead to stare at something new, her head pushed forward and {hand} pointing straight at it", '멈춰서 고개 내밀고 손가락질', 'surprised', 1)
row('curious', 'familiar', "she holds one small piece of her own things right up to one eye in {hand}, her head tilted under it", '조각 하나를 눈앞에 바짝', 'focused', 1)
row('curious', 'familiar', "she leans so far over her own things that her nose nearly touches them, {hand} turning one over and over", '코가 닿을 듯 숙여 뒤집어 봄', 'curious', 1)
row('curious', 'ev.mishap', "she has dropped her head right down to see what went wrong, {hand} poking at it, her shoulders hunched in", '고개 바짝 숙여 쿡쿡 살핌', 'candid', 1)
row('curious', 'ev.encounter', "she leans way in toward them from the waist, her head cocked, {hand} lifted as if to touch", '허리 숙여 다가가 손 들어 봄', 'curious', 1)
row('curious', 'ev.festive', "she has pushed right up to the front, her upper body leaning out over the edge, {hand} pointing", '맨 앞으로 파고들어 손가락질', 'surprised', 1)
row('curious', 'ev.challenge', "she leans in close to watch the deciding move, both fists bunched under her chin", '바짝 다가가 턱 밑 두 주먹', 'focused', 2)
row('curious', 'ev.wonder', "she has leaned her face right up to it, {hand} already reaching out to touch it, her head tilted to one side", '얼굴 바짝 · 먼저 손 뻗음', 'curious', 1)
row('curious', 'world.weapon', "standing with her head cocked and her upper body leaning forward, {held}", '고개 갸웃 · 무기 날을 들여다봄', 'curious', 1, grip='lifted close to her face to inspect')
row('curious', 'world.tool', "standing with her head cocked and her upper body leaning forward, {held}, peering at it", '몸 기울여 도구를 들여다봄', 'focused', 1, grip='held up beside her face')
row('curious', 'world.empty', "standing with her head cocked and her upper body leaning forward, {held}, peering closely at it", '몸 기울여 손 위 빛을 들여다봄', 'curious', 1, grip='held up near her face')
row('curious', 'gap', "for once she wants nothing to do with it: she leans back hard with {hand} held up flat between herself and it", '기분 반전 — 몸 젖히고 손바닥으로 막음', 'unimpressed', 1)

# ── drowsy 나른
row('drowsy', 'camera', "her cheek rests on her own forearm and her head lolls sideways; {hand} lifts a loose V sign a little, two fingers clearly up and drooping apart, her eyelids halfway down", '팔에 뺨 기대고 늘어진 브이', 'sleepy', 1)
row('drowsy', 'camera', "she slumps sideways against the nearest support, {hand} holding a lazy V sign beside her yawning mouth, two fingers clearly up", '옆으로 기대 하품 옆 브이', 'bored', 1)
row('drowsy', 'stranger', "she slouches with her head tipped back, {hand} covering a wide yawn while the bustle goes on around her", '고개 젖히고 크게 하품', 'exhausted', 1)
row('drowsy', 'stranger', "she leans her whole weight on {hand} propped under her cheek, shoulders sagging, ignoring the people around her", '손에 볼 괴고 축 늘어짐', 'bored', 1)
row('drowsy', 'familiar', "she is draped half across her own things, her cheek on her folded arms, one hand still loosely holding on", '물건 위에 엎어져 팔베개', 'sleepy', 2)
row('drowsy', 'familiar', "she stretches both arms lazily overhead, her back arched and her head lolling to one side", '두 팔 쭉 기지개', 'candid', 2)
row('drowsy', 'ev.mishap', "she simply slumps where she is, shoulders dropping, {hand} still loosely holding on as if it is all too much", '그 자리에 축 · 손만 겨우 붙잡음', 'exhausted', 1)
row('drowsy', 'ev.encounter', "she lifts {hand} in a slow half wave, her head still resting on her other hand", '턱 괸 채 느릿하게 반쯤 손인사', 'sleepy', 2)
row('drowsy', 'ev.festive', "she leans her head on {hand} at the edge of it all, swaying a little, eyelids drooping", '가장자리에서 손에 머리 기대 흔들', 'sleepy', 1)
row('drowsy', 'ev.challenge', "she props her chin on {hand}, slumped forward, barely moving except for the last lazy flick it needs", '턱 괴고 마지막만 툭', 'bored', 1)
row('drowsy', 'ev.wonder', "she has slowly lifted her head off her arm toward it, still slumped, {hand} rubbing one eye", '엎드린 채 고개만 들고 눈 비빔', 'candid', 1)
row('drowsy', 'world.weapon', "standing with her weight slumped onto one hip and her head tilted lazily, {held}, mid-yawn behind her other hand", '한쪽 골반에 축 · 무기 어깨에 · 하품', 'sleepy', 1, grip='propped against her shoulder')
row('drowsy', 'world.tool', "standing with her weight slumped onto one hip and her head lolling to one side, {held}, her eyelids drooping half shut", '축 늘어져 도구를 손끝에 대롱', 'bored', 1, grip='dangling from her fingertips at her side, below her hip')
row('drowsy', 'world.empty', "standing with her weight slumped onto one hip and her head tilted lazily, {held}, mid-yawn behind her other hand", '축 늘어진 손 · 하품', 'sleepy', 1, grip='limp against her thigh')
row('drowsy', 'gap', "for once she is wide awake: she has jolted upright with both hands braced on the edge in front of her, shoulders thrown back", '기분 반전 — 벌떡 · 두 손 짚음', 'surprised', 2)

# ── fiery 다혈질
row('fiery', 'camera', "{hand} jabs a V sign at the lens, two fingers clearly up and rigid, while {other} grips the edge beside her; her shoulders hunch forward as if the shot is taking too long", '브이로 렌즈 찌름 · 다른 손 움켜쥠', 'mildly_annoyed', 2)
row('fiery', 'camera', "she throws {hand} up in a V sign over her head, two fingers clearly up, her whole upper body thrust forward at the lens", '브이 번쩍 · 상체 내지름', 'determined', 1)
row('fiery', 'stranger', "she has rounded on someone just out of frame, {hand} jabbing a finger at them, her shoulders pushed forward", '돌아서서 손가락으로 따짐', 'mildly_annoyed', 1)
row('fiery', 'stranger', "she shoves her way forward with her elbows out, {hand} clenched into a fist at her side", '팔꿈치로 밀고 나감 · 주먹', 'determined', 1)
row('fiery', 'familiar', "she attacks her task with both arms, shoulders bunched, hammering at it faster than it needs", '두 팔로 몰아치듯', 'determined', 2)
row('fiery', 'familiar', "she has slammed {hand} flat on her own things, leaning over them with her shoulders hunched forward", '손바닥 쾅 · 몸 숙임', 'mildly_annoyed', 1)
row('fiery', 'ev.mishap', "she kicks out at it with the sole of her foot, {hand} clenched in a fist raised beside her head", '발로 걷어참 · 주먹 치켜듦', 'mildly_annoyed', 1)
row('fiery', 'ev.encounter', "she has stepped right up into their space, chest out and both fists clenched at her sides", '바짝 다가서 두 주먹', 'determined', 2)
row('fiery', 'ev.festive', "she has jumped up with both fists punching the air, her whole body thrown forward", '두 주먹으로 허공 찌름', 'proud', 2)
row('fiery', 'ev.challenge', "she throws her whole weight into it, shoulders bunched, elbows locked, teeth bared", '온몸 실어 이 악묾', 'determined', 0)
row('fiery', 'ev.wonder', "she has jolted forward with {hand} grabbing at it, her shoulders thrust ahead of her feet", '확 달려들어 움켜쥠', 'surprised', 1)
row('fiery', 'world.weapon', "standing in a forward lunge with her shoulders thrust ahead, {held}, her other hand clenched into a fist", '앞으로 런지 · 무기 치켜듦 · 주먹', 'determined', 1, grip='raised high, ready to swing')
row('fiery', 'world.tool', "standing in a forward lunge with her shoulders thrust ahead, {held}", '런지 · 도구를 주먹째 휘두름', 'mildly_annoyed', 1, grip='brandished overhead in one fist')
row('fiery', 'world.empty', "standing in a forward lunge with her shoulders thrust ahead, {held}, her other hand clenched into a fist", '런지 · 손을 정면으로 내지름', 'determined', 1, grip='punched forward at the viewer')
row('fiery', 'gap', "for once she has gone soft: {hand} pressed to her mouth, her shoulders dropped, her whole body still", '기분 반전 — 입에 손 · 조용히', 'wistful', 1)

# ── aloof 시크
row('aloof', 'camera', "she leans back with her arms loose, {hand} lifting a bare minimum V sign at hip height, two fingers clearly up, her face turned three-quarters away from the lens", '대충 허리 높이 브이 · 얼굴 비낌', 'unimpressed', 1)
row('aloof', 'camera', "she props her chin on {other}, {hand} holding a flat V sign out to the side without looking at it, two fingers clearly up", '턱 괴고 옆으로 무심한 브이', 'bored', 2)
row('aloof', 'stranger', "she has turned her back halfway on the bustle, one shoulder against the wall, {hand} tucked away out of sight", '소란에 등 반쯤 · 벽에 어깨', 'unimpressed', 1)
row('aloof', 'stranger', "her head is turned away from the crowd, {hand} holding her phone low at her hip, her shoulders loose", '고개 돌리고 폰은 골반 옆', 'bored', 1)
row('aloof', 'familiar', "she does her task one-handed with {hand}, her body turned half away from it, her other arm hanging loose", '몸 비낀 채 한 손으로 대충', 'calm', 1)
row('aloof', 'familiar', "she leans back away from her own things with her arms folded, giving them one sideways look", '팔짱 끼고 물러나 옆눈질', 'unimpressed', 2)
row('aloof', 'ev.mishap', "she has not moved at all except to turn her head away, {hand} brushing it aside", '안 움직이고 손으로 툭 치움', 'unimpressed', 1)
row('aloof', 'ev.encounter', "she gives them a two-finger flick of {hand} from her brow without turning her body", '몸은 그대로 두 손가락 경례', 'half_smile', 1)
row('aloof', 'ev.festive', "she leans back against the nearest post with her arms folded while the crowd swirls past", '기둥에 기대 팔짱', 'bored', 2)
row('aloof', 'ev.challenge', "she finishes it with one flick of {hand}, already turning her shoulder away", '한 손으로 툭 끝내고 돌아섬', 'confident', 1)
row('aloof', 'ev.wonder', "she turns only her head toward it, her body still angled away and her arms still folded", '고개만 돌림 · 팔짱 그대로', 'pensive', 2)
row('aloof', 'world.weapon', "standing with her body turned three-quarters away and her weight on her back leg, {held}, looking back at the viewer over it", '몸 돌리고 무기를 어깨에 · 어깨 너머 봄', 'unimpressed', 1, grip='resting on her shoulder')
row('aloof', 'world.tool', "standing with her body turned three-quarters away and her weight on her back leg, {held}, not looking at it", '몸 돌리고 도구를 늘어뜨림', 'bored', 1, grip='hanging at hip height from one slack hand, pointed at the ground')
row('aloof', 'world.empty', "standing with her body turned three-quarters away and her weight on her back leg, {held}, her other hand tucked behind her", '몸 돌리고 손 낮게 · 다른 손 뒤로', 'cold_smile', 1, grip='slack against her thigh')
row('aloof', 'gap', "for once she has cracked: {hand} clapped over her mouth to hide a laugh, her shoulders shaking", '기분 반전 — 입 막고 어깨 들썩', 'laughing_open', 1)

# ── earnest 성실
row('earnest', 'camera', "{hand} holds a V sign upright exactly at the centre of her chest, two fingers clearly up and straight; her back is straight and her chin level, as if doing it properly", '가슴 한가운데 반듯한 브이', 'serious', 1)
row('earnest', 'camera', "she gives a small bow toward the lens, {hand} held out in a neat V sign at shoulder height, two fingers clearly up, {other} flat against her side", '살짝 인사 · 어깨 높이 브이', 'focused', 2)
row('earnest', 'stranger', "she keeps her back straight and gives a small polite bow to someone just out of frame, both hands flat at her sides", '반듯이 작게 인사', 'calm', 2)
row('earnest', 'stranger', "she checks a written list held in {hand}, her other forefinger moving down it line by line, shoulders squared", '목록 들고 손가락으로 짚어 감', 'focused', 2)
row('earnest', 'familiar', "she holds her task level in both hands exactly in front of her, elbows tucked in, back straight", '두 손으로 반듯이 · 팔꿈치 붙임', 'focused', 2)
row('earnest', 'familiar', "she lines her own things up in a perfectly straight row with {hand}, her back straight and her head bent over them", '물건을 한 줄로 맞춰 놓음', 'serious', 1)
row('earnest', 'ev.mishap', "she has planted herself and holds both hands out exactly under it, elbows tucked in, following it all the way down", '두 손 정확히 받칠 자리에', 'focused', 2)
row('earnest', 'ev.encounter', "she has bowed deeply from the waist with both hands together in front of her", '허리 숙여 깍듯이 인사', 'serious', 2)
row('earnest', 'ev.festive', "she follows the steps exactly with her back straight and her arms held just so, copying the people beside her", '옆 사람 따라 정확히', 'focused', 2)
row('earnest', 'ev.challenge', "she grips it with both hands, elbows tucked in and shoulders square, her whole body set for the deciding instant", '두 손 꽉 · 어깨 반듯', 'determined', 2)
row('earnest', 'ev.wonder', "she has stopped with her back straight, {hand} already writing it down in a small notebook", '곧게 서서 바로 수첩에 적음', 'pensive', 1)
row('earnest', 'world.weapon', "standing at attention with her back straight and her heels together, {held}, eyes level with the viewer", '차렷 · 무기를 두 손으로 곧게', 'serious', 1, grip='held upright in front of her in both hands')
row('earnest', 'world.tool', "standing at attention with her back straight and her heels together, {held}", '차렷 · 도구를 가슴 앞에 반듯이', 'focused', 1, grip='held squarely in front of her chest')
row('earnest', 'world.empty', "standing at attention with her back straight and her heels together, {held}, her other arm flat at her side", '차렷 · 손을 가슴 높이에 반듯이', 'serious', 1, grip='held out level at chest height')
row('earnest', 'gap', "for once she has let go of the rules: she flops back with both arms flung wide, her shoulders loose", '기분 반전 — 두 팔 벌리고 털썩', 'relieved', 2)

# ── 둘째 기질 · 덧손(accent) — 한 손 일 또는 소품 하나. {other} 는 첫째 반응이 안 쓴 손
ACC = [
 ('glutton', "{other} holds a half-eaten pastry right by her mouth, a crumb on her lower lip", '먹다 만 빵을 입가에'),
 ('elegant', "{other} rests at her collarbone with the little finger lifted", '쇄골에 손 · 새끼손가락'),
 ('defiant', "{other} is cocked on her hip, the elbow jutting out", '허리에 손 · 팔꿈치 툭'),
 ('sulky', "{other} tugs her sleeve down hard over her knuckles, her cheeks puffed out", '소매 꾹 당김 · 볼 부풂'),
 ('nimble', "{other} spins a small coin across her knuckles", '손등 위로 동전 굴림'),
 ('wary', "{other} clamps her bag strap tight to her side", '가방끈 옆구리에 꽉'),
 ('bravado', "{other} flexes into a fist held up by her shoulder", '어깨 옆 주먹 불끈'),
 ('frugal', "{other} holds only a plain glass of water", '맹물 한 잔만'),
 ('charming', "{other} pokes one fingertip into her own cheek like a dimple", '손끝으로 볼 콕'),
 ('tenacious', "{other} keeps a white-knuckled grip on what she was holding", '쥔 것을 하얗게 움켜쥠'),
 ('clumsy', "{other} is caught mid-fumble, something small slipping from her fingers", '손에서 뭔가 미끄러지는 중'),
 ('tidy', "{other} smooths a crease out of her clothes", '옷 주름 펴기'),
 ('collector', "{other} clutches a small pouch of collected trinkets", '모은 잡동사니 주머니'),
 ('timid', "{other} clutches the hem of her top", '옷자락 꼭 쥠'),
 ('caring', "{other} holds out a spare handkerchief, offering it", '손수건 내밂'),
 ('shy', "{other} tugs her sleeve over her fingers and half-covers her mouth", '소매로 입 반쯤 가림'),
 ('bold', "{other} is planted on her hip, the elbow wide", '허리에 손 · 팔꿈치 벌림'),
 ('calm', "{other} rests open and perfectly still at her side", '다른 손은 고요히'),
 ('cheerful', "{other} is flung out wide in a little wave", '다른 손 활짝 손인사'),
 ('haughty', "{other} flicks her hair back over her shoulder", '머리 넘김'),
 ('gentle', "{other} rests open over her heart", '가슴에 손'),
 ('mischievous', "{other} hides something small behind her back", '등 뒤로 뭔가 숨김'),
 ('curious', "{other} reaches one fingertip out toward the nearest thing", '손끝을 옆 물건으로'),
 ('drowsy', "{other} covers a yawn", '하품 가림'),
 ('fiery', "{other} is clenched into a tight fist", '주먹 꽉'),
 ('aloof', "{other} hangs loose, the fingers barely curled", '다른 손은 축'),
 ('earnest', "{other} holds a small notebook flat against her chest", '수첩을 가슴에 반듯이'),
]
for k, en, ko in ACC: row(k, 'accent', en, ko, '', 1)

# ── 둘째 기질이 이끄는 행(그 기질이 한 컷을 혼자 맡을 수 있는 자리만) — ev 는 사건 다섯 갈래 다
row('glutton', 'camera', "{hand} holds a V sign beside her cheek, two fingers clearly up, while {other} pushes a whole pastry into her mouth, her cheeks bulging", '브이 + 빵 통째로 · 볼 빵빵', 'amused', 2)
row('glutton', 'familiar', "she leans over a plate piled high, {hand} lifting a fork loaded far too full toward her open mouth", '수북한 접시 · 넘치는 포크', 'relieved', 1)
row('elegant', 'camera', "{hand} shows a V sign at shoulder height with the back of the hand to the camera, two fingers clearly up and long, while {other} holds a teacup by its handle, little finger out", '손등 브이 · 찻잔 새끼손가락', 'confident', 2)
row('defiant', 'ev', "she has squared up to it, chin jutted out, {hand} jabbing a finger right back at it", '맞서서 손가락으로 되받아침', 'mildly_annoyed', 1)
row('sulky', 'ev', "she has stopped short with her arms crossed tight, turned half away, cheeks puffed and lower lip pushed out", '팔짱 꽉 · 몸 돌리고 입 삐죽', 'mildly_annoyed', 2)
row('nimble', 'ev', "she has already sprung clear of it in one quick sideways hop, {hand} snatching it out of the air", '옆으로 폴짝 피하며 공중에서 낚아챔', 'focused', 1)
row('wary', 'ev', "she has pulled her head and shoulders back away from it, {hand} gripping her bag strap to her side, her other arm half raised", '고개 · 어깨 빼고 가방끈 꽉', 'serious', 2)
row('bravado', 'camera', "{hand} holds a V sign close to her chest, two fingers clearly up, her jaw set; {other} clutches the cuff of her sleeve and her shoulders are pulled up toward her ears", '가슴 앞 브이 · 소매 끝 꽉 · 어깨 솟음', 'determined', 2)
row('frugal', 'camera', "{hand} holds a V sign upright at the centre of her chest, two fingers clearly up; in front of her there is only a glass of water and a single berry on a small plate", '가슴 한가운데 브이 · 앞엔 물 한 잔과 열매 하나', 'calm', 1)
row('charming', 'camera', "{hand} holds a V sign beside her cheek, two fingers clearly up, while {other} props her chin and she tilts her head right over to one side", '볼 옆 브이 · 턱 받치고 고개 갸웃', 'wink', 2)
row('tenacious', 'ev', "she has not let go: both hands still clamped around it, her heels dug in and her whole weight leaning back", '놓지 않음 · 발뒤꿈치 박고 버팀', 'determined', 2)
row('clumsy', 'ev', "she has staggered with both arms windmilling for balance, her things sliding off one arm", '두 팔 허우적 · 물건 미끄러짐', 'flustered', 2)
row('clumsy', 'camera', "{hand} makes a V sign, two fingers clearly up, while her other elbow knocks over the cup beside her", '브이 하다 팔꿈치로 컵 툭', 'surprised', 1)
row('tidy', 'familiar', "she squares a stack of her own things into a perfect pile with both hands, her elbows tucked", '두 손으로 반듯이 쌓아 맞춤', 'calm', 2)
row('collector', 'familiar', "she holds one small treasure up to the light in {hand}, the rest of her collection laid out in neat rows before her", '보물 하나를 빛에 비춰 봄 · 나머지는 줄지어', 'curious', 1)
row('timid', 'ev', "she has shrunk back behind the nearest cover, both hands clutching its edge, only her head peeking out", '가장 가까운 데 뒤로 숨어 빼꼼', 'flustered', 2)
row('caring', 'ev', "she has turned straight to the person beside her, {hand} reaching out to steady their arm at the frame edge", '옆 사람부터 붙잡아 줌', 'gentle', 1)

# 줄마다 id · replaces · keepV
seen = {}
for r in R:
    s = r['sit']
    n = seen[(r['trait'], s)] = seen.get((r['trait'], s), 0) + 1
    r['id'] = r['trait'] + '.' + s + ('.' + str(n) if s in ('camera', 'stranger', 'familiar') else '')
    if s.startswith('world.'): r['replaces'] = ['pose', 'hand', 'expr']
    elif s == 'accent': r['replaces'] = ['hand']
    else: r['replaces'] = (['hand'] if r['hands'] else []) + ['gaze', 'expr']
    if s == 'camera': r['keepV'] = True
    if s == 'gap': r['fits'] = ['stranger', 'familiar', 'ev']

# ── 고쳐 쓰기(2026-12-03 첫 시험 — 가로막구리 계획) — 사건 컷 · 손이 다 찬 컷 · 앉거나 누운 컷에서 반응이 손 · 발과 부딪혔다.
#   사건 행은 몸만(상체 · 어깨 · 고개 — 손은 사건 줄 몫, 발은 자세 몫). stranger · familiar 는 기질마다 몸만 된 행 하나 + 손 행 하나(손이 비면 둘째 덧손이 붙는다)
BODY = {  # id: (en, ko, expr) — 손 0
 'shy.stranger.1': ("she has shrunk back from the people around her, shoulders drawn up, her chin tucked low and her body turned half away", '움츠려 몸 반쯤 돌림', 'flustered'),
 'shy.familiar.1': ("she curls small over her own things, shoulders hunched and her head bent low over them", '몸 작게 말고 고개 숙임', 'soft_smile'),
 'bold.stranger.1': ("she squares up to the crowd with her shoulders thrown back and her chin up, taking up all the space around her", '어깨 젖히고 턱 듦 · 자리 차지', 'confident'),
 'bold.familiar.2': ("she leans into her task with her shoulders squared and her head bent low over it, all in", '어깨 펴고 온몸으로 덤빔', 'determined'),
 'calm.stranger.1': ("she keeps her back straight and her shoulders level, her head unhurried while everything moves around her", '등 곧게 · 흔들림 없음', 'calm'),
 'calm.familiar.2': ("she pauses with her back straight and her head bent a little over her own things, simply taking stock of them", '곧게 앉아 살핌', 'pensive'),
 'cheerful.stranger.2': ("she has turned to chat with someone just out of frame, her whole upper body leaning toward them and her shoulders bouncing", '상체 기울여 말 걸기 · 어깨 들썩', 'amused'),
 'cheerful.familiar.1': ("she sways her shoulders side to side as she works, humming, her head bobbing to the beat", '어깨 흔들며 고개 까딱', 'amused'),
 'haughty.stranger.2': ("she keeps her chin raised and her body angled away from the crowd, her shoulders turned aside", '턱 들고 몸 비낌', 'unimpressed'),
 'haughty.familiar.2': ("she leans back from her own things with her chin raised and her head tilted back, judging them", '몸 젖히고 턱 들어 품평', 'unimpressed'),
 'gentle.stranger.2': ("she has turned her shoulders aside to make room for others, her head tilted in welcome", '어깨 비켜 길 내줌 · 고개 기울임', 'soft_smile'),
 'gentle.familiar.1': ("she bends tenderly over her own things, her shoulders rounded and her head tilted close to them", '어깨 둥글게 숙여 감쌈', 'gentle'),
 'mischievous.stranger.1': ("she has turned half away from the people around her, one shoulder hunched up as if hiding a secret, her head cocked", '등 반쯤 돌려 어깨로 숨김', 'mischievous'),
 'mischievous.familiar.1': ("she balances her own thing upside down on top of her head, her neck held stiff and her shoulders hunched up gleefully", '물건을 머리에 얹고 목 꼿꼿', 'playful'),
 'curious.stranger.1': ("she cranes forward from the waist to see past the people in front of her, her neck stretched out", '허리 숙여 목 빼고 봄', 'curious'),
 'curious.familiar.2': ("she leans so far over her own things that her nose nearly touches them, her head tilted", '코가 닿을 듯 숙임', 'curious'),
 'drowsy.stranger.1': ("she slouches with her head tipped back and her mouth open in a wide yawn while the bustle goes on around her", '고개 젖히고 크게 하품', 'exhausted'),
 'drowsy.familiar.1': ("she slumps half across her own things, her cheek resting on them and her shoulders loose", '물건 위에 축 엎어짐', 'sleepy'),
 'fiery.stranger.2': ("she has rounded on the crowd with her shoulders bunched and her chin thrust out, ready to push through", '어깨 웅크리고 턱 내밀어 들이댐', 'determined'),
 'fiery.familiar.1': ("she hunches over her task with her shoulders bunched, going at it faster than it needs", '어깨 웅크려 몰아치듯', 'determined'),
 'aloof.stranger.1': ("she has turned her back halfway on the bustle, her shoulders loose and her head turned away", '소란에 등 반쯤 · 고개 돌림', 'unimpressed'),
 'aloof.familiar.2': ("she leans back away from her own things, her body angled aside, giving them one sideways look", '몸 빼고 비스듬히 옆눈질', 'unimpressed'),
 'earnest.stranger.1': ("she keeps her back straight and gives a small polite bow to someone just out of frame", '반듯이 작게 인사', 'calm'),
 'earnest.familiar.1': ("she keeps her back perfectly straight over her task, her shoulders squared and her head bent exactly over it", '등 곧게 · 어깨 반듯', 'focused'),
}
HAND = {  # 손 행 고쳐 쓰기 — 발 움직임 · 두 손 빼기: id: (en, ko, expr, 손 수)
 'bold.stranger.2': ("she turns to the onlookers with {hand} raised high to wave them closer, her shoulders back", '구경꾼에게 손 높이 손짓', 'proud', 1),
 'mischievous.stranger.2': ("she is sneaking a look back at someone just out of frame, {hand} raised with the fingers curled like a claw, her shoulders hunched", '몰래 돌아보며 손 발톱처럼', 'playful', 1),
 'drowsy.familiar.2': ("she stretches {hand} lazily overhead, her back arched and her head lolling to one side", '한 팔 쭉 기지개', 'candid', 1),
 'earnest.stranger.2': ("she checks a written list held in {hand}, her shoulders squared and her head bent to it line by line", '목록 들고 한 줄씩', 'focused', 1),
 'curious.stranger.2': ("she has frozen to stare at something new, her head pushed forward and {hand} pointing straight at it", '멈칫 · 고개 내밀고 손가락질', 'surprised', 1),
}
EVB = {  # 사건 — 기질마다 다섯 갈래 + 두루(ev) — 몸만
 'shy': [
  ("she has shrunk down into herself, shoulders jerked up to her ears and her chin tucked hard, her whole upper body turned away from it", '어깨 움츠리고 몸 돌려 숨음', 'flustered'),
  ("she has ducked her head and turned her shoulder toward them like a shield, her upper body angled half away", '고개 숙이고 어깨로 가림', 'flustered'),
  ("she hangs back at the very edge of it, her shoulders drawn in and her head bobbing small and quick to the rhythm", '가장자리에서 고개만 까딱', 'soft_smile'),
  ("she braces with her shoulders hunched and her head lowered, her whole upper body drawn in tight as if bracing to be seen", '고개 숙이고 몸 웅크려 버팀', 'determined'),
  ("she has gone stock-still and leans toward it from the waist, her shoulders drawn up and her head tipped shyly to one side", '멈춰서 허리만 기울임', 'surprised'),
  ("she has made herself as small as she can, shoulders curled forward and her head ducked low", '몸 작게 말고 고개 푹', 'pensive')],
 'bold': [
  ("she has squared her shoulders and thrown her head back, laughing it off with her chest pushed out", '어깨 펴고 고개 젖혀 웃어넘김', 'laughing_open'),
  ("she has leaned right in toward them with her chest out and her chin up, taking up all the space between them", '가슴 펴고 바짝 기울임', 'confident'),
  ("she is right in the middle of it with her head thrown back and her shoulders swinging wide", '한가운데서 어깨 크게', 'laughing_open'),
  ("she leans into it with her whole weight, shoulders squared and jaw set", '온몸 실어 어깨 폄', 'determined'),
  ("she has thrust her head and shoulders forward toward it, her chest leading, not hanging back for a moment", '머리 · 어깨부터 들이밂', 'curious'),
  ("she has squared her shoulders to it with her chin up and her chest out, owning the moment", '어깨 펴고 턱 듦', 'proud')],
 'calm': [
  ("she has not flinched at all: her shoulders stay level and her back straight, only her head turned a little toward it", '움찔도 안 함 · 고개만', 'calm'),
  ("she inclines her head in one small unhurried nod, her shoulders level and her back straight", '작게 끄덕 · 어깨 수평', 'gentle'),
  ("she stays still in the middle of the rush with her back straight, only her head turning slowly to take it all in", '소란 속 꼿꼿이 고개만', 'soft_smile'),
  ("she holds herself level and steady, her back straight and her shoulders loose, not a wasted movement", '꼿꼿 · 군더더기 없음', 'focused'),
  ("she has gone completely still with her head tilted a little toward it, her shoulders relaxed and her back straight", '멈춰서 고개만 살짝', 'pensive'),
  ("she keeps her back straight and her shoulders loose and level, her head held level and unhurried", '등 곧게 · 어깨 수평', 'calm')],
 'cheerful': [
  ("she has thrown her head back laughing, her shoulders shaking and her whole upper body rocking with it", '고개 젖혀 깔깔 · 어깨 들썩', 'laughing_open'),
  ("she has leaned her whole upper body toward them, her shoulders lifted high and her head tilted in welcome", '상체 통째로 기울여 반김', 'amused'),
  ("she has joined right in, her shoulders bouncing and her whole upper body swaying with the crowd", '어깨 들썩 · 같이 흔듦', 'laughing_open'),
  ("her shoulders are bouncing and her whole upper body is turned eagerly toward the others, cheering them on", '몸 돌려 들썩 응원', 'playful'),
  ("she has swung her upper body toward it with her shoulders lifted high and her head tipped back", '상체 휙 · 어깨 번쩍', 'surprised'),
  ("her shoulders are lifted high and her whole upper body bounces along with the moment", '어깨 들고 몸 통통', 'amused')],
 'haughty': [
  ("she has drawn herself up perfectly straight with her chin high and her body turned aside, as if nothing happened", '꼿꼿이 턱 들고 모른 척', 'cold_smile'),
  ("she has stopped with her chin raised and her shoulders turned a little aside, looking down her nose at them", '턱 들고 내려다봄', 'confident'),
  ("she watches from the side with her chin raised and her shoulders turned away from it", '옆에서 턱 들고 어깨 돌림', 'unimpressed'),
  ("she tosses her head back, chin high and shoulders back, as if the result were obvious", '고개 휙 · 턱 높이', 'proud'),
  ("she leans in with her chin still raised and her eyebrows arched high, her back very straight", '턱 든 채 기울임 · 눈썹 아치', 'curious'),
  ("she lifts her chin even higher and turns one shoulder aside, her back held very straight", '턱 더 들고 어깨 돌림', 'cold_smile')],
 'gentle': [
  ("she has bent toward it with her shoulders rounded in and her head tilted, her whole body softening toward it", '어깨 둥글게 숙여 다가감', 'relieved'),
  ("she leans toward them with her head tilted and her shoulders soft and open", '고개 기울여 다가감', 'gentle'),
  ("she sways gently with her shoulder leaning toward the person beside her, her head tilted", '옆 사람 쪽으로 기울여 흔들', 'amused'),
  ("she gives the other side a small encouraging nod, her shoulders easy and her head tilted", '상대에게 작게 끄덕', 'calm'),
  ("she has softened all over, her head tilted toward it and her shoulders dropped and rounded", '고개 기울이고 어깨 풀림', 'nostalgic'),
  ("she tilts her head with her shoulders rounded and soft, her whole body gentle and unhurried", '고개 기울이고 어깨 둥글게', 'soft_smile')],
 'mischievous': [
  ("she has hunched her shoulders up innocently and turned her upper body half away, as if it had nothing to do with her", '어깨 으쓱 · 시치미', 'half_smile'),
  ("she has swung her upper body toward them with her shoulders cocked and the tip of her tongue poking out", '몸 휙 · 어깨 삐딱 · 혀', 'wink'),
  ("she leans way out over the edge with her shoulders hunched up gleefully, her head cocked as if plotting something", '몸 쑥 내밀고 꾸미는 중', 'playful'),
  ("she sticks out her tongue at the other side, her shoulders cocked and her head tipped saucily", '메롱 · 어깨 삐딱', 'playful'),
  ("she has leaned in close with her shoulders hunched up gleefully and her head cocked, already plotting", '바짝 기울여 어깨 으쓱', 'mischievous'),
  ("her shoulders are hunched up gleefully and her upper body leans sideways, her head cocked", '어깨 으쓱 · 몸 삐딱', 'mischievous')],
 'curious': [
  ("she has dropped her head right down to see what went wrong, her shoulders hunched in and her neck craned", '고개 바짝 · 목 쭉', 'candid'),
  ("she leans way in toward them from the waist, her head cocked to one side", '허리 숙여 다가가 갸웃', 'curious'),
  ("she leans her upper body far out over the edge for a better look, her neck craned", '상체 쭉 내밀어 구경', 'surprised'),
  ("she leans in close to watch the deciding move, her neck craned and her shoulders drawn forward", '목 빼고 바짝', 'focused'),
  ("she has leaned her face right up to it, her head tilted to one side and her neck craned", '얼굴 바짝 · 고개 갸웃', 'curious'),
  ("she cranes her neck to see better, her whole upper body tipped forward and her head cocked", '목 빼고 상체 기울임', 'curious')],
 'drowsy': [
  ("she simply slumps where she is, her shoulders dropping and her head lolling to one side as if it is all too much", '그 자리에 축 · 고개 늘어짐', 'exhausted'),
  ("she barely lifts her head toward them, her shoulders still slumped and her head lolling", '고개만 겨우 듦', 'sleepy'),
  ("she sways a little at the edge of it all, slumped, her head tipped to one side and her eyelids drooping", '가장자리에서 축 늘어져 흔들', 'sleepy'),
  ("she is slumped forward, barely moving, her head drooping and her shoulders loose", '앞으로 축 · 겨우 움직임', 'bored'),
  ("she has slowly lifted her drooping head toward it, still slumped, her shoulders loose", '늘어진 채 고개만 천천히', 'candid'),
  ("she slouches with her head tipped back and her shoulders sagging, mid-yawn", '고개 젖히고 하품', 'sleepy')],
 'fiery': [
  ("she has jerked her whole upper body toward it with her shoulders bunched and her teeth bared", '상체 확 · 이 드러냄', 'mildly_annoyed'),
  ("she has thrust her chest and chin right into their space, her shoulders pushed forward", '가슴 · 턱 들이밂', 'determined'),
  ("she has thrown her head back with a shout, her shoulders bunched and her whole upper body thrust forward", '고개 젖혀 함성 · 상체 내지름', 'proud'),
  ("she throws her whole weight into it, shoulders bunched and teeth bared", '온몸 실어 이 악묾', 'determined'),
  ("she has jolted forward toward it, her shoulders thrust ahead and her neck craned", '확 쏠림 · 어깨 내지름', 'surprised'),
  ("her shoulders are hunched forward and her chin thrust out, her whole upper body tense as if about to go off", '어깨 내밀고 턱 내지름', 'mildly_annoyed')],
 'aloof': [
  ("she has not moved at all except to turn her head away, her body still angled aside", '안 움직임 · 고개만 돌림', 'unimpressed'),
  ("she gives them a single slight nod without turning her body toward them, her shoulders loose", '몸은 그대로 살짝 끄덕', 'half_smile'),
  ("she leans back away from it while the crowd swirls past, her body angled aside", '물러나 비낌', 'bored'),
  ("she is already turning her shoulder away from it as it finishes, her body loose and unbothered", '끝나자 어깨 돌림', 'confident'),
  ("she turns only her head toward it, her body still angled away and her shoulders loose", '고개만 돌림 · 몸은 비낀 채', 'pensive'),
  ("her body stays turned three-quarters away, shoulders loose, only her head half turned", '몸 비낀 채 고개만 반쯤', 'unimpressed')],
 'earnest': [
  ("she has planted herself squarely with her back straight and her shoulders set, following it all the way down with her whole head", '반듯이 버티고 끝까지 따라봄', 'focused'),
  ("she has bowed deeply from the waist, her back perfectly straight", '허리 숙여 깍듯이', 'serious'),
  ("she follows the steps exactly with her back straight and her shoulders square, copying the people beside her", '등 곧게 · 옆 사람 따라 정확히', 'focused'),
  ("her shoulders are square and her back straight, her whole body set for the deciding instant", '어깨 반듯 · 온몸 집중', 'determined'),
  ("she has stopped with her back straight and her head bent attentively toward it, her shoulders square", '곧게 멈춰 고개 숙여 살핌', 'pensive'),
  ("she squares her shoulders and straightens her back, facing everything head-on", '어깨 반듯 · 정면으로', 'serious')],
}
EV2 = {  # 둘째가 이끄는 사건 — 몸만
 'defiant': ("she has squared her shoulders to it, chin jutted out and her chest pushed forward, holding her ground", '어깨 펴고 턱 내밀어 맞섬', 'mildly_annoyed'),
 'sulky': ("she has turned half away from it, shoulders hunched, cheeks puffed and lower lip pushed out", '몸 돌리고 입 삐죽', 'mildly_annoyed'),
 'nimble': ("she has already twisted clear of it in one quick sideways lean, her shoulders light and her body coiled", '몸 휙 비틀어 피함', 'focused'),
 'wary': ("she has pulled her head and shoulders back away from it, her body drawn in and turned slightly aside", '고개 · 어깨 뺌', 'serious'),
 'tenacious': ("she has dug in with her whole weight leaning back against it, shoulders set and jaw clenched", '온몸으로 버팀', 'determined'),
 'clumsy': ("she has lurched off balance, her shoulders tipped sharply to one side", '휘청 · 어깨 기울어짐', 'flustered'),
 'timid': ("she has shrunk back as far as she can, shoulders pulled in and only her head peeking toward it", '움츠려 고개만 빼꼼', 'flustered'),
 'caring': ("she has turned her whole upper body toward the person beside her, leaning in to check on them first", '옆 사람 쪽으로 몸 돌림', 'gentle'),
}
for r in R:
    if r['id'] in BODY:
        r['en'], r['ko'], r['expr'] = BODY[r['id']]; r['hands'] = 0
    elif r['id'] in HAND:
        r['en'], r['ko'], r['expr'], r['hands'] = HAND[r['id']]
    elif r['sit'] in EV and r['trait'] in EVB:
        r['en'], r['ko'], r['expr'] = EVB[r['trait']][EV.index(r['sit'])]; r['hands'] = 0
    elif r['sit'] == 'ev' and r['trait'] in EV2:
        r['en'], r['ko'], r['expr'] = EV2[r['trait']]; r['hands'] = 0
assert all(i in [r['id'] for r in R] for i in list(BODY) + list(HAND))
# 두루 행(any — 몸만, 가리키는 것 없이) — stranger · familiar · 사건 다섯 갈래에서 그 자리 행을 다 쓴 뒤에 쓴다(한 묶음 되풀이 줄이기). world 행 앞에 끼운다
ANY2 = {
 'shy': ("she hunches her shoulders up toward her ears and tips her head down, her upper body turned a little aside", '어깨 움츠리고 고개 숙여 비낌', 'flustered'),
 'bold': ("she throws her shoulders back and lifts her chin high, her chest out and her whole upper body open", '어깨 젖히고 턱 높이', 'confident'),
 'calm': ("she draws one slow breath, her shoulders settling and her back straight, perfectly composed", '숨 고르고 어깨 내려앉음', 'calm'),
 'cheerful': ("she has thrown her head back with a laugh, her shoulders shaking and her whole upper body swaying", '고개 젖혀 웃음 · 몸 흔들', 'laughing_open'),
 'haughty': ("she tilts her head back and looks down her nose, one shoulder raised and turned aside", '고개 젖혀 내려다봄 · 어깨 비낌', 'unimpressed'),
 'gentle': ("her shoulders are soft and dropped, her head leaning a little to one side, her whole posture open and warm", '어깨 풀고 고개 기울임', 'gentle'),
 'mischievous': ("she leans her upper body sideways with one shoulder hitched up, her head tipped and the tip of her tongue poking out", '몸 삐딱 · 어깨 으쓱 · 혀', 'playful'),
 'curious': ("she tilts her head sharply to one side and pushes her upper body forward, her neck stretched", '고개 확 갸웃 · 상체 내밂', 'candid'),
 'drowsy': ("her head has drooped onto her own shoulder, her whole body sagging and her eyelids half closed", '고개 어깨로 툭 · 축', 'sleepy'),
 'fiery': ("she has jerked her chin up and squared her shoulders hard, her whole upper body rigid and her teeth bared", '턱 쳐들고 어깨 딱 · 이', 'determined'),
 'aloof': ("she leans back with her shoulders loose and her head tilted away, her body angled off to one side", '몸 젖혀 비낌 · 고개 돌림', 'bored'),
 'earnest': ("she draws her shoulders back and lifts her head, her back perfectly straight and her chin level", '어깨 펴고 고개 듦 · 등 곧게', 'focused'),
}
for k, v in EVB.items():
    at = max(i for i, r in enumerate(R) if r['trait'] == k and r['sit'] in EV) + 1
    w = ANY2[k]
    R[at:at] = [dict(trait=k, sit='any', en=v[5][0], ko=v[5][1], expr=v[5][2], hands=0, id=k + '.any.1'),
                dict(trait=k, sit='any', en=w[0], ko=w[1], expr=w[2], hands=0, id=k + '.any.2')]
# ── 고쳐 쓰기 2(2026-12-03 실제 묶음 시험 — 사용자 「응 고쳐주고」) ─────────────────────────────────────────────
#   반응이 컷의 자세 · 받침 · 손 · 사람과 부딪혔다(서 있는 컷에 「물건 위에 엎어짐」, 두 손으로 모서리를 짚은 컷에 「손에 볼 괴기」, 사람 없는 컷에 「옆 사람부터」).
#   행마다 needs(컷에 있어야 할 꼴) · forbid(컷에 있으면 안 되는 꼴)를 단다 — 꼴 이름은 lib/temper.js cutTags(아래 표 tags):
#     stand · sit · lie · float(자세 계열) · upright(서거나 앉음) · rest(앉거나 눕거나 기댈 곳) · surface(앞에 엎드릴 곳) · lean(등 · 옆을 기댈 곳)
#     close(얼굴 가까이) · profile(옆모습) · back(돌아보기 · 뒤) · both(두 손이 다 찬 컷) · v(브이 손) · event · busy(사건이 몸을 움직이게 한다)
#     mouth(입이 바쁘다) · quiet(조용히 집중하는 사건) · perp(장난을 거는 쪽) · person(곁에 사람) · crowd(둘레에 사람)
NUMBERED = ('camera', 'stranger', 'familiar', 'any', 'face')
def add(t, s, en, ko, ex, h, **kw):
    n = sum(1 for r in R if r['trait'] == t and r['sit'] == s)
    rid = t + '.' + s + ('.' + str(n + 1) if s in NUMBERED or n else '')
    R.append(dict(trait=t, sit=s, en=en, ko=ko, expr=ex, hands=h, id=rid, **kw))

# 얼굴 행(face — 고개 · 얼굴 · 어깨만, 손 0). 사건이 몸을 움직이는 컷 · 얼굴 가까운 컷 · 돌아보는 컷에서 몸 행이 안 될 때 마지막으로
FACE = {
 'shy': [("her chin has dipped and her eyes slide shyly away, a blush spreading across her cheeks and her shoulders drawn up a little", '고개 숙이고 눈 피함 · 볼 붉음', 'flustered'),
         ("she peeks out from under her lashes with her head ducked low and a small embarrassed smile, her shoulders drawn in", '고개 숙여 눈만 들어 봄', 'soft_smile')],
 'bold': [("her chin is up and her eyes are steady and direct, her shoulders squared, not a trace of hesitation", '턱 들고 똑바로', 'confident'),
          ("she has tossed her head with a wide, cocky grin, her eyebrows raised in a challenge", '고개 휙 · 자신만만한 웃음', 'proud')],
 'calm': [("her face stays perfectly composed, her eyes level and unhurried and her shoulders loose and still", '얼굴 고요 · 어깨 그대로', 'calm'),
          ("she lets out one slow breath through her nose, her brows smooth and her head held level", '숨 한 번 · 눈썹 평평', 'pensive')],
 'cheerful': [("her face lights up with a bright open smile, her eyes creased into happy crescents and her head tipped to one side", '환한 웃음 · 눈이 반달', 'soft_smile'),
              ("she is grinning from ear to ear, her eyebrows high and her shoulders scrunched up with glee", '입이 귀에 걸림 · 어깨 으쓱', 'playful')],
 'haughty': [("her chin is lifted and she looks down her nose from under half-lowered lids, one eyebrow arched", '턱 들고 내려다봄 · 눈썹 아치', 'cold_smile'),
             ("she turns her face slightly aside with her nose in the air, her lips pressed in a thin unimpressed line", '고개 비끼고 코 높이 · 입 꾹', 'unimpressed')],
 'gentle': [("her head is tilted with a soft, warm look, her eyes gentle and her shoulders relaxed and rounded", '고개 기울이고 따뜻한 눈', 'gentle'),
            ("a tender little smile softens her whole face, her brows lifted kindly and her head inclined", '다정한 작은 웃음', 'soft_smile')],
 'mischievous': [("one eyebrow is cocked and a sly lopsided smirk tugs at her mouth, her eyes narrowed with a plan", '눈썹 치켜듦 · 비뚜름한 웃음', 'knowing_smirk'),
                 ("she shoots a sidelong glance with a wicked little grin, her shoulders hitched up gleefully", '옆눈질 · 장난 웃음', 'mischievous')],
 'curious': [("her head is cocked sharply to one side, her eyes wide and bright and her brows raised with interest", '고개 갸웃 · 눈 반짝', 'curious'),
             ("she squints at it with her brows knitted in fascination, her head pushed a little forward", '눈 가늘게 · 고개 내밂', 'candid')],
 'drowsy': [("her eyelids hang heavy and half closed, her head tipped lazily to one side and her shoulders loose", '눈꺼풀 무겁게 · 고개 기울어짐', 'heavy_lidded'),
            ("she is stifling a big yawn, her eyes squeezed shut and watering, her head lolling", '하품 참기 · 눈 질끈', 'sleepy')],
 'fiery': [("her brows are slammed down in a fierce scowl, her jaw set and her nostrils flared", '눈썹 내리꽂고 턱 꽉', 'mildly_annoyed'),
           ("her eyes blaze and her teeth are bared, her shoulders bunched tight with impatience", '눈 이글 · 이 드러냄', 'determined')],
 'aloof': [("her face is cool and blank, her eyes half-lidded and turned slightly away, not a flicker of interest", '무심한 얼굴 · 눈 비낌', 'bored'),
           ("she gives it one flat sideways glance from the corner of her eye, her chin level and her mouth unmoved", '옆눈질 한 번 · 입 그대로', 'unimpressed')],
 'earnest': [("her brows are drawn together in total concentration, her eyes fixed and her lips pressed firmly together", '눈썹 모으고 집중', 'focused'),
             ("she gives one small determined nod, her head lifted and her eyes steady and serious", '작게 끄덕 · 진지한 눈', 'serious')],
}
FACE2 = {
 'glutton': ("her cheeks are round and full as she chews, her eyes half closed with bliss", '오물오물 · 행복한 눈', 'relieved'),
 'elegant': ("she lowers her lashes with a refined little smile, her chin tipped at a graceful angle", '속눈썹 내리고 품위 있는 웃음', 'soft_smile'),
 'defiant': ("her chin juts out and she stares straight back, her brows drawn hard", '턱 내밀고 마주 노려봄', 'determined'),
 'sulky': ("her cheeks are puffed out and her lower lip pushed into a pout, her eyes sliding away", '볼 부풂 · 입 삐죽', 'unimpressed'),
 'nimble': ("her eyes dart quickly to the side, already tracking the next thing, her brows lifted and alert", '눈이 재빨리 다음으로', 'focused'),
 'wary': ("her eyes have narrowed and her chin has pulled back a little, her brows knitted in suspicion", '눈 가늘게 · 턱 당김', 'serious'),
 'bravado': ("she puts on a big confident grin while one eyebrow twitches nervously", '큰소리 웃음 · 눈썹 떨림', 'confident'),
 'frugal': ("her face is plain and content, with only a small modest smile", '수수한 만족 · 작은 웃음', 'calm'),
 'charming': ("her head is tilted right over with a pinched dimple of a smile, her eyes wide and coaxing", '고개 갸웃 · 보조개 웃음', 'playful'),
 'tenacious': ("her jaw is clenched and her eyes locked on, her brows set in stubborn lines", '이 악물고 눈 고정', 'determined'),
 'clumsy': ("she has frozen with her eyes wide and her mouth in a startled little 'o', her brows shot up", '눈 동그랗게 · 입 오', 'surprised'),
 'tidy': ("her brows have pinched in at the mess, her lips pursed in neat disapproval", '어질러진 데 눈살 · 입 오므림', 'mildly_annoyed'),
 'collector': ("her eyes have caught on something small and shiny, lit up with a covetous sparkle", '작고 반짝이는 데 눈 꽂힘', 'curious'),
 'timid': ("her eyes are wide and anxious and her shoulders have crept up toward her ears", '불안한 눈 · 어깨 솟음', 'flustered'),
 'caring': ("her brows are lifted with concern, her head tilted gently as if checking that all is well", '걱정스러운 눈썹 · 고개 기울임', 'gentle'),
}
for k, rows in FACE.items():
    for en, ko, ex in rows: add(k, 'face', en, ko, ex, 0)
for k, (en, ko, ex) in FACE2.items(): add(k, 'face', en, ko, ex, 0)

# 카메라 몸 행(브이 없이 — 렌즈를 보는 컷, 손이 안 비는 컷) — 기질마다 둘
CAM0 = {
 'shy': [("she peeks at the lens over her own raised shoulder, her chin dipped and her cheeks pink", '어깨 너머로 렌즈를 살짝', 'flustered'),
         ("she hides the lower half of her face behind her raised shoulder, only her shy eyes meeting the lens", '어깨로 얼굴 반 가리고 눈만', 'soft_smile')],
 'bold': [("she meets the lens head-on with her chin up and her shoulders squared, wearing a wide confident grin", '렌즈 정면 · 턱 듦 · 활짝', 'confident'),
          ("she tips her head back a little and looks down the lens with a cocky smile, her shoulders thrown back", '고개 살짝 젖히고 거만한 웃음', 'smug')],
 'calm': [("she faces the lens squarely with her shoulders level and her head perfectly straight, utterly composed", '렌즈를 반듯이 · 고요', 'calm'),
          ("she regards the lens with a quiet, level look, her shoulders still and her head unhurried", '조용히 렌즈를 봄', 'serious')],
 'cheerful': [("she beams straight into the lens with her head tipped to one side and her shoulders scrunched up high", '렌즈에 활짝 · 어깨 으쓱', 'amused'),
              ("she laughs straight at the lens with her eyes squeezed into crescents and her shoulders shaking", '렌즈 보며 깔깔', 'laughing')],
 'haughty': [("she lifts her chin and regards the lens down her nose, her face turned a little aside", '턱 들고 렌즈를 내려다봄', 'cold_smile'),
             ("she glances at the lens from the corner of her eye with one eyebrow arched, as if it had to earn her attention", '눈꼬리로 렌즈 · 눈썹 아치', 'unimpressed')],
 'gentle': [("she tilts her head toward the lens with a soft warm smile, her shoulders rounded and relaxed", '렌즈 쪽으로 고개 · 다정한 웃음', 'gentle'),
            ("she gives the lens a soft, fond look with her head inclined, as if greeting an old friend", '오랜 벗 보듯 렌즈를', 'soft_smile')],
 'mischievous': [("she tips her head into the frame with one eye squeezed shut in a wink and the tip of her tongue poking out", '윙크 · 혀 살짝', 'wink'),
                 ("she flashes the lens a sly sideways smirk with one eyebrow cocked, as if sharing a secret", '비밀 나누듯 비뚜름한 웃음', 'knowing_smirk')],
 'curious': [("she peers into the lens with her head cocked and her eyes wide, as if trying to see inside it", '렌즈 속을 들여다보듯', 'curious'),
             ("she has tilted her head almost sideways to study the lens, her brows raised and her eyes bright", '고개 옆으로 꺾고 렌즈 관찰', 'candid')],
 'drowsy': [("she blinks at the lens with heavy, half-closed eyes, her head drooping to one side", '반쯤 감긴 눈으로 렌즈', 'heavy_lidded'),
            ("she gives the lens a slow, sleepy half-smile, her head resting against her own shoulder", '졸린 반웃음 · 고개 어깨에', 'sleepy')],
 'fiery': [("she glares into the lens with her chin thrust forward and her shoulders bunched, as if daring it", '턱 내밀고 렌즈를 노려봄', 'determined'),
           ("she scowls at the lens with her brows slammed down, impatient for the shot to be over", '얼른 찍으라는 듯 찡그림', 'mildly_annoyed')],
 'aloof': [("she gives the lens a cool sideways look over her shoulder, her face turned three-quarters away", '어깨 너머 무심한 옆눈', 'unimpressed'),
           ("she barely glances at the lens, her chin level and her face carefully bored", '렌즈를 겨우 한 번', 'bored')],
 'earnest': [("she looks straight into the lens with her chin level and a small polite smile, her shoulders square", '렌즈를 바로 · 예의 바른 웃음', 'serious'),
             ("she holds very still for the lens with her shoulders squared and her eyes serious and steady", '꼼짝 않고 렌즈를', 'focused')],
}
for k, rows in CAM0.items():
    for en, ko, ex in rows: add(k, 'camera', en, ko, ex, 0)

# 기분 반전 — 몸만 된 행(손이 안 비어도 된다)
GAP0 = {
 'shy': ("for once she is bursting with it: her chin up, her shoulders back and a huge proud grin on her face", '기분 반전 — 턱 들고 활짝 자랑', 'proud'),
 'bold': ("for once she shrinks a little, her shoulders drawn in and her chin ducked, suddenly bashful", '기분 반전 — 움츠리고 수줍음', 'flustered'),
 'calm': ("for once her composure cracks: her eyes fly wide and her shoulders jerk up", '기분 반전 — 눈 휘둥그레 · 어깨 튐', 'surprised'),
 'cheerful': ("for once she is quiet and thoughtful, her shoulders dropped and her eyes lowered", '기분 반전 — 조용히 생각에', 'pensive'),
 'haughty': ("for once her nose comes down: her whole face softens into an unguarded, delighted smile", '기분 반전 — 경계 풀린 환한 웃음', 'amused'),
 'gentle': ("for once she is cross: her brows knitted, her cheeks puffed and her chin set", '기분 반전 — 눈살 · 볼 부풂', 'mildly_annoyed'),
 'mischievous': ("for once she is the one caught out: her shoulders hunched, her eyes wide and guilty", '기분 반전 — 들킨 얼굴', 'flustered'),
 'curious': ("for once she could not care less, her eyes half-lidded and her head turned away", '기분 반전 — 관심 없음', 'bored'),
 'drowsy': ("for once she is wide awake: her eyes wide open, her chin up and her shoulders thrown back", '기분 반전 — 눈 번쩍 · 어깨 폄', 'surprised'),
 'fiery': ("for once she is soft and shy, her shoulders dropped and her cheeks pink", '기분 반전 — 수줍게 볼 붉음', 'soft_smile'),
 'aloof': ("for once she is openly delighted, her face lit up and her shoulders lifted", '기분 반전 — 대놓고 기쁨', 'laughing'),
 'earnest': ("for once she lets go completely: her head tipped back and her shoulders loose with a lazy grin", '기분 반전 — 고개 젖히고 늘어짐', 'relieved'),
}
for k, (en, ko, ex) in GAP0.items(): add(k, 'gap', en, ko, ex, 0, fits=['stranger', 'familiar', 'ev'])

# 장난(ev.prank — 그가 장난을 거는 쪽) — 기질마다 몸만
PRANK = {
 'shy': ("she has ducked her head with her shoulders drawn up, clearly in on it and trying hard not to give herself away", '고개 숙이고 시치미 · 들킬까 조마조마', 'flustered'),
 'bold': ("she owns it completely, her chin up and her shoulders back, as if daring anyone to object", '대놓고 · 턱 들고 어깨 폄', 'confident'),
 'calm': ("she keeps a perfectly straight face with her shoulders level, as if nothing at all is going on", '태연한 얼굴', 'calm'),
 'cheerful': ("she is barely holding in her giggles, her shoulders shaking and her eyes creased", '웃음 참느라 어깨 들썩', 'amused'),
 'haughty': ("she wears a superior little smirk with her chin raised, as if the joke were beneath her", '턱 들고 우쭐한 웃음', 'knowing_smirk'),
 'gentle': ("she has her head tilted with an apologetic little smile, her shoulders hunched sheepishly", '미안한 듯 고개 기울이고 웃음', 'soft_smile'),
 'mischievous': ("her shoulders are hunched up gleefully and her eyes glint, the very picture of guilty delight", '어깨 으쓱 · 눈 반짝', 'mischievous'),
 'curious': ("she has her head cocked to watch how it plays out, her eyes bright with interest", '어떻게 되나 고개 갸웃', 'curious'),
 'drowsy': ("she has joined in half-asleep, her eyelids drooping and her head lolling lazily to one side", '반쯤 졸며 끼어듦', 'heavy_lidded'),
 'fiery': ("she has thrown herself into it with her chin thrust out and her shoulders bunched, all in", '턱 내밀고 몸 던짐', 'determined'),
 'aloof': ("she plays it cool, her face blank and her eyes sliding away, as if she had nothing to do with it", '모른 척 · 눈 돌림', 'bored'),
 'earnest': ("she goes about it with a dead-serious face, her shoulders squared and her brows set", '진지한 얼굴로 장난', 'serious'),
}
for k, (en, ko, ex) in PRANK.items(): add(k, 'ev.prank', en, ko, ex, 0)

# 둘째 기질이 이끄는 행 — 남들 앞 · 익숙한 것마다 손 하나 행 + 몸만 된 행, 사건 하나씩(사람 없이도 되는 것)
SEC = {
 'glutton': {
  'stranger': [("she nibbles the snack in {hand} while she watches the people around her, a crumb on her lip", '군것질하며 구경 · 입가 부스러기', 'amused', 1),
               ("her nose has lifted toward the smell of food nearby, her head turning to follow it and her eyes bright", '음식 냄새 쪽으로 고개', 'curious', 0)],
  'familiar': [("her shoulders are hunched happily over her snacks, her cheeks bulging as she chews", '간식 앞 어깨 으쓱 · 볼 빵빵', 'relieved', 0)],
  # 3판(2026-12-03) — 「첫눈이 먹을 것으로」 는 바쁜 사건에 묻혔다. 얼굴 · 고개 닻으로: 볼 가득(입이 바쁜 사건엔 안 — forbid mouth) · 먹을 것 쪽으로 고개 · 코(사건 컷은 손이 사건 몫이라 손 행은 없다)
  'ev': [("even in the middle of it her cheeks are round and full with a mouthful she has not finished, still chewing", '이 와중에도 볼 가득 우물우물', 'relieved', 0),
         ("her head has turned toward the nearest food even in the middle of it, her nose lifted to the smell and her eyes lit up", '이 와중에도 먹을 것 쪽으로 고개 · 코', 'curious', 0)]},
 'elegant': {
  'stranger': [("{hand} rests lightly at her collarbone with the little finger lifted, her back straight and her chin poised", '쇄골에 손 · 새끼손가락 · 꼿꼿', 'confident', 1),
               ("she holds herself beautifully straight with her chin poised at a graceful angle, her shoulders smooth and low", '곧은 몸 · 우아한 턱', 'calm', 0)],
  'familiar': [("she lifts a teacup by its handle in {hand}, little finger out, her head inclined", '찻잔 손잡이 · 새끼손가락', 'soft_smile', 1),
               ("her neck is long and her shoulders lowered gracefully, every line of her posture poised", '긴 목 · 내린 어깨', 'gentle', 0)],
  'ev': [("she keeps her poise through it, her chin at a graceful angle and her shoulders smooth and low", '흐트러짐 없는 자세', 'calm', 0)]},
 'defiant': {
  'stranger': [("{hand} is planted on her hip with the elbow jutting out, her chin raised, staring back at anyone who looks", '허리에 손 · 턱 들고 마주 봄', 'determined', 1),
               ("she squares her shoulders and juts out her chin, refusing to give the crowd an inch", '어깨 펴고 턱 내밂', 'mildly_annoyed', 0)],
  'familiar': [("she grips her own thing tightly in {hand}, her chin jutted out as if someone might try to take it", '제 것 꽉 · 턱 내밂', 'determined', 1),
               ("her chin juts out and her shoulders are squared over her own things, unwilling to be told how to do it", '어깨 펴고 고집', 'unimpressed', 0)]},
 'sulky': {
  'stranger': [("she tugs her sleeve down hard over her knuckles with {hand}, her cheeks puffed and her eyes sliding away from the crowd", '소매 꾹 · 볼 부풂 · 눈 돌림', 'mildly_annoyed', 1),
               ("she has turned one shoulder to the bustle with her lower lip pushed out, sulking", '어깨 돌리고 입 삐죽', 'unimpressed', 0)],
  'familiar': [("she pokes at her own things with one finger of {hand}, her cheeks puffed out and her lower lip pushed out", '손가락으로 쿡 · 볼 부풂', 'mildly_annoyed', 1),
               ("her chin is sunk low and her lower lip pushed out, sulking over her own things", '턱 묻고 삐죽', 'wistful', 0)],
  'ev': [("her cheeks are puffed and her lower lip pushed out in a pout, even in the middle of it", '이 와중에도 입 삐죽', 'unimpressed', 0)]},
 'nimble': {
  'stranger': [("she flicks a small coin up from {hand} and catches it again without looking, her shoulders light", '동전 튕겨 받기', 'playful', 1),
               ("she is light on her feet, her weight on her toes and her shoulders loose, ready to slip through the crowd", '발끝에 무게 · 가뿐', 'focused', 0)],
  'familiar': [("she spins a small tool across the knuckles of {hand} as she works, her shoulders light and loose", '손등 위로 도구 굴림', 'playful', 1),
               ("her shoulders are light and her head quick, already turning to the next thing before the last is done", '벌써 다음으로 고개', 'focused', 0)]},
 'wary': {
  'stranger': [("she clamps her bag strap tight to her side with {hand}, her eyes flicking across the people around her", '가방끈 꽉 · 눈으로 사람들 훑음', 'serious', 1),
               ("she keeps herself pulled in tight with her chin drawn back, eyeing the crowd from the corner of her eye", '팔꿈치 붙이고 곁눈질', 'pensive', 0)],
  'familiar': [("she keeps {hand} pressed flat over her own things, her eyes darting to the side as if someone might be watching", '제 것 손으로 덮고 눈치', 'serious', 1),
               ("her shoulders are drawn in close around her own things and her chin pulled back, guarded", '어깨로 감싸고 경계', 'pensive', 0)]},
 'bravado': {
  'stranger': [("she flexes {hand} into a fist up by her shoulder for the crowd, her jaw set while her other shoulder creeps up nervously", '주먹 불끈 · 한쪽 어깨는 움찔', 'confident', 1),
               ("she puffs out her chest with her chin high, while her shoulders give a nervous little hitch", '가슴 펴고 턱 · 어깨 움찔', 'proud', 0)],
  'familiar': [("she holds up her own thing in {hand} like a trophy, her chin high, while her smile wobbles a little", '트로피처럼 듦 · 웃음 흔들', 'proud', 1),
               ("she puffs up her chest over her own things, chin high, trying to look far more confident than she feels", '가슴 펴고 허세', 'confident', 0)],
  'ev': [("she puffs up her chest and lifts her chin as if it were all part of the plan, her smile a touch too wide", '다 계획이었다는 듯 가슴 폄', 'confident', 0)]},
 'frugal': {
  'stranger': [("she holds a plain glass of water in {hand}, ignoring the stalls and offers all around her", '맹물 한 잔 · 둘레 유혹 외면', 'calm', 1),
               ("she keeps herself small and plain, her shoulders neat, her eyes passing over the crowd without wanting anything", '수수하게 · 바라는 것 없음', 'pensive', 0)],
  'familiar': [("she takes just one small piece with {hand} and leaves the rest neatly where it was", '하나만 집고 나머지 그대로', 'soft_smile', 1),
               ("her shoulders are settled with quiet contentment, wanting nothing more than what is in front of her", '조용한 만족', 'relieved', 0)],
  'ev': [("she takes it in her stride with a small contented nod, her shoulders settled", '작게 끄덕 · 담담', 'calm', 0)]},
 'charming': {
  'stranger': [("she tilts her head right over with {hand} curled under her chin, giving the crowd a coaxing smile", '고개 갸웃 · 턱 밑 손 · 애교', 'playful', 1),
               ("she tilts her head right over with a pinched dimple of a smile, her shoulders scrunched up cutely", '고개 갸웃 · 보조개 · 어깨 으쓱', 'wink', 0)],
  'familiar': [("she pokes one fingertip of {hand} into her own cheek like a dimple, her head tilted over her own things", '손끝으로 볼 콕 · 고개 갸웃', 'amused', 1),
               ("her head is tilted far to one side and her shoulders scrunched up cutely as she admires her own things", '고개 갸웃 · 어깨 으쓱', 'soft_smile', 0)],
  'ev': [("she tilts her head right over with a sheepish dimpled smile, as if that could fix it", '멋쩍은 보조개 웃음', 'playful', 0)]},
 'tenacious': {
  'stranger': [("she keeps a white-knuckled grip on her bag strap with {hand}, her jaw set, not giving the crowd an inch", '가방끈 하얗게 쥠 · 턱 꽉', 'determined', 1),
               ("her jaw is set and her shoulders braced, holding her place in the crowd", '턱 꽉 · 어깨 버팀', 'serious', 0)],
  'familiar': [("she grips her task white-knuckled in {hand}, her jaw clenched, refusing to put it down", '하얗게 움켜쥠 · 이 악묾', 'determined', 1),
               ("her shoulders are set and her jaw clenched over her task, going at it one more time", '어깨 버티고 한 번 더', 'focused', 0)]},
 'clumsy': {
  'stranger': [("something small is slipping out of {hand} as she turns, her eyes going wide", '돌다가 손에서 미끄러짐', 'surprised', 1),
               ("she has just bumped her shoulder on the nearest thing and winces, off balance for a moment", '어깨 부딪쳐 휘청', 'flustered', 0)],
  'familiar': [("her elbow has just knocked her own things askew and {hand} flies out to catch them", '팔꿈치로 툭 · 손 뻗어 잡음', 'flustered', 1),
               ("she has just tipped her own things over with her shoulder and freezes, wincing", '어깨로 쏟고 얼음', 'surprised', 0)]},
 'tidy': {
  'stranger': [("she smooths a crease out of her clothes with {hand}, her back straight, neat amid the bustle", '옷 주름 펴기 · 반듯', 'calm', 1),
               ("she holds herself neat and straight, her shoulders squared and every fold of her clothes in place", '반듯 · 옷 주름 하나 없이', 'serious', 0)],
  'familiar': [("she straightens one of her own things with {hand} until it sits exactly square", '하나를 반듯이 맞춤', 'focused', 1),
               ("her head is tilted critically over her own things, checking that every one sits perfectly straight", '고개 기울여 줄 맞나 봄', 'serious', 0)],
  'ev': [("her brows pinch at the mess of it, her shoulders drawn up primly", '어질러진 데 눈살', 'mildly_annoyed', 0)]},
 'collector': {
  'stranger': [("she holds a small find up in {hand} to look at it, paying the people around her no mind", '주운 것을 들어 봄', 'curious', 1),
               ("her eyes have caught on something small and shiny nearby, her head turning to follow it", '반짝이는 것 쪽으로 고개', 'candid', 0)],
  'familiar': [("she gazes proudly over her treasures laid out in rows, her head tilted", '줄지은 보물 흐뭇하게', 'proud', 0)],
  'ev': [("her eyes have already found the one small thing worth keeping in all of it", '이 와중에 챙길 것부터', 'curious', 0)]},
 'timid': {
  'stranger': [("she clutches the hem of her top with {hand}, her shoulders crept up, keeping close to the nearest wall", '옷자락 꼭 · 어깨 솟음', 'flustered', 1),
               ("her shoulders have crept up toward her ears and her chin is tucked, making herself small among the crowd", '어깨 솟고 턱 묻음', 'pensive', 0)],
  'familiar': [("she holds her own things close with {hand}, her shoulders hunched as if expecting a fright", '제 것 끌어안고 움츠림', 'flustered', 1),
               ("she hunches small over her own things with her shoulders crept up, peeking around nervously", '움츠려 두리번', 'candid', 0)],
  'ev': [("her eyes are wide and her shoulders have crept up to her ears, bracing for whatever comes next", '눈 크게 · 어깨 솟음', 'flustered', 0)]},
 'caring': {
  'stranger': [("she holds out a spare handkerchief in {hand}, ready to offer it to whoever needs it", '손수건 내밀 준비', 'gentle', 1),
               ("her head is turned to check on the people around her, her brows lifted with concern", '둘레 사람 살피는 고개', 'gentle', 0)],
  'familiar': [("she tends her own things with careful strokes of {hand}, as if looking after something alive", '살아 있는 것 돌보듯 쓰다듬음', 'soft_smile', 1),
               ("she bends close over her own things with a tender, watchful look, as if checking they are all right", '다정하게 살펴봄', 'gentle', 0)],
  'ev': [("she has turned first to whatever needs looking after nearby — a dropped thing, a startled animal, a wobbling cup — her brows lifted with concern", '사람 없으면 둘레 것부터 챙김', 'gentle', 0)]},
}
for k, fams in SEC.items():
    for s, rows in fams.items():
        for en, ko, ex, h in rows: add(k, s, en, ko, ex, h)

# 세계컷 — 든 것을 더 잘게(그릇 · 작은 물건). 「손끝에 대롱」 이 국수 그릇 · 술잔에 붙었다
WORLD2 = {  # 기질: (vessel 쥐는 법, item 쥐는 법) — 3판(2026-12-03 실제 시험 — 「손끝에 대롱」 · 「손바닥에 수평」 이 건배 높이로 올라갔다): 높이 · 자리 낱말로 못 박는다(높이 말이 몸짓 말보다 읽힌다).
 # 4판(2026-12-03 다시 그리기 — sam 유선 잔은 엉덩이 높이로 내려왔는데 거의 안 기울고, city 하노이 국수 그릇은 손바닥에 수평으로 받쳤다): 높이 + 물건이 놓인 꼴(입구가 땅으로 기울었다 · 거꾸로 · 가슴에 납작)을
 #   몸짓 말(loosely · lightly · as if) 대신 적는다. 낱말 상한(sam 칸 꼴 930 · city 1150) 안에서
 'shy': ('pressed against her chest in both hands just below her chin, rim tucked against her collarbone', 'held at chin height in front of her mouth, half hiding her face'),
 'bold': ("thrust out at arm's length toward the viewer at shoulder height, rim tilted toward the viewer in a toast", "thrust out toward the viewer at shoulder height, arm's length"),
 'calm': ('held level at chest height on her flat palm, the surface of the drink perfectly still', 'held upright at waist height in front of her, perfectly still'),
 'cheerful': ("hoisted straight up above her head at full arm's length, rim tipped so a splash flies out", "waved high above her head at full arm's length"),
 'haughty': ('held at shoulder height by its rim, the little finger lifted', 'laid back against her shoulder, pinched at its lower end between two fingertips'),
 'gentle': ('cradled at waist height in both hands', 'held against her heart at chest height'),
 'mischievous': ('tipped toward the viewer at chest height, rim aimed at them, about to splash them', 'held up at chin height, hiding half of her grin'),
 'curious': ('lifted to eye level and tipped toward her face so she can peer inside', "held up at eye level a hand's width from her face, turned sideways"),
 'drowsy': ('dangling at her hip from the slack fingertips of one limp hand, rim tipped toward the ground, its contents about to slop over the edge',
            'dangling at her hip from two slack fingertips of one limp hand, tipped toward the ground, about to slip and drop'),
 'fiery': ('gripped in her fist at shoulder height, about to be slammed down, the drink sloshing over the rim', 'brandished above her head in one fist'),
 'aloof': ('held by its rim against her jutting hip, tipped away from her', 'dangling at her thigh from one loose hand, pointed at the ground'),
 'earnest': ('held upright in both hands at chest height, presented straight toward the viewer', 'held upright in both hands at chest height, its face turned squarely to the viewer'),
}
WORLD2_EN = {  # (기질, 든 것): 도구 행과 다른 글 — 쥐는 법이 같은 말을 하면 꼬리를 뗀다(4판 — 「peers into it, peering at it」)
 ('curious', 'world.vessel'): "standing with her head cocked and her upper body leaning forward, {held}",
}
for k, (gv, gi) in WORLD2.items():
    tool = [r for r in R if r['trait'] == k and r['sit'] == 'world.tool'][0]
    add(k, 'world.vessel', WORLD2_EN.get((k, 'world.vessel'), tool['en']), tool['ko'].split(' · ')[0] + ' · 그릇', tool['expr'], 1, grip=gv)
    add(k, 'world.item', WORLD2_EN.get((k, 'world.item'), tool['en']), tool['ko'].split(' · ')[0] + ' · 작은 물건', tool['expr'], 1, grip=gi)

# 세계컷 고개(2026-12-03 사용자 「세계컷에서는 너무 고개 돌리는건 안될거 같은데. 샌프란시스코 판타지 보면 일상컷이 다 세계컷 고개돌린 이미지를 따라가」 —
# 세계컷은 일상컷의 참고 그림이라 고개 숙임 · 갸웃 · 비낀 눈 · 어깨 너머 보기가 일상컷마다 옮는다. 세계컷 행은 고개를 세우고 얼굴은 보는 이 쪽 — 기질은 몸 · 손 · 쥐는 법 · 얼굴 표정으로)
WORLD_HEAD = [
 ('standing half-turned with her shoulders drawn in', 'standing with her shoulders drawn in and her knees together'),
 (', chin dipped, her eyes sliding sideways away from the viewer', ', her face toward the viewer with a small bashful smile and a faint blush'),
 ('her chin raised and her body turned a little aside', 'her head level and one shoulder turned a little aside'),
 (', chin raised toward the viewer', ', her head level and her bold gaze straight at the viewer'),
 (', looking down at the viewer from the corners of her eyes', ', one brow raised at the viewer'),
 ('and her head tilted a little', 'and a soft smile'),
 ('standing with her head cocked and her upper body leaning forward', 'standing with her upper body leaning forward, eyes wide with interest'),
 (' and her head tilted lazily', ''),
 (' and her head lolling to one side', ''),
 ('her body turned three-quarters away', 'her body turned a little aside'),
 (', looking back at the viewer over it', ', a cool, indifferent look at the viewer'),
 (', peering closely at it', ', looking eagerly at the viewer'),
 (', peering at it', ', looking eagerly at the viewer'),
 (', not looking at it', ', her eyes on the viewer, not on it'),
]
WORLD_HEAD_GRIP = [
 ('lifted close to her face to inspect', 'lifted up in front of her chest, turned to show it off'),
 ('lifted to eye level and tipped toward her face so she can peer inside', 'lifted to chest height and tipped toward the viewer to show what is inside'),
 ("held up at eye level a hand's width from her face, turned sideways", 'held up at shoulder height beside her face, turned sideways'),
 ('held at chin height in front of her mouth, half hiding her face', 'held at chest height in both hands, close against her'),
 # 던져 올린 물건은 눈이 따라가 고개가 든다(2026-12-03 사용자 「세계컷에 아직도 고개 치켜드는게 있는데. 애든버러 스팀펑크 백발로 된 케릭터에」 — 장난기 도구 행)
 ('tossed up mid-air above her palm', 'spun on one fingertip at chest height, her eyes on the viewer'),
 ('flicked up toward the viewer', 'flicked toward the viewer from chest height'),
 ('held up at chin height, hiding half of her grin', 'held up beside her cheek, her sly grin in full view'),
]
for r in R:
    if str(r['sit']).startswith('world'):
        for a, b in WORLD_HEAD: r['en'] = r['en'].replace(a, b)
        for a, b in WORLD_HEAD_GRIP:
            if r.get('grip'): r['grip'] = r['grip'].replace(a, b)
        # 머리 위로 든 것은 눈이 따라가 턱이 든다 — 얼굴은 보는 이 쪽에 남긴다
        if re.search(r'overhead|above her head|up high|raised high', r.get('grip') or '') and 'face toward the viewer' not in r['en']: r['en'] += ', her face still toward the viewer'
        # 사용자 「고개를 들어올리는 것도 있고 황충처럼」 — 턱 들기도 숙이기 · 갸웃과 함께 막는다
        assert not re.search(r'chin (raised|dipped|lifted|tucked)|head (tilted|cocked|lolling|thrown)|eyes sliding|looking (down|back|away)|three-quarters away|peering|tossed up|flicked up', r['en'] + ' ' + (r.get('grip') or '')), r['id']

# 세계컷 기질 가볍게(2026-12-04 사용자 「기질은 세계컷에서 자세랑 표정을 너무 과하게 안넣는게 나을것 같아. 아님 기질 넣기전으로 바꾸거나」 —
# 몸은 그 공방이 기질 전에 쓰던 기본 자세 그대로, 기질은 쥐는 법(허리~가슴 높이 — 던지기 · 머리 위 · 내지르기 · 떨어뜨리기 없이)과 엷은 표정 한마디로만. 처음 뜻(「유장같은 케릭터들은 좀 소심하게 들고」)은 쥐는 법에 남는다)
WORLD_LIGHT_POSE = '{pose}'   # 2026-12-04 「기본서기도 이전 자세로 해줘. 정면보는 포즈말고」 — 몸 자세는 그 공방이 기질 전에 쓰던 기본 자세(lib/temper.js worldPose basePose)
WORLD_LIGHT = {  # 기질: (표정 한마디, 한글, {weapon, tool, empty, vessel, item: (쥐는 법, 한글)})
 'shy': ('a small shy smile', '엷은 수줍은 웃음', {'weapon': ('held close against her chest', '가슴에 끌어안듯'), 'tool': ('held at waist height in both hands', '두 손으로 허리 높이'), 'empty': ('held low and close to her hip', '엉덩이 옆에 낮게'), 'vessel': ('held in both hands at chest height', '두 손으로 가슴 높이'), 'item': ('held at chest height in both hands, close against her', '두 손으로 가슴에 붙여')}),
 'bold': ('a confident smile', '당찬 웃음', {'weapon': ('resting on her shoulder', '어깨에 걸쳐'), 'tool': ('held firmly at her side', '옆구리에 단단히'), 'empty': ('held out at waist height', '허리 높이로 내밀어'), 'vessel': ('raised a little at chest height in a toast', '가슴 높이로 건배하듯'), 'item': ('held firmly at her side', '옆구리에 단단히')}),
 'calm': ('a calm, composed look', '차분한 얼굴', {'weapon': ('held upright at her side', '옆에 곧게'), 'tool': ('held level in front of her waist', '허리 앞에 수평으로'), 'empty': ('held level at waist height', '허리 높이에 수평으로'), 'vessel': ('held level at chest height', '가슴 높이에 수평으로'), 'item': ('held upright at waist height in front of her', '허리 앞에 곧게')}),
 'cheerful': ('a bright smile', '밝은 웃음', {'weapon': ('resting over one shoulder', '한쪽 어깨에 걸쳐'), 'tool': ('held up at shoulder height', '어깨 높이로 들어'), 'empty': ('held up at shoulder height', '어깨 높이로 들어'), 'vessel': ('raised a little at chest height', '가슴 높이로 살짝 들어'), 'item': ('held up at shoulder height', '어깨 높이로 들어')}),
 'haughty': ('a cool, faint smile', '서늘한 엷은 웃음', {'weapon': ('hanging point-down at her side', '끝을 아래로 옆에'), 'tool': ('held loosely at hip height', '엉덩이 높이에 느슨히'), 'empty': ('lifted palm up at chest height', '손바닥에 얹어 가슴 높이'), 'vessel': ('held by its rim at chest height', '가장자리를 잡고 가슴 높이'), 'item': ('held loosely at her side', '옆에 느슨히')}),
 'gentle': ('a soft smile', '부드러운 웃음', {'weapon': ('lowered point-down at her side', '끝을 내려 옆에'), 'tool': ('cradled in both hands at her waist', '두 손으로 허리에 감싸'), 'empty': ('held low toward the viewer, palm up', '손바닥에 얹어 낮게 내밀어'), 'vessel': ('cradled at waist height in both hands', '두 손으로 허리 높이에 감싸'), 'item': ('held against her heart at chest height', '가슴에 대고')}),
 'mischievous': ('a small sly smile', '살짝 장난스러운 웃음', {'weapon': ('held loosely in one hand at waist height', '한 손에 느슨히 허리 높이'), 'tool': ('twirled lightly in her fingers at chest height', '가슴 높이에서 손가락으로 빙글'), 'empty': ('held at chest height between her fingertips', '손끝에 집어 가슴 높이'), 'vessel': ('held at chest height', '가슴 높이로'), 'item': ('held up beside her cheek', '볼 옆에 들어')}),
 'curious': ('eyes bright with interest', '호기심 어린 눈', {'weapon': ('held in front of her chest', '가슴 앞에'), 'tool': ('held up at chest height', '가슴 높이로 들어'), 'empty': ('held up at chest height', '가슴 높이로 들어'), 'vessel': ('held at chest height', '가슴 높이로'), 'item': ('held at chest height, turned a little to show it', '가슴 높이로 살짝 돌려 보여')}),
 'drowsy': ('softly drowsy eyes', '살짝 졸린 눈', {'weapon': ('propped against her shoulder', '어깨에 기대 세워'), 'tool': ('held loosely at her side', '옆에 느슨히'), 'empty': ('held loosely against her thigh', '허벅지 옆에 느슨히'), 'vessel': ('held loosely at her hip', '엉덩이 옆에 느슨히'), 'item': ('held loosely at her side', '옆에 느슨히')}),
 'fiery': ('a determined look', '다부진 얼굴', {'weapon': ('gripped firmly at her side, ready', '옆에 꽉 쥐고 채비'), 'tool': ('gripped firmly in one fist at waist height', '한 주먹에 꽉 허리 높이'), 'empty': ('held in a firm fist at waist height', '꽉 쥔 주먹에 허리 높이'), 'vessel': ('gripped firmly at chest height', '가슴 높이로 꽉'), 'item': ('gripped firmly in one fist at her side', '한 주먹에 꽉 옆에')}),
 'aloof': ('a cool, distant look', '무심한 얼굴', {'weapon': ('resting on her shoulder', '어깨에 걸쳐'), 'tool': ('hanging loosely from one hand at her hip', '한 손에 늘어뜨려 엉덩이 옆'), 'empty': ('held loosely against her thigh', '허벅지 옆에 느슨히'), 'vessel': ('held loosely by its rim at her hip', '가장자리를 느슨히 잡고 엉덩이 옆'), 'item': ('hanging loosely at her side', '옆에 늘어뜨려')}),
 'earnest': ('a serious, attentive look', '진지한 얼굴', {'weapon': ('held upright in front of her in both hands', '두 손으로 앞에 곧게'), 'tool': ('held squarely in front of her chest', '가슴 앞에 반듯이'), 'empty': ('held out level at chest height', '가슴 높이로 반듯이 내밀어'), 'vessel': ('held upright in both hands at chest height', '두 손으로 가슴 높이에 곧게'), 'item': ('held upright in both hands at chest height', '두 손으로 가슴 높이에 곧게')}),
}
for r in R:
    if str(r['sit']).startswith('world.') and r['trait'] in WORLD_LIGHT:
        ex, exko, forms = WORLD_LIGHT[r['trait']]
        grip, gko = forms[r['sit'].split('.')[1]]
        r['en'] = WORLD_LIGHT_POSE + ', {held}, ' + ex
        r['grip'] = grip
        r['ko'] = gko + ' · ' + exko
assert all(r['trait'] in WORLD_LIGHT for r in R if str(r['sit']).startswith('world.')), '세계컷 행은 기본 기질만'

# 표정 고르게(2026-12-03 — 명랑 행이 다 laughing_open 이라 장부 표정이 계획 표정으로 돌아갔다. 장부 열쇠 안에서 흩는다)
EXPR = {
 'cheerful.camera.1': 'laughing', 'cheerful.stranger.1': 'laughing', 'cheerful.ev.festive': 'playful', 'cheerful.any.1': 'soft_smile',
 'cheerful.any.2': 'laughing', 'cheerful.world.empty': 'playful', 'cheerful.familiar.1': 'soft_smile',
 'drowsy.familiar.1': 'heavy_lidded', 'drowsy.ev.festive': 'heavy_lidded', 'drowsy.any.1': 'heavy_lidded', 'drowsy.ev.encounter': 'candid',
 'bold.ev.festive': 'proud', 'bold.any.1': 'proud', 'mischievous.any.1': 'knowing_smirk', 'haughty.any.2': 'smug',
 'aloof.any.1': 'unimpressed', 'earnest.any.1': 'serious', 'calm.any.1': 'serious', 'fiery.any.1': 'mildly_annoyed', 'gentle.any.1': 'gentle',
}
for r in R:
    if r['id'] in EXPR: r['expr'] = EXPR[r['id']]

# 사람이 있어야 되는 행 · 사람 없는 변형(caring 사건 · 옆 사람) — 아래 needs/forbid 가 가른다
GAP_FITS = ['stranger', 'familiar', 'ev']
for r in R:
    if r['sit'] == 'gap': r['fits'] = GAP_FITS

# 꼴 붙이기 — 글에서 읽고(아래 정규식) 몇은 손으로 고친다
import re
RX = {
 'big': r"\bslump|\bslouch|\bdraped|thrown (?:her )?head back|head thrown back|thrown her head back|head tipped back|tips? her head back|sways?\b|swaying|\brock(?:s|ing)\b|bounc|\bswing|\bswung|leans? (?:way|far|right|so far|her whole|back)|leaning (?:her )?whole|whole upper body|whole body|whole weight|from the waist|\bbow(?:s|ed)?\b|stagger|lurch|sprung|\bhop\b|shrunk back|shrinks? back|\bflops?\b|stretch|arched|\bspun\b|jerked her whole|jolted|\blunge|turned (?:her )?(?:body|back)|turned half away|turns? half away|curls small|hunches close|hunches small|cranes? forward|pushed right up|dug in|leans? (?:in|over|toward|into)|leaned|bends? (?:close|right down|toward)|bent (?:toward|a little toward)|thrust (?:her )?(?:head|chest)|off balance|her body angled|body (?:turned|angled|stays turned)",
 'mouth': r"yawn|\blaugh|tongue|\bgrin|shout|mouth open|open mouth|pastry|fork|cheeks? (?:puffed|bulging)|puffed out|lower lip|\bpout|bared|teeth|\bchews?\b|mouth in a|over her mouth|to her mouth|by her mouth|giggle|\bhumming",
 'loud': r"\blaugh|thrown (?:her )?head back|head thrown back|shout|cheer|bounc|\bswing|punching|flung|waving|wave\b|giggle|\bjoined right in|whole body moving",
 'person': r"\bthe person\b|person beside|their arm|their space|handshake|\bkissed\b",
 'person_weak': r"\bthem\b|\btheir\b|\bthey\b|the other side|\bthe others\b",
 'crowd': r"\bonlookers\b|\bcrowd\b|\bpeople\b|\bthe bustle\b|stalls and offers|\bsomeone\b(?! might)",
 'rest': r"propped under her cheek|props? her chin|chin on \{hand\}|leans her head on \{hand\}|cheek rests on her own forearm|head still resting on her other hand|propped her chin",
 'surface': r"slumps? half across|draped half across|cheek resting on them|cheek on her folded arms",
 'lean': r"against the nearest (?:support|post)|against the wall|shoulder against",
 'upright': r"back (?:perfectly |very )?straight|\bbow|squares? up|squared (?:up|her shoulders to)|drawn herself up|draws herself up|chest (?:out|pushed)|puffs? (?:out|up) her chest|at attention|heels|slouch|whole weight|from the waist|holds herself|stands?\b|standing",
 'stand': r"\bstep|(?<!in her )\bstride|plants? her feet|plant(?:s|ed)? herself|\bkick|shoves her way|\bhop\b|stagger|lurch|sprung|light on her feet|on her toes|heels dug|spun toward|spun around|jumped",
 'below': r"arm's length|\bhip\b|waistband|knees|\bfeet\b|\blegs\b|\btoes\b|\bheels\b|thumbs hooked|at her sides\b",
 'victim': r"away from it|back from it|clear of it|shrunk back|turned half away from it|ducked half behind|frozen with",
 'v': r"V sign",
 'face_to_lens': r"faces the lens squarely|meets the lens head-on|straight into the lens|straight at the lens|looks straight into the lens",
 # 어깨를 얼굴 앞으로(2026-12-03 사용자 「셀레늄 스팀펑크일상1번은 어깨랑 얼굴이랑 팔이 엉켜서 이상하게 나왔어」 — 「어깨로 얼굴 아래 반 가리기」 + 손 「볼에 손끝」) — 손이 얼굴에 가는 컷(face_hand)엔 안
 'shoulder_face': r"behind her (?:own )?(?:raised )?shoulder|over her (?:own )?(?:raised )?shoulder|turned her shoulder toward them like a shield|shoulder hunched up as if hiding|head resting against her (?:own )?shoulder",
}
OVR = {  # id: (더할 needs, 더할 forbid) — 정규식이 못 잡는 것
 'drowsy.familiar.1': (['surface'], []),
 'drowsy.camera.1': (['rest'], []),
 'cheerful.stranger.2': (['upright'], []),
 'gentle.ev.festive': (['person'], []),
 'earnest.ev.festive': (['crowd'], []),
 'caring.ev': (['person'], []),
 'drowsy.familiar.2': ([], ['close']),
 'drowsy.ev.wonder': ([], ['busy']),
 'drowsy.ev.challenge': ([], ['busy']),
 'mischievous.familiar.1': ([], ['close', 'busy']),
 'glutton.ev': ([], ['mouth']),
 # 3판(2026-12-03 — 캐릭터만의 컷이 담요를 들고만 있는데 「as she works, humming」) — 하는 일을 전제하는 행은 소품을 쓰는 컷(work — 소품 동작이 들기만이 아닌 것)에서만
 'cheerful.familiar.1': (['work'], []), 'cheerful.familiar.2': (['work'], []), 'shy.familiar.2': (['work'], []), 'bold.familiar.2': (['work'], []),
 'calm.familiar.1': (['work'], []), 'mischievous.familiar.2': (['work'], []), 'fiery.familiar.1': (['work'], []), 'aloof.familiar.1': (['work'], []),
 'earnest.familiar.1': (['work'], []), 'nimble.familiar.1': (['work'], []), 'tenacious.familiar.1': (['work'], []), 'tenacious.familiar.2': (['work'], []),
}
TAGKEYS = ['big', 'mouth', 'loud', 'person', 'person_weak', 'crowd', 'rest', 'surface', 'lean', 'upright', 'stand', 'below', 'victim', 'v', 'face_to_lens', 'shoulder_face']
for r in R:
    s = r['sit']
    if s.startswith('world.') or s == 'accent': continue
    en = r['en']; m = {k: bool(re.search(RX[k], en)) for k in TAGKEYS}
    if m['person_weak'] and re.search(r"her own things|her task|over them|judging them|admire|on them\b|treasures", en): m['person_weak'] = False   # 「them」 이 제 물건
    needs, forbid = [], []
    if m['big']: forbid += ['busy', 'close', 'back', 'profile']
    if m['mouth']: forbid += ['mouth']
    if m['loud']: forbid += ['quiet']
    if s != 'camera':   # 사람 — 곁에 닿는 사람(person) · 둘레 사람(crowd · 「someone just out of frame」) · 「them」 은 둘레 말이 없을 때만 곁 사람
        if m['person']: needs += ['person']
        elif m['crowd']: needs += ['crowd']
        elif m['person_weak']: needs += ['person']
    if m['surface']: needs += ['surface']
    elif m['rest']: needs += ['rest']
    if m['lean']: needs += ['lean']
    if m['stand']: needs += ['stand']
    elif m['upright']: needs += ['upright']
    if m['below']: forbid += ['close']
    if m['victim']: forbid += ['perp']
    if m['v'] and s == 'camera': needs += ['v']
    if m['face_to_lens']: forbid += ['back', 'profile']
    if m['shoulder_face'] and 'hand' not in (r.get('replaces') or []): forbid += ['face_hand']
    a, b = OVR.get(r['id'], ([], []))
    needs = [x for i, x in enumerate(needs + a) if x not in (needs + a)[:i]]
    forbid = [x for i, x in enumerate(forbid + b) if x not in (forbid + b)[:i]]
    if needs: r['needs'] = needs
    if forbid: r['forbid'] = forbid

for r in R:
    s = r['sit']
    if s.startswith('world.'): r['replaces'] = ['pose', 'hand', 'expr']
    elif s == 'accent': r['replaces'] = ['hand']
    else: r['replaces'] = (['hand'] if r['hands'] else []) + ['gaze', 'expr']
ids = [r['id'] for r in R]
assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]

# 4판(2026-12-03 다시 그리기 — city 하노이 「Prop: … a warming ring glowing softly beneath it」 가 그릇을 손바닥 위 수평으로 붙들었다):
#   세계컷 기질 쥐는 법이 들어가면 그 공방의 든 것 줄(Prop · SIGNATURE ITEM)에서 받침 · 수평 말을 뺀다(lib/temper.js stripProp — 뺀 자리 구두점만 고른다)
STRIP_PROP = [
 r",?\s*(?:a|an|the|its)\s+(?:[\w-]+\s+){0,2}(?:ring|stand|base|saucer|tray|plate|coaster|warmer|burner|brazier|cradle|dish|trivet)\s+(?:[\w-]+\s+){0,3}(?:beneath|under|underneath|below)\s+it\b",
 r",?\s*(?:resting|sitting|set|balanced|balancing|cupped|held|perched|poised|lying|laid)\s+(?:flat\s+|level\s+|lightly\s+|carefully\s+)?(?:on|in|upon|across)\s+(?:her|one)\s+(?:flat\s+|open\s+|upturned\s+|raised\s+|wet\s+|cupped\s+|outstretched\s+)?(?:palms?|fingertips|hands?|hip|forearm)\b",
 r"\b(?:carefully|gingerly|steadily|delicately)\s+(?=(?:holding|holds|held|carrying|carries|carried|balancing|balances|cradling|cradles|supporting|supports)\b)",
 r",?\s*(?:held|carried|kept)\s+(?:perfectly\s+|carefully\s+)?level\b(?:\s+(?:in|on)\s+(?:both hands|her (?:palms?|hands?)))?",
 r"\s+(?:in|on)\s+her\s+(?:open\s+|flat\s+|upturned\s+|wet\s+)?palm\b",
]
# 4판 — sam 유선 FACE 줄 「a cool, unhurried gaze with eyes fully open」 이 졸린 기질과 싸웠다. 반응이 눈에 기대는 기질(졸린 — 무거운 눈꺼풀 · 수줍은 — 내리깐 눈 · 시크 — 돌린 눈)이면
#   세계컷 얼굴 줄(strip_face_lines 로 시작하는 줄)에서 어긋나는 눈 말을 뺀다(lib/temper.js worldFace). 「bright eyes」 는 「eyes」 로(뒤 눈 모양 말은 둔다)
FACE_OPEN = [
 r"\s+with (?:her\s+)?eyes (?:fully|wide) open\b",
 r",?\s*(?:her\s+)?eyes (?:fully|wide) open\b",
 r"\b(?:wide-open|wide open)\s+(?=eyes\b)",
 r"\b(?:bright|clear)(?:,\s*|\s+)(?=(?:[a-z-]+\s+)?eyes\b)",
 r",?\s*bright-eyed\b",
]
FACE_IRIS = [r",?\s*fully open with the (?:whole )?iris (?:clearly )?visible,?\s*not squinting"]   # 봉황 · 여우 · 홑꺼풀 눈 꼬리(가늘게 뜨지 않게) — 졸린 · 수줍은 눈만 뺀다
FACE_DIRECT = [r"\s*—\s*a direct, steady gaze\b", r",?\s*(?:a\s+)?direct,? steady gaze\b"]
STRIP_FACE = {'drowsy': FACE_IRIS + FACE_OPEN, 'shy': FACE_IRIS + FACE_OPEN + FACE_DIRECT, 'aloof': FACE_OPEN + FACE_DIRECT}

TABLE = {
 'version': 2,
 'note': (
  "기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」). pkm · sam · element · city 네 공방이 글자 하나 다르지 않은 사본을 쓴다(엔진 lib/temper.js 도 같다) — 한 곳에서 고치면 넷 다 고친다. "
  "캐릭터마다 기질 둘(base 기본 + second 둘째 — data/temper-cast.json { <계획기 캐릭터 id>: { base, second, src } }), 컷마다 그 둘에 맞는 반응 하나가 손 · 시선 · 표정 줄(세계컷은 자세 · 쥐는 법)을 대신한다(REACTION 줄 — 덧붙이면 고정 줄에 졌다). "
  "꼴: base · second = { 열쇠: { ko, word(지시문 낱말), photo(사진 속 뜻) } } — second 에는 base 열쇠(자기 base 말고)도 온다. families = { 자리: { ko, kinds?(사건 종류 — 표 event_kinds 열쇠) } } — camera(브이 손이 있는 컷) · stranger(남들 앞) · familiar(자기 소품 · 취미 · 집) · ev.<갈래>(사건 열다섯 종류를 다섯 갈래로) · world.<든 것>(세계컷 weapon · tool · empty). "
  "lead = 이끄는 쪽 무게(base 기본 0.7 · camera 0.5 · 남들 앞과 base_events 갈래는 base 쪽 +to_base · familiar 와 그 캐릭터 사건은 second 쪽 +to_second · gap 기분 반전 · accent 둘째 덧손). hands.v · hands.idle = 반응이 대신할 수 있는 손 줄(브이 · 빈손). places = 장소 종류(표 has 의 k_*)로 자리 가르기. "
  "lines = 지시문 줄 틀({en} · {side} · {base} · {second}). strip = 반응이 있을 때 사건 글에서 빼는 기질 말(정규식, 대소문자 무시 — 앞 구분 기호까지). "
  "rows = [{ id, trait, sit(자리 · accent · gap · ev = 사건 다섯 갈래 다 · any = stranger · familiar · 사건 어디나 — 그 자리 행을 다 쓴 뒤), en(한 줄 — {hand} 반응이 쓰는 손 · {other} 다른 손), ko, expr(표정 장부 열쇠 — 공방 표 expressions), hands(쓰는 손 수 — 0 이면 몸만: 상체 · 어깨 · 고개, 발은 안 쓴다. 사건 컷은 0 만), replaces(hand · gaze · expr · pose), keepV?(브이 그대로), grip?(세계컷 — 든 것을 쥐는 법), fits?(gap 이 쓰이는 자리) }]. "
  "규칙: 기질은 몸으로(자세 · 팔다리 · 큰 동작), 둘째는 소품 또는 따로 된 손 하나로. 시선 · 미세 표정만으로 된 반응은 광택 화풍의 기본 얼굴에 묻힌다 — 큰 동작으로. 한 줄에 but · yet 을 쓰지 않는다(뒤가 사라진다). 브이는 두 손가락이 분명히 선다(two fingers clearly up). "
  "2판(2026-12-03 실제 묶음 시험 — 사용자 「응 고쳐주고」): 행의 needs · forbid(컷의 꼴 — lib/temper.js cutTags, 아래 tags 가 가른다: stand · sit · lie · float · upright · rest · surface · lean · close · profile · back · both · v · event · busy · mouth · quiet · perp · person · crowd)로 자세 · 받침 · 손 · 사람과 부딪히는 행은 안 고른다. "
  "sit 에 face(고개 · 얼굴 · 어깨만 — 몸 행이 다 막힐 때 마지막) · ev.prank(장난을 거는 쪽) · world.vessel(잔 · 그릇 · 먹을 것) · world.item(부채 · 두루마리 · 꽃 같은 작은 물건)이 더해졌다. "
  "rate.casual = 일상컷 가운데 반응을 받는 몫(씨앗으로 정한다 — 안 받는 컷은 reaction: null · reactionWhy, 표정 · 시선 줄 그대로), rate.by_situation = 자리마다 따로(비우면 casual). "
  "event_rules = 사건 종류보다 먼저 보는 갈래 규칙(날씨 사고 → 실수). held = 세계컷 든 것 가르기(무기는 공방이 먼저). strip_scene = Scene note 에서 빼는 말, strip_gaze = 눈을 감는 반응일 때 사건 글에서 빼는 시선 말. lines.event_face = 반응이 있을 때 ACTION 줄에서 빼는 표정 말. "
  "3판(2026-12-03 다시 그리기 시험 — 사용자 「응 고쳐주고」): strip · strip_gaze 는 남의 말(「the people … are staring at her」)을 안 빼고, 뺀 자리의 끊긴 꼬리(「and she is」 · 「, then」)는 엔진이 마디째 고른다(정규식의 \\u0001 은 뺀 자리 표시). "
  "world.vessel · world.item(과 흐릿하던 도구 몇) 쥐는 법은 높이 · 자리 낱말로, held.placed = 든 것 글이 손 자리를 스스로 정하면 쥐는 법을 안 붙인다. tags.hold_use = 들기만 하는 소품 동작(아니면 work — 「as she works」 행은 needs work). "
  "4판(2026-12-03 다시 그리기 — 사용자 「그렇게 해줘」): 세계컷 쥐는 법은 높이 + 물건이 놓인 꼴(입구가 땅으로 · 가슴에 납작 · 어깨에 눕힘)로, 몸짓 말(loosely · lightly · as if)은 안 쓴다. "
  "strip_prop = 기질 쥐는 법이 들어간 세계컷의 든 것 줄(Prop · SIGNATURE ITEM)에서 빼는 받침 · 수평 말, strip_face = { 기질: [정규식] } 눈에 기대는 기질의 세계컷 얼굴 줄(strip_face_lines 로 시작)에서 빼는 눈 말."),
 'base': {k: {'ko': ko, 'word': w, 'photo': p} for k, ko, w, p in BASE},
 'second': {k: {'ko': ko, 'word': w, 'photo': p} for k, ko, w, p in SECOND},
 'families': FAMILIES,
 'lead': {'base': 0.7, 'camera': 0.5, 'to_base': 0.2, 'to_second': 0.3, 'base_events': ['ev.mishap', 'ev.encounter'], 'gap': round(1 / 12, 4), 'accent': 0.5},
 'rate': {'casual': 0.7, 'by_situation': {}, 'why': "2026-12-03 사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」 — 자리마다 따로(by_situation)는 쓰지 않는다"},
 'tags': {
  'families': {'stand': ['stand', 'walk'], 'sit': ['sit', 'low'], 'lie': ['lie'], 'float': ['swim', 'float']},
  'surface': ['sit_lean', 'lean_counter', 'lean_rail', 'lie_front', 'float_front', 'chair_straddle'],
  'lean': ['lean_wall', 'lean_rail', 'lean_counter', 'lean_vehicle', 'doorway_lean', 'sit_lean', 'recline'],
  'lean_supports': ['back_wall', 'back_seat', 'back_vehicle', 'back_lounger'],
  'close': ['face_close', 'detail'],
  'hold_use': r"^(?:holds?|carries|rests|hugs|clutches|dangles|cradles|lays a fingertip|tucks|slings|leans lightly|balances|wraps both hands around|grips the front rope|floats sitting|brings|offers|shows|presents|waves|twirls)\b",
  'busy': r"\b(?:dash|run|runs|running|race|racing|chas|jump|leap|duck|spin|spun|swing|swung|throw|threw|thrown|catch|caught|grab|lift|rais|hold|holding|held|wrestl|pull|push|carr|reach|climb|wav|dodg|sew|stitch|thread|knit|juggl|balanc|scrambl|sprint|hurr|stumbl|slip|trip|letting|releas|spread|open over|tug|yank|squeez|pour|stir|chop|mend|fix|wip|scrub|sweep|paddl|row|pedal|steer)\w*",
  'mouth': r"between her (?:lips|teeth)|in her mouth|her mouth (?:full|stuffed)|\bsipp|\bblowing|\bbiting|\bchewing|whistl|\beating|\bdrinking|\blicking|\btasting|mouthful|\bsinging",
  'quiet': r"\b(?:needle|thread|stitch|sew|knit|embroider|paint|ink|calligraph|glue|carv|whittl|focus|concentrat|careful|delicate|tiny|quiet|still|hush|silent|asleep|sleep|reading|writing|tuning|mending|fixing)\w*",
  'person': r"\b(?:someone|somebody|people|person|crowd|friend|friends|stranger|strangers|child|children|kid|kids|vendor|vendors|guest|guests|customer|customers|passers-by|passersby|onlookers|audience|neighbou?rs?|staff|clerk|waiter|waitress|soldiers?|merchant|villagers?|dancers?|players?|partner|companion|rival|opponent|family|elder|monk|boy|girl|man|woman|men|women|couple|group|team|teammates?|classmates?|shopkeeper|stallholder|grandmother|grandfather|baby|he|his|him|they|them|their|others|everyone)\b",
  'crowd': r"\b(?:people|crowds?|onlookers|audience|spectators|passers-?by|bustle|stalls?|everyone|strangers|customers|vendors|guests|the others|whole table|whole room|market|festival|parade|fair)\b",
  'victim': r"\b(?:on her|at her|behind her|her back|startl|surpris|sneak(?:s|ed|ing)? up)\b|pranked|played on her"
 },
 'event_rules': [
  {'family': 'ev.mishap', 'kinds': ['prank'], 'rx': r"\b(?:on her|at her|behind her|her back|to scare her|startl|surpris|sneak(?:s|ed|ing)? up on)\b|pranked|played on her|bumped hers|jolted her"},
  {'family': 'ev.mishap', 'kinds': ['weather'], 'rx': r"\b(?:flip|inside out|blown|blows? (?:off|away)|snatch|whip|soak|drench|splash|tangl|slip|tumbl|stuck|knock|torn|tear|rip|tug|yank|lost|gust|drip|puddle|sopping)\w*"}
 ],
 'held': {
  'vessel': r"\b(?:cups?|bowls?|goblets?|chalices?|jars?|teapots?|teacups?|pots?|flasks?|gourds?|bottles?|wine|tea|plates?|dish|dishes|glass|glasses|mugs?|tumblers?|ladles?|noodles?|soup|broth|buns?|cakes?|skewers?|dumplings?|food|drinks?|carafes?|pitchers?|ewers?|tankards?|beakers?|cocktail|coffee|latte|ramen|pho)\b",
  'item': r"\b(?:fans?|scrolls?|flowers?|blossoms?|bouquets?|books?|letters?|seals?|pipes?|flutes?|zithers?|guqin|lutes?|pipa|instruments?|mirrors?|combs?|hairpins?|parasols?|umbrellas?|ribbons?|lanterns?|feathers?|bells?|cards?|maps?|compass|charms?|amulets?|beads|pendants?|necklaces?|lockets?|tokens?|coins?|tickets?|cameras?|phones?|crystals?|orbs?|gems?|stones?|shells?|leaf|leaves|branch(?:es)?|lotus(?:es)?|lil(?:y|ies)|roses?|peon(?:y|ies)|orchids?|chrysanthemums?|camellias?|sprigs?|brush(?:es)?|quills?|pens?|dice|chess|go stones|puppets?|dolls?|toys?|kites?)\b",
  'nouns': {'weapon': 'her weapon', 'tool': 'her tool', 'vessel': 'her {word}', 'item': 'her {word}', 'empty': 'her open hand'},
  'placed': r"\b(?:held (?:up|high|aloft|overhead)|raised (?:palm|hand|torch|high|overhead)|lifted high|(?:resting|propped|slung|balanced) (?:on|over|across) her shoulders?|over her shoulder|hung (?:at|from) her (?:belt|hip|waist|side)|at her belt)\b"
 },
 'hands': {'v': ['v_sign', 'v_side', 'gyaru_peace', 'v_eye'], 'idle': ['natural', 'down', 'hip', 'pocket', 'lap', 'chest_hand'],
           'face': ['cheek', 'shush', 'hair_tuck', 'chin_table', 'chin_rail', 'chin_knee', 'chin_both', 'v_sign', 'v_side', 'gyaru_peace', 'v_eye', 'wave', 'hair_lift_both', 'backrest_both']},
 'places': {'familiar': ['k_private', 'k_nature'], 'stranger': ['k_public', 'k_street', 'k_stage', 'k_vehicle', 'k_water', 'k_work', 'k_kids']},
 'lines': {
  'reaction': 'REACTION: {en}.',
  'arm': 'Her {side} arm is one unbroken arm from shoulder to hand, its forearm never hidden by a sleeve, bow or ornament.',
  'arm_both': 'Each arm is one unbroken arm from shoulder to hand, its forearm never hidden by a sleeve, bow or ornament.',
  'guard': 'Her face shape and features stay exactly as in the attached image.',
  'pair': 'Temperament: {base}, with a streak of {second} — show it through one clear body action (posture, a big move or what her hands do), not only her face.',
  'world': '{en}; motion, effects and setting may be dramatic while her design stays readable.',
  'event_face': ' Her face shows what the event makes her feel.'
 },
 'strip': [
  r"\s*—\s*she is blinking hard behind one raised hand",
  r",?\s*with a (?:squeak|yelp|gasp|start)\b",
  r",?\s*clutching her skirts?",
  r",?\s+in (?:surprise|delight)\b",
  r"\s+with pink cheeks\b",
  r",?\s*(?:her\s+)?cheeks (?:pink|flushed)\b",
  r"(?:,|\s—)?\s*(?:then\s+)?holding back a smile\b",
  r"\s*(?:and\s+)?pressing a hand over her mouth to hold back a smile",
  r"\s+to hold back a smile",
  r",?\s*(?:(?:biting|holding) back|fighting(?: back)?) an? (?:smile|grin|laugh)\b",
  r"\s+into an?\s+(?:[a-z-]+\s+){0,2}(?:smile|grin)\b",
  r"(?<=\bwith )an?\s+(?:[a-z-]+,?\s+){0,3}(?:smile|grin) and\s+",
  r",?\s*(?:and\s+)?(?:with\s+)?an?\s+(?:[a-z-]+,?\s+){0,3}(?:smile|grin)\b(?:\s+(?:at the corner of her mouth|aimed at [^,.;—\u0001]+|as she [^,.;—\u0001]+|starting|forming|spreading|breaking through|catching up(?: a moment later)?|tugging at her (?:mouth|lips)))?",
  r",?\s*(?:her\s+)?eyes widening(?: a little)? at [^,.;—\u0001]+",
  r",?\s*(?:her\s+)?eyes (?:half )?lowered(?: at the relief| against the light)?(?=[\s\u0001]*(?:[,.;]|$|—))",
  r",?\s*(?:her\s+)?eyes sliding sideways",
  r",?\s*with a grin\b",
  r",?\s*(?:and\s+)?(?:she is\s+)?(?:smiling|grinning|beaming)(?:\s+(?:sheepishly|shyly|softly|proudly|quietly|warmly|mildly|stiffly))?(?:\s+(?:at herself|at it|at them|back))?(?=[\s\u0001]*(?:[,.;]|$|—))",
  r",?\s*(?:her\s+)?eyes (?:wide|widening(?: a little)?|shining)(?=[\s\u0001]*(?:[,.;]|$|—))",
  r",?\s*(?:she is\s+)?(?:delighted|flustered|startled|wide-eyed|triumphant|sheepish|amazed(?: at herself)?)(?=[\s\u0001]*(?:[,.;]|$|—))",
  r"^embarrassed,\s*",
  r"\bshy\s+(?=little\b)",
  r",?\s*(?:not quite|without quite|too shy to be) meeting (?:their|his|her|anyone's) eyes",
  r",?\s*(?:and\s+)?(?:with\s+)?the corners? of her mouth (?:lifting|twitching|curling|tugging)(?:\s+up(?:ward)?)?",
  r",?\s*ducking back(?:,\s*blinking)?",
  r",?\s*(?:and\s+)?blinking(?: hard| fast| rapidly)?(?=[\s\u0001]*(?:[,.;]|$|—))",
  r"\s+(?:happily|cheerfully|gleefully|merrily|shyly|sheepishly|nervously|excitedly|playfully|giddily|proudly|bashfully|lazily|sleepily|dreamily|eagerly|delightedly)\b",
  r",?\s*(?:laughing|giggling|beaming|blushing)(?:\s+(?:at herself|at it|at them|softly|quietly))?(?=[\s\u0001]*(?:[,.;]|$|—))",
 ],
 'strip_scene': [
  r"\s+(?:happily|cheerfully|gleefully|merrily|shyly|sheepishly|nervously|excitedly|playfully|giddily|proudly|bashfully|lazily|sleepily|dreamily|eagerly|delightedly|warmly)\b",
  r",?\s*(?:and\s+)?(?:with\s+)?an?\s+(?:[a-z-]+,?\s+){0,3}(?:smile|grin|laugh)\b",
  r",?\s*(?:smiling|grinning|beaming|laughing|giggling|blushing)(?:\s+(?:to herself|at it|softly|quietly|warmly))?(?=[\s\u0001]*(?:[,.;]|$|—))",
 ],
 'strip_gaze_when': r"eyelids|eyes (?:half )?closed|eyes squeezed shut|half-closed eyes|eyes shut|asleep|dozing",
 'strip_gaze': [
  r",?\s*(?:she is\s+)?(?:staring|gazing|looking|peering|glancing)(?:\s+(?:up|down|over|back|straight|hard))?\s+(?:at|into|toward|towards|after)\s+(?:(?!\s(?:and|while|but)\s+(?:she|he|they|it|everyone|someone|nobody)\b)[^,.;—\u0001])+",
  r",?\s*(?:with\s+)?(?:her\s+)?(?:eyes|gaze)\s+(?:on|fixed on|locked on|following|glued to)\s+(?:(?!\s(?:and|while|but)\s+(?:she|he|they|it|everyone|someone|nobody)\b)[^,.;—\u0001])+",
  r",?\s*(?:her\s+)?eyes (?:wide|widening|shining)(?=[\s\u0001]*(?:[,.;]|$|—))",
 ],
 'strip_prop': STRIP_PROP,
 'strip_face_lines': r"^(?:FACE\b|Face\b|Her:|IMPRESSION\b|Impression\b)",
 'strip_face': STRIP_FACE,
 'rows': R,
}

# 쓰기 — 행은 한 줄씩(읽기 · diff 쉽게)
def dump(o):
    head = {k: v for k, v in o.items() if k != 'rows'}
    s = json.dumps(head, ensure_ascii=False, indent=1)
    rows = ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in o['rows'])
    return s[:-2] + ',\n "rows": [\n' + rows + '\n ]\n}\n'
open(OUT, 'w', encoding='utf-8').write(dump(TABLE))
json.loads(open(OUT, encoding='utf-8').read())
from collections import Counter
print(len(R), 'rows', dict(Counter(r['sit'] for r in R)))
