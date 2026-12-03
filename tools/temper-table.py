# 기질 표 data/temper.json 을 짓는다 — 네 공방 같은 사본(pkm 에서 먼저). python3 tools/temper-table.py data/temper.json
import json, sys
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
 'ev.encounter': {'ko': '사건 — 만남 · 설렘 · 장난', 'kinds': ['encounter', 'romance', 'prank']},
 'ev.festive': {'ko': '사건 — 축제 · 축하 · 계절', 'kinds': ['festival', 'celebration', 'seasonal']},
 'ev.challenge': {'ko': '사건 — 승부 · 서두름 · 일', 'kinds': ['challenge', 'rush', 'work_moment']},
 'ev.wonder': {'ko': '사건 — 날씨 · 발견 · 고요', 'kinds': ['weather', 'discovery', 'stillness']},
 'world.weapon': {'ko': '세계컷 — 무기를 든 손'},
 'world.tool': {'ko': '세계컷 — 도구를 든 손'},
 'world.empty': {'ko': '세계컷 — 빈손 · 손에서 나는 힘'},
}
EV = ['ev.mishap', 'ev.encounter', 'ev.festive', 'ev.challenge', 'ev.wonder']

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
row('shy', 'world.tool', "standing half-turned with her shoulders drawn in, {held}, chin dipped, her eyes sliding sideways away from the viewer", '반쯤 돌아 도구를 내미는 듯', 'soft_smile', 1, grip='held a little low and tilted forward toward the viewer as if half-offering it')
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
row('haughty', 'world.weapon', "standing tall with her chin raised and her body turned a little aside, {held}, looking down at the viewer from the corners of her eyes", '턱 들고 비스듬히 · 무기를 가볍게 늘어뜨림', 'cold_smile', 1, grip='held lightly and low at her side')
row('haughty', 'world.tool', "standing tall with her chin raised and her body turned a little aside, {held}, as if bored of it", '턱 들고 도구를 옆으로 심드렁하게', 'unimpressed', 1, grip='held out loosely to one side')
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
row('mischievous', 'world.weapon', "standing with her weight on one hip and her body leaning sideways, {held}, her other hand making a finger-gun at the viewer", '한쪽 골반 · 무기 빙글 · 손가락 총', 'mischievous', 1, grip='twirled loosely in one hand')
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
row('drowsy', 'world.tool', "standing with her weight slumped onto one hip and her head lolling to one side, {held}", '축 늘어져 도구를 손끝에 대롱', 'bored', 1, grip='dangling loosely from her fingers')
row('drowsy', 'world.empty', "standing with her weight slumped onto one hip and her head tilted lazily, {held}, mid-yawn behind her other hand", '축 늘어진 손 · 하품', 'sleepy', 1, grip='drooping loosely at her side')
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
row('aloof', 'world.tool', "standing with her body turned three-quarters away and her weight on her back leg, {held}, not looking at it", '몸 돌리고 도구를 늘어뜨림', 'bored', 1, grip='hanging loosely at her side')
row('aloof', 'world.empty', "standing with her body turned three-quarters away and her weight on her back leg, {held}, her other hand tucked behind her", '몸 돌리고 손 낮게 · 다른 손 뒤로', 'cold_smile', 1, grip='held low and loose')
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
for r in R:
    s = r['sit']
    if s.startswith('world.'): r['replaces'] = ['pose', 'hand', 'expr']
    elif s == 'accent': r['replaces'] = ['hand']
    else: r['replaces'] = (['hand'] if r['hands'] else []) + ['gaze', 'expr']
ids = [r['id'] for r in R]
assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]

TABLE = {
 'version': 1,
 'note': (
  "기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」). pkm · sam · element · city 네 공방이 글자 하나 다르지 않은 사본을 쓴다(엔진 lib/temper.js 도 같다) — 한 곳에서 고치면 넷 다 고친다. "
  "캐릭터마다 기질 둘(base 기본 + second 둘째 — data/temper-cast.json { <계획기 캐릭터 id>: { base, second, src } }), 컷마다 그 둘에 맞는 반응 하나가 손 · 시선 · 표정 줄(세계컷은 자세 · 쥐는 법)을 대신한다(REACTION 줄 — 덧붙이면 고정 줄에 졌다). "
  "꼴: base · second = { 열쇠: { ko, word(지시문 낱말), photo(사진 속 뜻) } } — second 에는 base 열쇠(자기 base 말고)도 온다. families = { 자리: { ko, kinds?(사건 종류 — 표 event_kinds 열쇠) } } — camera(브이 손이 있는 컷) · stranger(남들 앞) · familiar(자기 소품 · 취미 · 집) · ev.<갈래>(사건 열다섯 종류를 다섯 갈래로) · world.<든 것>(세계컷 weapon · tool · empty). "
  "lead = 이끄는 쪽 무게(base 기본 0.7 · camera 0.5 · 남들 앞과 base_events 갈래는 base 쪽 +to_base · familiar 와 그 캐릭터 사건은 second 쪽 +to_second · gap 기분 반전 · accent 둘째 덧손). hands.v · hands.idle = 반응이 대신할 수 있는 손 줄(브이 · 빈손). places = 장소 종류(표 has 의 k_*)로 자리 가르기. "
  "lines = 지시문 줄 틀({en} · {side} · {base} · {second}). strip = 반응이 있을 때 사건 글에서 빼는 기질 말(정규식, 대소문자 무시 — 앞 구분 기호까지). "
  "rows = [{ id, trait, sit(자리 · accent · gap · ev = 사건 다섯 갈래 다 · any = stranger · familiar · 사건 어디나 — 그 자리 행을 다 쓴 뒤), en(한 줄 — {hand} 반응이 쓰는 손 · {other} 다른 손), ko, expr(표정 장부 열쇠 — 공방 표 expressions), hands(쓰는 손 수 — 0 이면 몸만: 상체 · 어깨 · 고개, 발은 안 쓴다. 사건 컷은 0 만), replaces(hand · gaze · expr · pose), keepV?(브이 그대로), grip?(세계컷 — 든 것을 쥐는 법), fits?(gap 이 쓰이는 자리) }]. "
  "규칙: 기질은 몸으로(자세 · 팔다리 · 큰 동작), 둘째는 소품 또는 따로 된 손 하나로. 시선 · 미세 표정만으로 된 반응은 광택 화풍의 기본 얼굴에 묻힌다 — 큰 동작으로. 한 줄에 but · yet 을 쓰지 않는다(뒤가 사라진다). 브이는 두 손가락이 분명히 선다(two fingers clearly up)."),
 'base': {k: {'ko': ko, 'word': w, 'photo': p} for k, ko, w, p in BASE},
 'second': {k: {'ko': ko, 'word': w, 'photo': p} for k, ko, w, p in SECOND},
 'families': FAMILIES,
 'lead': {'base': 0.7, 'camera': 0.5, 'to_base': 0.2, 'to_second': 0.3, 'base_events': ['ev.mishap', 'ev.encounter'], 'gap': round(1 / 12, 4), 'accent': 0.5},
 'hands': {'v': ['v_sign', 'v_side', 'gyaru_peace', 'v_eye'], 'idle': ['natural', 'down', 'hip', 'pocket', 'lap', 'chest_hand']},
 'places': {'familiar': ['k_private', 'k_nature'], 'stranger': ['k_public', 'k_street', 'k_stage', 'k_vehicle', 'k_water', 'k_work', 'k_kids']},
 'lines': {
  'reaction': 'REACTION: {en}.',
  'arm': 'Her {side} arm is one unbroken arm from shoulder to hand, its forearm never hidden by a sleeve, bow or ornament.',
  'arm_both': 'Each arm is one unbroken arm from shoulder to hand, its forearm never hidden by a sleeve, bow or ornament.',
  'guard': 'Her face shape and features stay exactly as in the attached image.',
  'pair': 'Temperament: {base}, with a streak of {second} — show it through one clear body action (posture, a big move or what her hands do), not only her face.',
  'world': '{en}; motion, effects and setting may be dramatic while her design stays readable.'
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
  r",?\s*(?:and\s+)?(?:with\s+)?an?\s+(?:[a-z-]+,?\s+){0,3}(?:smile|grin)\b(?:\s+(?:at the corner of her mouth|aimed at [^,.;—]+|as she [^,.;—]+))?",
  r",?\s*(?:her\s+)?eyes widening(?: a little)? at [^,.;—]+",
  r",?\s*(?:her\s+)?eyes (?:half )?lowered(?: at the relief| against the light)?(?=\s*(?:[,.;]|$|—))",
  r",?\s*(?:her\s+)?eyes sliding sideways",
  r",?\s*with a grin\b",
  r",?\s*(?:and\s+)?(?:she is\s+)?(?:smiling|grinning|beaming)(?:\s+(?:sheepishly|shyly|softly|proudly|quietly|warmly|mildly|stiffly))?(?:\s+(?:at herself|at it|at them|back))?(?=\s*(?:[,.;]|$|—))",
  r",?\s*(?:her\s+)?eyes (?:wide|widening(?: a little)?|shining)(?=\s*(?:[,.;]|$|—))",
  r",?\s*(?:she is\s+)?(?:delighted|flustered|startled|wide-eyed|triumphant)(?=\s*(?:[,.;]|$|—))",
  r"^embarrassed,\s*",
  r"\bshy\s+(?=little\b)",
  r",?\s*(?:not quite|without quite|too shy to be) meeting (?:their|his|her|anyone's) eyes",
 ],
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
