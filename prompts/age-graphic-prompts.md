# 나이대별 그래픽 프롬프트 팩

쇼츠 소재 보드와 함께 쓰는 이미지 생성 프롬프트. 공통 규칙: 세로 9:16, 글자·숫자·워터마크 없음(무자막), 주인공 오브젝트는 화면 중앙 크게, 첫 2초에 주제가 보이게.

사용법: `[주제]`와 `[핵심 오브젝트]`만 바꿔서 붙여넣는다. 영어 프롬프트가 이미지 생성 도구에서 더 안정적이다.

## 공통 베이스

```text
Vertical 9:16 composition, [주제], [핵심 오브젝트] large and centered,
clear single focal point, readable in 2 seconds on a phone screen,
no text, no letters, no numbers, no watermark
```

## 유아 (3~5세) — 둥글고 말랑하게

특징: 클레이·인형 질감, 큰 눈과 웃는 얼굴, 원색+파스텔, 둥근 형태, 단순한 배경, 무서운 요소 절대 금지. 주인공 오브젝트에도 얼굴을 넣어 친구처럼 보이게 한다. 움직임은 느리고 반복적으로.

```text
Vertical 9:16 illustration for toddlers aged 3 to 5, [주제]
turned into a friendly smiling character with big round eyes and rosy cheeks,
[핵심 오브젝트] large, round and smiling like a happy friend,
soft rounded shapes everywhere, bright primary colors with pastel sky,
fluffy clouds, smiling sun, simple green hills, cute baby robot waving,
thick soft outlines, plush toy clay style, very simple uncluttered composition,
one clear focal point, warm and safe mood,
no text, no letters, no numbers, no watermark, nothing scary
```

유아용 네거티브 추가: `scary, dark, sharp edges, realistic, complex details, sad face, crying`

## 10대 — 게임처럼, 강하게

특징: 애니메이션·게임 스타일, 선명한 파랑·주황, 대각선 구도, 귀여운 로봇 마스코트, 속도감.

```text
Vertical 9:16, [주제], bold anime-inspired 3D game style,
vivid blue and orange colors, dynamic diagonal composition,
cute robot mascot pointing at [핵심 오브젝트], speed lines, dramatic sky,
exciting and playful mood, no text, no letters, no watermark
```

## 20대 — 깔끔하고 감각적으로

특징: 미니멀 3D 렌더, 파스텔 그라데이션, 카드 UI 느낌, 부드러운 빛, 여백.

```text
Vertical 9:16, [주제], sleek minimal 3D render,
pastel gradient background, clean modern card UI aesthetic,
soft studio lighting, generous negative space, [핵심 오브젝트] floating gently,
calm and stylish mood, no text, no letters, no watermark
```

## 30대 — 신뢰감 있게, 구조가 보이게

특징: 에디토리얼 인포그래픽, 네이비·베이지, 단면도 느낌, 차분하고 전문적.

```text
Vertical 9:16, [주제], premium editorial infographic illustration,
muted navy and warm beige palette, clear cross-section diagram feeling,
thin guide lines and arrows showing how [핵심 오브젝트] works,
trustworthy and calm mood, no text, no letters, no watermark
```

## 40대 이상 — 크고 또렷하게

특징: 큰 도형, 높은 대비, 따뜻한 다큐멘터리 일러스트, 요소 적게, 한눈에 이해.

```text
Vertical 9:16, [주제], warm documentary illustration,
large clear shapes, high contrast colors, simple uncluttered composition,
[핵심 오브젝트] very large in the center, thick outlines,
easy to understand at a glance, no text, no letters, no watermark
```

## 네거티브 프롬프트 (지원 도구용)

```text
text, letters, numbers, watermark, logo, blurry, deformed, extra objects,
cluttered background, dark horror mood, realistic human faces
```

## 예시: 타이베이 101 댐퍼

- [주제] = Taipei 101 skyscraper resisting an earthquake
- [핵심 오브젝트] = giant golden pendulum damper ball inside the tower

같은 주제로 4개 나이대 스타일을 뽑아 비교한 시안 이미지를 함께 보관한다.

## 보드 연동 방식

소재 카드마다 나이대 버튼(유아/10대/20대/30대/40대+)을 두고, 누르면 해당 프롬프트가 자동 완성되어 복사되거나 이미지 생성으로 넘어간다. 기본값은 20대 스타일로 둔다.
