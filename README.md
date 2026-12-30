<div align="center">

<img src="images/favicon.svg" width="80" alt="프로젝트 아이콘" />

# 우송대 AI·컴퓨터공학과 홈페이지 리디자인

**공지는 빨리 찾고, 교육과정은 한눈에.** 학생이 다시 만들어 본 학과 홈페이지

[![사이트 열기](https://img.shields.io/badge/사이트_열기-0E4E96?style=for-the-badge)](https://sangukjeon.github.io/wsu-cs-homepage/)

![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![빌드 없음](https://img.shields.io/badge/빌드-필요_없음-success)

<img src=".github/assets/pc-home.jpg" width="760" alt="PC 메인 화면" />

</div>

> [!IMPORTANT]
> **학교 공식 홈페이지가 아니에요.** 포트폴리오로 만든 비공식 개인 프로젝트예요.
> 실제 학사 안내는 [cs.wsu.ac.kr](https://cs.wsu.ac.kr)에서 확인해 주세요.

## 무엇을 바꿨나요

| 불편했던 점 | 바꾼 점 |
|---|---|
| 공지에 분류가 없어 제목을 하나씩 훑어야 해요 | 수업·시험·학적·생활로 나누고, 제목 검색과 함께 쓸 수 있어요 |
| 교육과정이 큰 표 하나라 묶음 과목을 알아보기 어려워요 | 학기와 분야로 펼친 지도로 바꾸고, 과목을 누르면 같은 묶음이 표시돼요 |
| 휴대폰에서 교육과정 표를 옆으로 밀어야 해요 | 학년별로 카드가 쌓여서 옆으로 밀지 않아도 돼요 |
| PC에서도 메뉴가 버튼 안에 숨어 있어요 | 주요 메뉴 6개를 항상 보여줘요 |

## 화면

<table>
  <tr>
    <td align="center"><img src=".github/assets/mobile-home.jpg" width="240" alt="휴대폰 메인 화면" /></td>
    <td align="center"><img src=".github/assets/mobile-notices.jpg" width="240" alt="휴대폰 공지 검색 화면" /></td>
    <td align="center"><img src=".github/assets/mobile-curriculum.jpg" width="240" alt="휴대폰 교육과정 화면" /></td>
  </tr>
  <tr>
    <td align="center"><sub>메인</sub></td>
    <td align="center"><sub>공지 검색</sub></td>
    <td align="center"><sub>교육과정 1학년</sub></td>
  </tr>
</table>

<details>
<summary><b>PC 화면 더 보기</b></summary>
<br />
<img src=".github/assets/pc-notices.jpg" alt="PC 공지 검색 화면" />
<br /><br />
<img src=".github/assets/pc-curriculum.jpg" alt="PC 교육과정에서 AI Agent 개발을 골라 같은 묶음이 표시된 화면" />
</details>

## 기능

| 기능 | 설명 |
|---|---|
| **공지 분류와 검색** | 분류와 검색어를 함께 걸 수 있고, 찾은 낱말을 표시해요. 띄어쓰기가 달라도 찾아요. |
| **통합 검색** | 어느 화면에서든 돋보기를 눌러 공지와 과목을 한 번에 찾아요. |
| **교육과정 지도** | 학년과 분야로 골라 보고, 과목을 누르면 학기·학점·묶음 과목을 알려줘요. |
| **한국어 · 영어** | 맨 위 줄의 KO / EN으로 바꿔요. 고른 언어를 기억하고, 주소 끝에 [`?lang=en`](https://sangukjeon.github.io/wsu-cs-homepage/?lang=en)을 붙이면 바로 영어로 열려요. 영어 화면에서도 한국어 낱말로 찾을 수 있어요. |
| **반응형** | 휴대폰, 태블릿, PC마다 배치가 달라져요. 글자와 여백도 화면 폭에 따라 바뀌어요. |
| **키보드로 쓰기** | 창은 Esc로 닫히고, 닫으면 눌렀던 버튼으로 돌아가요. 본문 바로가기도 있어요. |

## 만든 방식

- **빌드 없이** HTML·CSS·자바스크립트 파일만으로 동작해요. 라이브러리도 쓰지 않았어요.
- 화면 이동은 주소의 `#notices`, `#curriculum`으로 해요. 뒤로 가기와 링크 공유가 돼요.
- 창은 브라우저 기본 `<dialog>`를 써서 초점 이동과 Esc 닫기를 맡겼어요.
- 색과 크기는 `style.css` 맨 위 토큰에 모았어요. 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)예요.
- 디자인은 제 [전상욱 디자인](https://github.com/sangukjeon/sanguk-design)의 '각진 정보형' 규칙을 학교 파랑에 맞춰 적용했어요.

## 구성

```
wsu-cs-homepage/
├── index.html   # 메인, 공지사항, 교육과정 화면과 링크 미리보기 설정
├── style.css    # 토큰, 부품, 화면별 스타일, 반응형
├── app.js       # 화면 이동, 검색·분류, 교육과정 지도, 창과 알림
├── data.js      # 공지 제목과 과목 데이터
├── en.js        # 영어 글 (한국어 원문 → 영어)
└── images/      # 사진, 아이콘, 링크 미리보기 이미지
```

## 내 컴퓨터에서 보기

`index.html`을 더블클릭하면 바로 열려요. 로컬 서버로 보려면 이렇게 실행하세요.

```bash
git clone https://github.com/sangukjeon/wsu-cs-homepage.git
cd wsu-cs-homepage
python -m http.server 8000
# http://localhost:8000 접속
```

## 확인한 것

- 화면 폭 320·390·640·820·1024·1440·1920px에서 옆으로 넘치는 곳이 없어요.
- 한국어와 영어의 세 화면 모두 [axe-core](https://github.com/dequelabs/axe-core) 접근성 자동 검사 위반 0건이에요. 사진 위 글자의 대비는 자동으로 판정되지 않아 눈으로 봤어요.
- 스크린리더와 실제 휴대폰에서는 아직 확인하지 않았어요.

## 알아 두세요

- 공지는 **제목만 모은 예시**예요(2026년 12월 기준). 누르면 기존 홈페이지 원문으로 이동해요. 분류는 제목을 보고 직접 나눴어요.
- 교육과정은 2027학년도 전공 과목만 있어요. 다섯 분야는 과목명을 보고 나눈 것으로, 학과의 공식 구분이 아니에요.
- 영어의 학과 이름과 주소는 학교 영문 홈페이지 표기를 따랐어요. 과목명과 공지 제목은 직접 옮긴 것으로, 학교의 공식 번역이 아니에요.
- 교수소개, 학과뉴스 같은 화면은 아직 없어요. 누르면 안내가 떠요.

## 권리

사진과 로고의 권리는 우송대학교에, 학생 작품의 권리는 만든 학생에게 있어요. 이 저장소에서 가져가 쓰지 말아 주세요.
화면 구성은 서울대 컴퓨터공학부 홈페이지([wafflestudio/cse.snu.ac.kr](https://github.com/wafflestudio/cse.snu.ac.kr))의 중요 안내와 분류 버튼을 참고했고, 코드는 가져오지 않았어요.

---

만든 사람: **전상욱** · [GitHub](https://github.com/sangukjeon) · [포트폴리오](https://sangukjeon.github.io)
