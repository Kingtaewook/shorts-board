# 쇼츠 공장 대시보드

소재 레이더, 뮤즈 보드 작업, 파이프라인 상태를 한 화면에서 보는 대시보드. 과학·공학 쇼츠 소재를 고르면 나이대별 그래픽 프롬프트와 대본 틀이 나오고, 검수 체크리스트를 마치면 쇼츠 공장 패키지를 복사할 수 있다. 온달ai앱공 제작.

## 기능

- 카테고리 필터: 전체 / 건축 / 공학 / 과학
- 소재 카드: 추천 점수, 훅, 딜레마, 해법 비유
- 소재 선택 후 나이대 버튼(유아 / 10대 / 20대 / 30대 / 40대+)으로 그래픽 프롬프트 자동 완성 + 복사
- 유아 선택 시 반복교육 대본 틀(30~45초), 그 외 나이대는 60초 심화형 대본 틀 표시 + 복사
- 파이프라인 상태: 자동 레이더 → 뮤즈 보드 → AI 3자 합동 검수 → 쇼츠 공장, 현재 단계 표시
- 검수 체크리스트(사실 확인 / 나이대 적합 / 훅 강도) 완료 시 공장 패키지 복사 활성화
- 데스크톱 3열 그리드, 모바일 1열, 외부 라이브러리 없음
- PWA: 폰에서 "앱으로 설치" 버튼으로 홈 화면에 설치 가능 (iOS는 공유 → 홈 화면에 추가)

## 구조

```text
shorts-board/
├─ index.html                  # 카드 보드 화면
├─ style.css                   # 파스텔 카드 UI, 모바일 우선
├─ app.js                      # 필터, 선택, 나이대 프롬프트, 대본 틀
├─ data/topics.json            # 소재 데이터 (보드가 읽음)
└─ prompts/
   └─ age-graphic-prompts.md   # 나이대별 그래픽 프롬프트 팩
```

## 로컬 실행

`fetch`로 데이터를 읽으므로 파일 직접 열기 대신 로컬 서버로 연다.

```bash
cd shorts-board
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

## 소재 데이터 형식

`data/topics.json`의 `topics` 배열에 아래 형식으로 추가한다.

```json
{
  "id": "2026-12-17-taipei101",
  "date": "2026-12-17",
  "category": "건축",
  "title": "타이베이 101은 지진을 어떻게 버틸까",
  "hook": "건물 안에 거대한 금색 추 하나가 흔들리며 건물을 지킨다",
  "dilemma": "단단하면 부러지고, 흔들리면 무너진다",
  "metaphor": "줄타기 곡예사의 장대",
  "score": 94,
  "source_url": "",
  "status": "new",
  "subject_en": "Taipei 101 skyscraper resisting an earthquake",
  "object_en": "giant golden pendulum damper ball inside the tower",
  "toddler": {
    "name": "높은 집",
    "sound": "땅이 흔들흔들",
    "action": "금색 공이 똑딱똑딱. 우리도 똑딱똑딱",
    "core": "공이 흔들리면, 집은 안 넘어져요",
    "learn": "흔들흔들, 똑딱똑딱, 금색, 하나·둘"
  }
}
```

- `subject_en` / `object_en`: 그래픽 프롬프트의 `[주제]` / `[핵심 오브젝트]` 자리에 들어간다.
- 무서운 소재는 `toddler_subject_en` / `toddler_object_en`으로 유아용 안전한 장면을 따로 지정할 수 있다.
- `toddler`: 유아 반복교육 대본 틀 재료. 주인공 이름, 소리 흉내, 따라 하기 동작, 핵심 문장, 배우는 것.

## 다음 단계

1. GitHub 공개 저장소 생성 후 Pages 배포 (폰에서 링크로 확인)
2. GitHub Actions가 매일 아침 7시(KST) 공개 RSS에서 소재를 수집해 `data/topics.json` 갱신
3. 제작 완료 표시와 중복 소재 제외
