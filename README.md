# 지구과학 시뮬레이션 탐구

과목별 시뮬레이션 실험 모음. 빌드 과정이 없는 정적 사이트라서 GitHub Pages에 그대로 올라갑니다.

- `experiments.js`: 과목과 실험 목록. 실험을 옮기거나 추가할 때 이 파일을 고칩니다.
- `sims/<id>/index.html`: 시뮬레이션 본체. 하나씩 따로 열어도 동작합니다.
- `sims/<id>/thumb.svg`: 목록에 보이는 그림 (400×220).
- `reports.js`: 실험별 보고서 양식. `config.js`: 보고서 접수 주소 (비어 있으면 보고서 칸이 숨겨짐).
- `apps-script/`: 보고서를 구글시트로 받는 앱스크립트와 설치 방법.
- `index.html`, `style.css`, `app.js`, `report.js`: 첫 화면, 실험 보기 화면, 보고서 칸.

출판사 활동지 등 저작권이 있는 자료는 이 저장소에 넣지 않습니다.

학생이 낸 내용은 구글시트에만 저장되고, 이 저장소에는 학생 정보를 두지 않습니다.

## 제작자와 이용 조건

제작: 지구과학 교사 싸곰(ssakom)

이 저장소의 시뮬레이션과 글은 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ko)으로 공개합니다. 출처를 밝히면 수업에 자유롭게 쓸 수 있고, 상업적 이용은 안 됩니다. 따로 출처를 적은 자료는 그 자료의 이용 조건을 따릅니다.

글꼴은 네이버의 나눔스퀘어라운드(제목)와 나눔고딕(본문)이며 SIL Open Font License 1.1을 따릅니다. 자세한 내용은 [fonts/OFL.txt](fonts/OFL.txt)에 있습니다.

새 시뮬레이션을 만들 때는 다른 `sims/<id>/index.html` 맨 아래의 제작자 표시(`<footer>`)를 그대로 넣습니다.

새 시뮬레이션의 글꼴은 다른 `sims/<id>/index.html`의 글꼴 `<link>` 두 줄과 `font-family` 값을 그대로 씁니다.
