<p align="center">
  <a href="https://sangukjeon.github.io/wsu-cs-homepage/"><img src=".github/assets/banner.svg" width="720" alt="1학년 1학기부터 4학년 2학기까지, 전공 과목을 분야 색으로 쌓은 그림"></a>
</p>

우송대학교 AI·컴퓨터공학과 홈페이지를 다시 디자인한 개인 프로젝트의 소스코드예요.
학교 공식 홈페이지가 아니에요. 학사 안내는 [cs.wsu.ac.kr](https://cs.wsu.ac.kr)에서 확인해 주세요.

## 사이트

| | 주소 | 브랜치 |
|---|---|---|
| 한국어 | https://sangukjeon.github.io/wsu-cs-homepage/ | `main` |
| 영어 | https://sangukjeon.github.io/wsu-cs-homepage/?lang=en | `main` |

`main`에 push하면 GitHub Pages가 1–2분 뒤 자동으로 배포해요.

## 화면

![PC 메인 화면](.github/assets/pc-home.jpg)

| 메인 | 공지 검색 | 교육과정 |
|:---:|:---:|:---:|
| <img src=".github/assets/mobile-home.jpg" width="240" alt="휴대폰 메인 화면"> | <img src=".github/assets/mobile-notices.jpg" width="240" alt="휴대폰에서 '수강'으로 공지를 찾은 화면"> | <img src=".github/assets/mobile-curriculum.jpg" width="240" alt="휴대폰 교육과정 1학년 화면"> |

<details>
<summary>PC 화면 더 보기</summary>

**공지 검색**
![PC에서 '수강'으로 공지를 찾은 화면](.github/assets/pc-notices.jpg)

**교육과정** · AI Agent 개발을 고르면 같은 묶음이 함께 표시돼요.
![PC 교육과정에서 AI Agent 개발을 고른 화면](.github/assets/pc-curriculum.jpg)

**영어**
![영어로 바꾼 PC 메인 화면](.github/assets/pc-home-en.jpg)

</details>

## 바꾼 점

| | 기존 | 리디자인 |
|---|---|---|
| 공지 | 분류가 없어 제목을 하나씩 훑음 | 수업·시험·학적·생활 분류와 제목 검색을 함께 사용 |
| 교육과정 | 큰 표 하나 | 학기 × 분야 지도. 과목을 누르면 같은 묶음 표시 |
| 휴대폰 | 표를 옆으로 밀어야 함 | 학년별로 카드가 쌓임 |
| PC 메뉴 | 버튼 안에 숨어 있음 | 주요 메뉴 6개를 항상 표시 |

## 구조

| 파일 | 분류 | 내용 |
|---|---|---|
| [`index.html`](index.html) | 화면 | 메인 · 공지사항 · 교육과정, 아이콘, 링크 미리보기 |
| [`style.css`](style.css) | 스타일 | 토큰 · 부품 · 화면별 스타일 · 반응형 |
| [`app.js`](app.js) | 동작 | 화면 이동 · 검색 · 분류 · 교육과정 지도 · 언어 전환 |
| [`data.js`](data.js) | 데이터 | 공지 제목 39건, 2027학년도 전공 과목, 기존 홈페이지 주소 |
| [`en.js`](en.js) | 데이터 | 한국어 원문 → 영어 |
| [`images`](images) | 그림 | 사진 · 파비콘 · 미리보기 이미지 |

빌드와 라이브러리 없이 HTML · CSS · JavaScript만 써요. 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard), 디자인 규칙은 [전상욱 디자인](https://github.com/sangukjeon/sanguk-design)이에요.

## 동작

```mermaid
flowchart LR
  url["주소<br/>#notices · ?lang=en"] --> app["app.js"]
  data["data.js<br/>공지 · 과목"] --> app
  en["en.js<br/>영어 글"] --> app
  app --> home["메인"]
  app --> notices["공지사항"]
  app --> curriculum["교육과정"]
  notices -->|제목을 누르면| old["cs.wsu.ac.kr<br/>공지 원문"]
```

- 화면은 주소의 `#`으로 나눠서 뒤로 가기와 링크 공유가 돼요.
- 고른 언어는 브라우저에 기억해요. 영어가 없는 글은 한국어 그대로 보여줘요.
- 메뉴 · 검색 창은 브라우저 기본 `<dialog>`라서 Esc로 닫히고, 닫으면 눌렀던 버튼으로 돌아가요.

## 시작하기

설치할 것이 없어요. 내려받아 `index.html`을 열거나, 로컬 서버로 띄워요.

```bash
git clone https://github.com/sangukjeon/wsu-cs-homepage.git
cd wsu-cs-homepage
python -m http.server 8000   # http://localhost:8000
```

자주 고치는 곳이에요.

| 하고 싶은 것 | 고칠 곳 |
|---|---|
| 공지 추가 | `data.js`의 `NOTICES`. 번호 · 원문 id · 분류 · 제목 · 날짜 · 조회수 |
| 과목 추가 | `data.js`의 `COURSES`. `term`은 학기(0부터 7), `field`는 분야(0부터 4) |
| 영어 추가 | `en.js`에 `'한국어 원문': 'English'` 한 줄 |
| 색 · 크기 변경 | `style.css` 맨 위 토큰 |

## 확인

| 항목 | 결과 |
|---|---|
| 화면 폭 320–1920px | 옆으로 넘치는 곳 없음 (한국어 · 영어) |
| [axe-core](https://github.com/dequelabs/axe-core) 접근성 자동 검사 | 위반 0건 (한국어 · 영어, 세 화면) |
| 사진 위 글자 대비 | 자동으로 판정되지 않아 눈으로 확인 |
| 실제 휴대폰 · 스크린리더 | 아직 확인하지 않음 |

## 데이터

- 공지는 2026년 12월 기준 예시로, 제목만 있어요. 분류는 제목을 보고 직접 나눴어요.
- 교육과정의 다섯 분야는 과목명을 보고 나눈 것으로, 학과의 공식 구분이 아니에요.
- 영어 학과 이름은 학교 영문 홈페이지 표기예요. 과목명과 공지 제목은 직접 옮겨서 공식 번역이 아니에요.
- 교수소개 · 학과뉴스처럼 아직 만들지 않은 화면은 누르면 안내가 떠요.

## 권리

사진과 로고의 권리는 우송대학교에, 학생 작품의 권리는 만든 학생에게 있어요. 이 저장소에서 가져가 쓰지 말아 주세요.

## 만든 사람

전상욱 · [GitHub](https://github.com/sangukjeon) · [포트폴리오](https://sangukjeon.github.io)
