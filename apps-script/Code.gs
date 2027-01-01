/* 탐구 보고서 접수 (구글시트에 연결된 앱스크립트)
   설치 방법은 같은 폴더의 README.md를 보세요.
   이 스크립트가 붙은 시트가 "설정 시트"이고, 학생 보고서는 학기별 기록 시트에 따로 쌓입니다. */

const SETTINGS = '설정', QUESTIONS = '질문', VIEW = '보고서 보기';
const MODEL = '모범답안', OPEN = '모범답안 공개', PASS = '비밀번호', TERMS = '학기 목록';
const FIXED = ['제출 시각', '학번', '최신', '기록표', '제출번호'], FEED = '피드백';   // 피드백은 언제나 여섯째 열(F)입니다.

const FIRST_QUESTIONS = [
  ['coriolis', '회전원판', 1, '실험 전', '예', '도는 판의 중심에서 구슬을 똑바로 굴리면 판 위에는 어떤 자국이 남을까? 그렇게 생각한 까닭도 써 보자.'],
  ['coriolis', '회전원판', 2, '결과 정리', '예', '판이 멈춰 있을 때와 돌 때, 구슬의 자국은 어떻게 다른가?'],
  ['coriolis', '회전원판', 3, '결과 정리', '예', '구슬이 나아가는 방향을 기준으로, 판이 시계 반대 방향으로 돌 때와 시계 방향으로 돌 때 자국은 각각 어느 쪽으로 휘었는가?'],
  ['coriolis', '회전원판', 4, '결과 정리', '예', '회전 속도만 다른 기록 두 개를 골라 도착 눈금을 비교해 보자. 회전 속도와 휘는 정도는 어떤 관계인가?'],
  ['coriolis', '회전원판', 5, '해석', '예', '판의 두 회전 방향은 지구의 어느 지역에 각각 해당할까? 그 까닭은?'],
  ['coriolis', '회전원판', 6, '해석', '예', '판의 회전 속도 차이는 지구에서 무엇의 차이에 해당할까?'],
  ['coriolis', '회전원판', 7, '결론', '예', '지구의 자전은 지표면 위에서 움직이는 물체의 방향에 어떤 영향을 주는가? 실험 결과를 근거로 정리해 보자.'],
  ['coriolis', '회전원판', 8, '더 생각해 보기', '아니요', '먼 거리를 날아가는 미사일과 달리, 양궁 화살을 쏠 때는 전향력을 고려하지 않아도 될까? 구슬 속도를 바꾼 자유 실험과 연결해 설명해 보자.'],
  ['foucault', '푸코 진자', 1, '실험 전', '예', '서울에 아주 긴 진자를 매달아 하루 동안 흔들리게 두면 진자가 흔들리는 면(진동면)은 어떻게 될까? 북극에서도 똑같을까? 그렇게 생각한 까닭도 써 보자.'],
  ['foucault', '푸코 진자', 2, '결과 정리', '예', '위에서 내려다볼 때 진동면은 북반구와 남반구에서 각각 어느 방향으로 돌았는가? 적도에서는 어떠했는가?'],
  ['foucault', '푸코 진자', 3, '결과 정리', '예', '북극과 중위도 기록에서 진동면이 1시간에 몇 도씩 돌았는지 계산해 보자. (회전각 ÷ 경과 시간) 위도와 도는 빠르기는 어떤 관계인가?'],
  ['foucault', '푸코 진자', 4, '결과 정리', '예', '3번에서 구한 값으로, 고른 중위도 지역에서 진동면이 한 바퀴 도는 데 걸리는 시간을 계산해 보자. 화면에 나온 값과 비교하면 어떠한가?'],
  ['foucault', '푸코 진자', 5, '해석', '예', '진자를 옆으로 돌리는 힘이 없는데도 땅 위에 있는 사람에게는 진동면이 도는 것처럼 보인다. 북극에서 진자를 보고 있다고 생각하고 그 까닭을 설명해 보자.'],
  ['foucault', '푸코 진자', 6, '해석', '예', '지구 그림에서 관측 위치를 극에서 적도로 옮기면 초록색 화살표(연직 성분)는 어떻게 변하는가? 이것으로 적도의 결과를 설명해 보자.'],
  ['foucault', '푸코 진자', 7, '결론', '예', '푸코 진자는 어떻게 지구 자전의 증거가 될까? 위도에 따라 결과가 달랐던 점을 포함해 정리해 보자.'],
  ['foucault', '푸코 진자', 8, '더 생각해 보기', '아니요', '회전원판 실험의 회전 방향과 회전 속도는 푸코 진자 실험의 무엇과 짝을 이룰까? 이를 바탕으로 전향력의 크기가 위도에 따라 어떻게 달라질지 예상해 보자.'],
  ['wind', '지균풍과 경도풍', 1, '실험 전', '예', '멈춰 있던 공기 덩어리가 기압 차이 때문에 움직이기 시작했다. 북반구의 높은 하늘이라면 시간이 지난 뒤 이 공기는 어느 쪽으로 움직이고 있을까? 그렇게 생각한 까닭도 써 보자.'],
  ['wind', '지균풍과 경도풍', 2, '결과 정리', '예', '지균풍 화면에서 "처음부터"를 누르고 관찰해 보자. 공기가 움직이기 시작해 등압선과 나란해질 때까지 풍속과 전향력은 어떻게 변하는가?'],
  ['wind', '지균풍과 경도풍', 3, '결과 정리', '예', '등압선 간격만 다른 지균풍 기록 두 개를 비교해 보자. 풍속은 어떻게 달라졌는가? 그 까닭을 힘으로 설명해 보자.'],
  ['wind', '지균풍과 경도풍', 4, '결과 정리', '예', '마찰력이 없을 때와 있을 때, 풍속과 등압선과 이루는 각은 각각 어떻게 다른가?'],
  ['wind', '지균풍과 경도풍', 5, '해석', '예', '지표 부근의 바람이 등압선을 비스듬히 가로질러 저기압 쪽으로 부는 까닭을 세 힘의 평형으로 설명해 보자.'],
  ['wind', '지균풍과 경도풍', 6, '해석', '예', '조건이 같은 저기압과 고기압에서 경도풍의 풍속을 지균풍의 풍속과 각각 비교해 보자. 어느 쪽이 더 빠른가? 그 까닭을 힘으로 설명해 보자.'],
  ['wind', '지균풍과 경도풍', 7, '결론', '예', '바람의 방향과 빠르기는 무엇에 따라 달라지는가? 높은 하늘과 지표 부근, 곧은 등압선과 둥근 등압선을 비교하며 정리해 보자.'],
  ['wind', '지균풍과 경도풍', 8, '더 생각해 보기', '아니요', '위도를 5°까지 낮추면 지균풍의 풍속은 어떻게 되는가? 적도 부근의 바람을 지균풍으로 설명하기 어려운 까닭을 생각해 보자.'],
  ['exoplanet', '외계 행성 찾기 1', 1, '실험 전', '예', '외계 행성은 별보다 훨씬 어두워서 대부분 직접 보이지 않는다. 그렇다면 어떤 행성이 가장 찾기 쉬울까? 행성의 크기나 질량, 별과의 거리를 넣어 예상하고 까닭을 써 보자.'],
  ['exoplanet', '외계 행성 찾기 1', 2, '시선 속도', '예', '행성의 질량을 바꾸었을 때와 궤도 반지름을 바꾸었을 때, 최대 시선 속도와 공전 주기는 각각 어떻게 달라지는가?'],
  ['exoplanet', '외계 행성 찾기 1', 3, '시선 속도', '예', '행성은 보이지 않는데도 별빛의 흡수선이 일정한 주기로 움직이는 까닭을 설명해 보자.'],
  ['exoplanet', '외계 행성 찾기 1', 4, '식 현상', '예', '행성 반지름만 다른 기록과 별 반지름만 다른 기록을 비교해 보자. 밝기 감소율은 두 반지름과 각각 어떤 관계인가?'],
  ['exoplanet', '외계 행성 찾기 1', 5, '식 현상', '예', '"숨은 행성 찾기"에서 고른 별의 밝기 감소율로 행성의 반지름을 구한 과정을 식과 함께 써 보자.'],
  ['exoplanet', '외계 행성 찾기 1', 6, '미세 중력 렌즈', '예', '행성의 질량과 별과의 거리를 바꾸었을 때, 배경별의 밝기에 나타나는 추가 변화는 각각 어떻게 달라지는가?'],
  ['exoplanet', '외계 행성 찾기 1', 7, '정리', '예', '시선 속도, 식 현상, 미세 중력 렌즈의 원리를 각각 한 문장으로 정리해 보자.'],
  ['exoplanet', '외계 행성 찾기 1', 8, '더 생각해 보기', '아니요', '궤도를 바로 위에서 내려다보게 되는(기울기 0°) 외계 행성계가 있다. 세 방법 가운데 이 행성을 찾을 수 있는 방법과 찾기 어려운 방법은 무엇일까? 그 까닭은?'],
  ['exomap', '외계 행성 찾기 2', 1, '실험 전', '예', '지난 시간에 다룬 세 방법은 각각 어떤 행성을 잘 찾을까? 행성의 질량과 별과의 거리를 넣어 예상해 보자.'],
  ['exomap', '외계 행성 찾기 2', 2, '직접 촬영', '예', '별빛을 가려야 하는 까닭은 무엇인가? 별빛을 가려도 찍히지 않는 행성에는 어떤 것이 있는가?'],
  ['exomap', '외계 행성 찾기 2', 3, '발견 지도', '예', '네 방법으로 발견된 행성은 지도의 어느 부분에 모여 있는가? 방법마다 행성의 질량과 궤도 반지름으로 설명해 보자.'],
  ['exomap', '외계 행성 찾기 2', 4, '해석', '예', '시선 속도와 식 현상으로 별에서 먼 행성을 찾기 어려운 까닭을 지난 시간의 결과와 연결해 설명해 보자.'],
  ['exomap', '외계 행성 찾기 2', 5, '해석', '예', '미세 중력 렌즈와 직접 촬영은 다른 두 방법이 놓치는 행성을 찾기도 한다. 어떤 행성이며, 그 까닭은 무엇인가?'],
  ['exomap', '외계 행성 찾기 2', 6, '해석', '예', '실제로 발견된 행성을 겹쳐 보고 내 발견 지도와 비교해 보자. 비슷한 점과 다른 점은 무엇이고, 다른 까닭은 무엇일까?'],
  ['exomap', '외계 행성 찾기 2', 7, '결론', '예', '태양과 비슷한 별에서 지구와 질량이 같고 1 AU 떨어진 행성을 찾으려고 한다. 어떤 방법이 가장 알맞을까? 무엇이 개선되어야 할까? 결과를 근거로 써 보자.'],
  ['exomap', '외계 행성 찾기 2', 8, '더 생각해 보기', '아니요', '지금까지 발견된 외계 행성에는 별 가까이에 있는 행성이 많다. 우주에 그런 행성이 실제로 많다고 말할 수 있을까?'],
  ['strata', '암석 나이 구하기 1', 1, '실험 전', '예', '땅속에 여러 지층과 화성암이 보인다. 나이를 재지 않고도 어느 것이 먼저 생겼는지 알 수 있을까? 무엇을 보고 판단할지 예상해 보자.'],
  ['strata', '암석 나이 구하기 1', 2, '단면도 만들기', '예', '같은 사건을 순서만 바꾸어 만든 두 단면도를 비교해 보자. 무엇이 달라졌는가?'],
  ['strata', '암석 나이 구하기 1', 3, '단면도 만들기', '예', '부정합면은 어떤 사건을 거쳐 만들어지는가? 부정합면을 경계로 위아래 지층의 나이가 크게 차이 나는 까닭도 설명해 보자.'],
  ['strata', '암석 나이 구하기 1', 4, '단면도 해석', '예', '순서를 맞힌 단면도 하나를 골라, 순서를 정할 때 이용한 법칙과 그 근거가 된 모습을 써 보자.'],
  ['strata', '암석 나이 구하기 1', 5, '지층 대비', '예', '가까운 지역에서 같은 종류의 암석인데도 이으면 안 되는 지층이 있었다. 그 까닭은 무엇인가? 응회암층은 어떤 도움이 되었는가?'],
  ['strata', '암석 나이 구하기 1', 6, '지층 대비', '예', '먼 지역에서는 암석 대신 화석을 비교했다. 그 까닭은 무엇인가? 어떤 지역에는 다른 지역에 있는 화석이 없는 까닭도 추론해 보자.'],
  ['strata', '암석 나이 구하기 1', 7, '결론', '예', '떨어져 있는 여러 지역의 지층과 암석을 오래된 것부터 차례로 늘어놓으려면 어떻게 해야 할까? 이용할 수 있는 법칙과 방법을 정리해 보자.'],
  ['strata', '암석 나이 구하기 1', 8, '더 생각해 보기', '아니요', '어떤 지층의 바로 위에서 화성암이 발견되었다. 이 화성암이 지층보다 나중에 생겼다고 항상 말할 수 있을까? 어떤 증거를 더 찾아야 할까?'],
  ['rockage', '암석 나이 구하기 2', 1, '실험 전', '예', '방사성 동위원소의 양이 처음의 절반으로 줄었다. 같은 시간이 한 번 더 지나면 얼마나 남을까? 처음의 양이나 온도, 압력이 다르면 결과도 달라질까? 까닭과 함께 예상해 보자.'],
  ['rockage', '암석 나이 구하기 2', 2, '붕괴 관찰', '예', '모원소가 처음의 ½, ¼, ⅛이 된 때를 비교해 보자. 어떤 규칙이 있는가?'],
  ['rockage', '암석 나이 구하기 2', 3, '붕괴 관찰', '예', '처음 모원소의 수, 온도와 압력, 동위원소의 종류 가운데 절반으로 줄어드는 데 걸리는 시간을 바꾸는 것은 무엇인가? 기록을 근거로 써 보자.'],
  ['rockage', '암석 나이 구하기 2', 4, '암석 나이 재기', '예', '시료 하나를 골라 나이를 구한 과정을 써 보자. 남은 모원소의 비율, 반감기가 지난 횟수, 반감기를 모두 넣어 보자.'],
  ['rockage', '암석 나이 구하기 2', 5, '암석 나이 재기', '예', '시료에 따라 알맞은 동위원소가 달랐다. 잴 수 없었던 경우를 예로 들어, 시료의 나이와 반감기를 함께 생각해야 하는 까닭을 설명해 보자.'],
  ['rockage', '암석 나이 구하기 2', 6, '지층의 나이 범위', '예', '단면도 하나를 골라 지층이 쌓인 때의 범위를 구한 과정을 써 보자. 왜 그 화성암들을 골랐는가?'],
  ['rockage', '암석 나이 구하기 2', 7, '결론', '예', '어느 지역의 역사를 밝힐 때 상대연령과 절대연령은 각각 어떤 역할을 하는가? 둘 중 하나만 알면 무엇을 알 수 없는지도 써 보자.'],
  ['rockage', '암석 나이 구하기 2', 8, '더 생각해 보기', '아니요', '사암에 든 알갱이의 나이를 재면 서로 다른 값이 나온다. 그 까닭은 무엇일까? 이 값으로 사암이 쌓인 때에 대해 알 수 있는 것은 무엇일까?'],
  ['cannon', '뉴턴의 대포', 1, '실험 전', '예', '달과 인공위성도 지구의 중력을 받는다. 그런데 왜 땅으로 떨어지지 않을까? 그렇게 생각한 까닭과 함께 예상해 보자.'],
  ['cannon', '뉴턴의 대포', 2, '대포 쏘기', '예', '느린 속력부터 조금씩 높여 가며 쏘았을 때, 포탄이 땅에 떨어지는 곳은 어떻게 달라졌는가?'],
  ['cannon', '뉴턴의 대포', 3, '대포 쏘기', '예', '포탄이 땅에 닿지 않고 원운동을 한 속력은 얼마인가? 지구가 둥글다는 점을 생각하며, 포탄이 땅에 닿지 않은 까닭을 설명해 보자.'],
  ['cannon', '뉴턴의 대포', 4, '중력 끄기', '예', '도는 포탄의 운동 방향과 중력의 방향은 서로 어떤 관계인가? 중력을 끄자 포탄은 어떻게 움직였는가? 이것으로 중력이 하던 일을 설명해 보자.'],
  ['cannon', '뉴턴의 대포', 5, '중력 끄기', '예', '떨어지는 포탄과 도는 포탄에서, 중력을 끈 뒤 3분 동안 벌어진 거리를 비교해 보자. "도는 포탄도 지구 쪽으로 떨어지고 있다"고 말할 수 있을까?'],
  ['cannon', '뉴턴의 대포', 6, '인공위성과 달', '예', '높이가 높아질수록 원운동을 하는 속력과 한 바퀴 도는 시간은 어떻게 달라지는가? 정지 궤도 기상 위성이 한 바퀴 도는 시간은 지구의 어떤 운동과 관계가 있을까?'],
  ['cannon', '뉴턴의 대포', 7, '결론', '예', '나무에서 떨어지는 사과, 지구 주위를 도는 인공위성, 달의 운동을 중력으로 함께 설명해 보자. 무엇이 같고 무엇이 다른가?'],
  ['cannon', '뉴턴의 대포', 8, '더 생각해 보기', '아니요', '원운동을 하는 속력보다 더 빠르게 쏘면 포탄은 어떻게 움직이는가? 속력을 바꾸어 가며 확인하고, 달이나 다른 행성으로 탐사선을 보내는 일과 연결해 보자.'],
  ['greenhouse', '온실효과와 복사 평형', 1, '실험 전', '예', '지구는 태양 복사 에너지를 끊임없이 받는다. 그런데 왜 계속 뜨거워지지 않고 평균 온도가 거의 일정할까? 대기 중 온실 기체가 늘어나면 이 상태는 어떻게 달라질까? 까닭과 함께 예상해 보자.'],
  ['greenhouse', '온실효과와 복사 평형', 2, '대기가 없는 지구', '예', '처음 온도가 달라도 마지막 온도는 어떻게 되었는가? 온도가 더 변하지 않을 때, 지구가 흡수한 에너지와 우주로 방출한 에너지를 비교해 보자.'],
  ['greenhouse', '온실효과와 복사 평형', 3, '대기가 없는 지구', '예', '차가운 지구와 더운 지구에서 시작했을 때, 처음에 흡수한 에너지와 방출한 에너지는 각각 어느 쪽이 더 많았는가? 이것으로 지구가 복사 평형에 이르는 과정을 설명해 보자.'],
  ['greenhouse', '온실효과와 복사 평형', 4, '대기가 있는 지구', '예', '대기를 넣은 바로 뒤와 복사 평형을 이룬 뒤를 비교해 보자. 대기의 재복사는 지표 온도를 어떻게 바꾸었는가?'],
  ['greenhouse', '온실효과와 복사 평형', 5, '온실 기체가 늘어난 지구', '예', '온실 기체를 한 번에 늘린 바로 뒤와 새로운 복사 평형을 비교해 보자. 달라진 값과 다시 같아진 값은 각각 무엇인가?'],
  ['greenhouse', '온실효과와 복사 평형', 6, '온실 기체가 늘어난 지구', '예', '온실 기체를 해마다 늘려 2배가 된 때, 지구는 복사 평형을 이루고 있었는가? 더 늘리지 않고 시간을 흘려보냈을 때 온도는 어떻게 되었는지, 그 까닭과 함께 써 보자.'],
  ['greenhouse', '온실효과와 복사 평형', 7, '결론', '예', '지구온난화가 일어나는 과정을 순서대로 설명해 보자. 온실 기체, 재복사, 우주로 방출하는 에너지, 복사 평형을 모두 넣어 보자. 자연적 온실효과와 지구온난화는 어떻게 다른지도 써 보자.'],
  ['greenhouse', '온실효과와 복사 평형', 8, '더 생각해 보기', '아니요', '"온실 기체가 태양 복사 에너지를 많이 흡수해서 지구가 더워진다"고 설명한 학생이 있다. 그림의 화살표를 근거로 이 설명을 고쳐 보자.'],
  ['elnino', '엘니뇨와 라니냐', 1, '실험 전', '예', '무역풍이 평소보다 약해지면 동태평양의 수온과 비가 많이 오는 곳은 어떻게 달라질까? 이때 바람과 해류의 방향도 바뀔까? 까닭과 함께 예상해 보자.'],
  ['elnino', '엘니뇨와 라니냐', 2, '평상시의 태평양', '예', '무역풍이 불기 전과 평상시의 기록을 비교해 보자. 동태평양과 서태평양의 수온은 왜 달라졌는가? 온난 수역의 두께와 용승을 넣어 설명해 보자.'],
  ['elnino', '엘니뇨와 라니냐', 3, '평상시의 태평양', '예', '평상시에 서태평양에서는 공기가 상승하고 동태평양에서는 하강하는 까닭을 수온과 기압으로 설명해 보자. 이 공기의 움직임은 무역풍과 어떻게 이어져 워커 순환을 이루는가?'],
  ['elnino', '엘니뇨와 라니냐', 4, '엘니뇨와 라니냐', '예', '무역풍을 약하게 한 바로 뒤의 기록을 보자. 무역풍, 북적도 해류와 남적도 해류, 따뜻한 물은 각각 어느 쪽으로 움직이는가? 서쪽에 쌓여 있던 따뜻한 물이 그쪽으로 움직인 까닭은 무엇인가?'],
  ['elnino', '엘니뇨와 라니냐', 5, '엘니뇨와 라니냐', '예', '엘니뇨 때와 라니냐 때 워커 순환의 세기와 공기가 상승하는 곳은 평상시와 어떻게 다른가? 엘니뇨 때 서태평양의 강수량이 달라진 까닭을 공기의 움직임과 기압으로 설명해 보자.'],
  ['elnino', '엘니뇨와 라니냐', 6, '남방진동', '예', '실제 기록에서 엘니뇨와 라니냐로 판정한 때를 하나씩 들고 그 근거를 써 보자. 각 시기에 남방진동 지수는 어떠했으며, 이것은 동서 기압이 어떻게 달라졌다는 뜻인가?'],
  ['elnino', '엘니뇨와 라니냐', 7, '결론', '예', '엘니뇨와 라니냐는 바다의 변화이고 남방진동은 대기의 변화이다. 둘을 하나로 묶어 엘니뇨 남방진동(ENSO)이라고 부르는 까닭을 워커 순환을 넣어 설명해 보자.'],
  ['elnino', '엘니뇨와 라니냐', 8, '더 생각해 보기', '아니요', '이 실험에서는 무역풍의 세기를 직접 바꾸었다. 실제로는 동태평양의 수온이 높아지면 무역풍은 다시 어떻게 달라질까? 이 변화가 이어지면 엘니뇨는 어떻게 될지 설명해 보자.']
];

/* ---------- 선생님 메뉴 ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('탐구 보고서')
    .addItem('처음 설정하기', 'setup')
    .addItem('새 학기 시트 만들기', 'newTerm')
    .addItem('새 실험 질문 넣기', 'addQuestions')
    .addItem('보고서 보기 탭 만들기', 'makeView')
    .addItem('학생 비밀번호 새로 정하기', 'resetPassword')
    .addToUi();
}

/* 여러 번 눌러도 이미 있는 설정과 질문은 바꾸지 않습니다. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(QUESTIONS)) {
    const q = ss.insertSheet(QUESTIONS);
    q.getRange(1, 1, 1, 6).setValues([['실험 id', '실험 이름', '번호', '구분', '필수', '질문']]);
    fillQuestions_(q);
    q.setFrozenRows(1);
    q.setColumnWidth(6, 640);
  }
  if (!ss.getSheetByName(SETTINGS)) {
    const s = ss.insertSheet(SETTINGS, 0);
    s.getRange(1, 1, 4, 3).setValues([
      ['제출 받기', '예', '"아니요"로 바꾸면 접수를 멈춥니다.'],
      ['제출 코드', "'" + (1000 + Math.floor(Math.random() * 9000)), '수업 때 학생에게 알려 주세요. 언제든 바꿀 수 있습니다.'],
      ['현재 학기', '', '메뉴 "새 학기 시트 만들기"를 쓰면 자동으로 채워집니다.'],
      ['기록 시트 주소', '', '학생 보고서가 쌓이는 시트입니다.']
    ]);
    s.setColumnWidth(2, 420);
    s.setColumnWidth(3, 420);
  }
  if (!readSettings_()['기록 시트 주소']) newTerm();
  prepare_();
}

/* 모범답안, 비밀번호, 학기 목록 탭을 갖춥니다. 이미 있는 내용은 바꾸지 않습니다. */
function prepare_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tab = (name, head, widths) => {
    let t = ss.getSheetByName(name);
    if (t) return t;
    t = ss.insertSheet(name, ss.getNumSheets());
    t.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    t.setFrozenRows(1);
    widths.forEach((w, i) => t.setColumnWidth(i + 1, w));
    return t;
  };
  const append = (t, rows) => {
    if (!rows.length) return 0;
    const at = t.getLastRow() + 1, need = at + rows.length - 1 - t.getMaxRows();
    if (need > 0) t.insertRowsAfter(t.getMaxRows(), need);
    t.getRange(at, 1, rows.length, rows[0].length).setValues(rows);
    return at;
  };
  const qs = ss.getSheetByName(QUESTIONS).getDataRange().getDisplayValues().slice(1).filter(r => r[0].trim() && r[5].trim());

  const m = tab(MODEL, ['실험 id', '실험 이름', '번호', '질문', '모범답안'], [90, 150, 50, 420, 620]);
  const have = m.getDataRange().getDisplayValues().map(r => r[0].trim() + '|' + r[2].trim());
  append(m, qs.filter(r => have.indexOf(r[0].trim() + '|' + r[2].trim()) < 0).map(r => [r[0], r[1], r[2], r[5], '']));
  m.getRange('D:E').setWrap(true).setVerticalAlignment('top');

  const o = tab(OPEN, ['실험 id', '실험 이름', '공개'], [90, 200, 70]);
  const known = o.getDataRange().getDisplayValues().map(r => r[0].trim());
  const fresh = qs.filter((r, i) => known.indexOf(r[0].trim()) < 0 && qs.findIndex(x => x[0].trim() === r[0].trim()) === i).map(r => [r[0], r[1], false]);
  const at = append(o, fresh);
  if (at) o.getRange(at, 3, fresh.length, 1).insertCheckboxes();

  tab(PASS, ['학년도', '학번', '확인값', '정한 시각'], [90, 90, 320, 150]).getRange('A:B').setNumberFormat('@');
  const t = tab(TERMS, ['학기', '기록 시트 주소'], [120, 620]), set = readSettings_();
  t.getRange('A:A').setNumberFormat('@');
  if (set['기록 시트 주소']) {
    if (!t.getDataRange().getDisplayValues().some(r => r[1].trim() === set['기록 시트 주소'].trim())) append(t, [[set['현재 학기'], set['기록 시트 주소']]]);
    buildView_(SpreadsheetApp.openByUrl(set['기록 시트 주소']));
  }
}

/* 질문 탭에 아직 없는 실험의 질문만 아래에 덧붙입니다. 이미 있는 질문은 그대로 둡니다.
   새 기능에 필요한 탭도 함께 갖추므로, 새 Code.gs를 붙여 넣은 뒤에는 이 메뉴 하나만 누르면 됩니다. */
function addQuestions() {
  const ui = SpreadsheetApp.getUi();
  const q = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(QUESTIONS);
  if (!q) { ui.alert('"처음 설정하기"를 먼저 눌러 주세요.'); return; }
  const names = fillQuestions_(q);
  prepare_();
  ui.alert((names.length ? '질문을 넣었습니다: ' + names.join(', ') + '.' : '새로 넣을 질문은 없습니다.') + ' 모범답안, 비밀번호, 학기 목록 탭도 준비되어 있습니다.');
}

function fillQuestions_(q) {
  const have = q.getDataRange().getDisplayValues().map(r => r[0].trim());
  const rows = FIRST_QUESTIONS.filter(r => have.indexOf(r[0]) < 0);
  if (!rows.length) return [];
  const need = q.getLastRow() + rows.length - q.getMaxRows();
  if (need > 0) q.insertRowsAfter(q.getMaxRows(), need);
  q.getRange(q.getLastRow() + 1, 1, rows.length, 6).setValues(rows);
  return rows.map(r => r[1]).filter((n, i, all) => all.indexOf(n) === i);
}

function newTerm() {
  const ui = SpreadsheetApp.getUi();
  if (!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS)) { ui.alert('"처음 설정하기"를 먼저 눌러 주세요.'); return; }
  const r = ui.prompt('새 학기 시트 만들기', '학기 이름을 써 주세요. 예: 2027-1', ui.ButtonSet.OK_CANCEL);
  const name = r.getResponseText().trim();
  if (r.getSelectedButton() !== ui.Button.OK || !name) return;
  const file = SpreadsheetApp.create('탐구 보고서 ' + name);
  const before = readSettings_()['현재 학기'], closed = before.trim() && year_(before) !== year_(name) && closeModels_();
  writeSetting_('현재 학기', "'" + name);
  writeSetting_('기록 시트 주소', file.getUrl());
  prepare_();
  ui.alert('이제 보고서가 "탐구 보고서 ' + name + '" 시트에 쌓입니다. 주소는 설정 탭에 있고, 이전 학기 시트는 그대로 남아 있습니다.' + (closed ? ' 학년도가 바뀌어 공개했던 모범답안은 모두 비공개로 돌려놓았습니다.' : ''));
}

/* 새 학생들이 탐구 전에 모범답안을 보지 않도록, 학년도가 바뀌면 공개를 모두 풉니다. */
function closeModels_() {
  const o = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(OPEN), n = o ? o.getLastRow() - 1 : 0;
  if (n < 1) return false;
  const box = o.getRange(2, 3, n, 1), on = box.getValues().some(r => r[0] === true);
  if (on) box.setValues(box.getValues().map(() => [false]));
  return on;
}

/* 비밀번호를 잊은 학생에게 새 번호를 정해 줍니다. */
function resetPassword() {
  const ui = SpreadsheetApp.getUi();
  if (!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PASS)) { ui.alert('"새 실험 질문 넣기"를 먼저 눌러 주세요.'); return; }
  const r = ui.prompt('학생 비밀번호 새로 정하기', '이번 학년도 학생의 학번을 써 주세요.', ui.ButtonSet.OK_CANCEL);
  const no = r.getResponseText().trim();
  if (r.getSelectedButton() !== ui.Button.OK || !no) return;
  const year = year_(readSettings_()['현재 학기']);
  if (!accounts_().some(a => a.year === year && a.no === no) && !hasReport_(no)) { ui.alert('학번 ' + no + '의 제출을 찾지 못했습니다. 학번을 확인해 주세요.'); return; }
  let pw;
  do { pw = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1000000).padStart(6, '0'); } while (weak_(pw));
  savePassword_(year, no, pw);
  CacheService.getScriptCache().remove('miss' + no);
  ui.alert('학번 ' + no + '의 새 비밀번호는 ' + pw + '입니다. 학생에게만 알려 주세요. 이 창을 닫으면 다시 볼 수 없습니다.');
}

/* 지금 학기 기록 시트에 "보고서 보기" 탭을 만듭니다. 이미 있으면 새로 고칩니다. */
function makeView() {
  const ui = SpreadsheetApp.getUi();
  const url = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS) && readSettings_()['기록 시트 주소'];
  if (!url) { ui.alert('"처음 설정하기"를 먼저 눌러 주세요.'); return; }
  const file = SpreadsheetApp.openByUrl(url);
  buildView_(file);
  ui.alert('"' + file.getName() + '" 시트에 "보고서 보기" 탭을 만들었습니다. 그 탭에서 학번을 고르면 보고서가 펼쳐집니다.');
}

/* 수식으로만 되어 있어 새 제출이 오면 저절로 바뀝니다. 학생마다 "최신" 제출을 보여 줍니다. */
function buildView_(file) {
  const v = file.getSheetByName(VIEW) || file.insertSheet(VIEW, 0);
  const names = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(QUESTIONS).getDataRange().getDisplayValues().slice(1)
    .map(r => r[1].trim()).filter((n, i, all) => n && all.indexOf(n) === i);
  const tab = `"'"&$B$1&"'!`, row = `INDIRECT(${tab}D"&$B$4&":"&$B$4)`, head = `INDIRECT(${tab}D1:1")`;
  const pick = what => `=IF(ISNUMBER($B$4),TRANSPOSE(FILTER(${what},${head}<>"제출번호",${row}<>"")),"")`;

  v.getRange('A1:A4').setValues([['실험'], ['학번'], ['제출 시각'], ['기록 시트의 줄 번호']]);
  v.getRange('A5').setValue('피드백 쓰기');
  v.getRange('B5').setFormula(`=IFERROR(IF(ISNUMBER($B$4),HYPERLINK("#gid="&VLOOKUP($B$1,$F$2:$G,2,FALSE)&"&range=F"&$B$4,"여기를 눌러 이 학생의 피드백 칸으로 가기"),""),"")`);
  const tabs = file.getSheets().filter(t => names.indexOf(t.getName()) >= 0);
  tabs.forEach(feedColumn_);
  v.getRange('F1:G1').setValues([['실험 탭', '탭 번호']]);
  if (tabs.length) v.getRange(2, 6, tabs.length, 2).setValues(tabs.map(t => [t.getName(), t.getSheetId()]));
  v.hideColumns(6, 2);
  v.getRange('B2').setNumberFormat('@');
  if (names.indexOf(v.getRange('B1').getDisplayValue()) < 0) v.getRange('B1').setValue(names[0] || '');
  v.getRange('B3').setFormula(`=IF(ISNUMBER($B$4),INDIRECT(${tab}A"&$B$4),"")`).setNumberFormat('yyyy-mm-dd hh:mm');
  v.getRange('B4').setFormula(`=IFERROR(MATCH($B$2&"|최신",ARRAYFORMULA(INDIRECT(${tab}B1:B")&"|"&INDIRECT(${tab}C1:C")),0),"제출 없음")`);
  v.getRange('A6').setFormula(pick(head));
  v.getRange('B6').setFormula(pick(row));
  v.getRange('D1').setFormula('="제출한 학번 ("&COUNTA(D2:D)-COUNTBLANK(D2)&"명)"');
  v.getRange('D2').setFormula(`=IFERROR(SORT(UNIQUE(FILTER(INDIRECT(${tab}B2:B"),INDIRECT(${tab}C2:C")="최신"))),"")`);

  v.getRange('B1').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).build());
  v.getRange('B2').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(v.getRange('D2:D'), true).setAllowInvalid(true).build());

  v.setColumnWidth(1, 300); v.setColumnWidth(2, 620); v.setColumnWidth(3, 30); v.setColumnWidth(4, 150);
  v.getRange('A:B').setWrap(true).setVerticalAlignment('top').setHorizontalAlignment('left');
  v.getRange('A:A').setFontWeight('bold');
  v.getRange('B1:B2').setBackground('#fff2cc').setFontWeight('bold');
  v.getRange('D1').setFontWeight('bold');
}

/* ---------- 모음웹과 주고받기 ---------- */

/* 질문 목록 보내기 */
function doGet(e) {
  try {
    const list = readQuestions_(String(e.parameter.exp || ''));
    return json_({
      ok: true,
      api: SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PASS) ? 2 : 1,     // 2: 내 보고서를 쓸 수 있음
      open: isOpen_(readSettings_()),
      questions: list.map(q => q.required ? { n: q.n, group: q.group, text: q.text } : { n: q.n, group: q.group, optional: true, text: q.text })
    });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: '질문을 불러오지 못했어요.' });
  }
}

/* 보고서 받기 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (e.postData.contents.length > 60000) return fail_('내용이 너무 길어요. 줄여서 다시 내 주세요.');
    const d = JSON.parse(e.postData.contents);
    if (d.action === 'mine') return mine_(d, lock);
    const set = readSettings_();
    if (!isOpen_(set)) return fail_('지금은 보고서를 받고 있지 않아요. 선생님께 확인해 주세요.');
    if (String(d.code).trim() !== String(set['제출 코드']).trim()) return fail_('제출 코드가 맞지 않아요. 선생님이 알려 주신 코드를 확인해 주세요.');
    const no = String(d.no), sid = String(d.sid), pw = String(d.pw || '');
    if (!/^\d{3,8}$/.test(no)) return fail_('학번을 숫자로 써 주세요.');
    if (!/^[0-9a-f]{24}$/.test(sid)) return fail_('제출하지 못했어요. 새로고침한 뒤 다시 내 주세요.');
    const qs = readQuestions_(String(d.exp));
    if (!qs.length) return fail_('이 실험의 질문이 설정 시트에 없어요. 선생님께 알려 주세요.');
    const answers = d.answers || {};
    const miss = qs.find(q => q.required && !String(answers[q.n] || '').trim());
    if (miss) return fail_(miss.n + '번 답을 써 주세요.');
    const records = (Array.isArray(d.records) ? d.records : []).slice(0, 30)
      .map((r, i) => (i + 1) + '회: ' + String(r).slice(0, 200)).join('\n');

    if (!lock.tryLock(25000)) return fail_('한꺼번에 많이 내고 있어요. 잠시 뒤 다시 눌러 주세요.');
    const year = year_(set['현재 학기']), mine = accounts_().find(a => a.year === year && a.no === no);
    if (mine) {
      const bad = check_(no, pw, [mine]).error;
      if (bad) return fail_(bad === WRONG ? '이 학번으로 정해 둔 비밀번호와 달라요. 학번과 비밀번호를 확인해 주세요. 잊었다면 선생님께 말씀드리세요.' : bad);
    } else {
      if (weak_(pw)) return fail_('비밀번호는 123456이나 111111처럼 쉬운 번호 말고 다른 숫자 6자리로 정해 주세요.');
      if (d.first !== true) return json_({ ok: false, first: true });       // 처음 내는 학번이면 비밀번호를 한 번 더 확인합니다.
      savePassword_(year, no, pw);
    }
    const sh = recordSheet_(set['기록 시트 주소'], qs[0].name);
    const head = headers_(sh, qs);
    const lastRow = sh.getLastRow();
    if (lastRow > 1) {
      const old = sh.getRange(2, 1, lastRow - 1, FIXED.length).getDisplayValues();
      if (old.some(r => r[4] === sid)) return json_({ ok: true });      // 같은 제출이 다시 온 경우
      old.forEach((r, i) => { if (r[1] === no && r[2]) sh.getRange(i + 2, 3).setValue(''); });
    }
    const row = head.map(() => '');
    row[0] = new Date(); row[1] = "'" + no; row[2] = '최신'; row[3] = text_(records); row[4] = "'" + sid;
    qs.forEach(q => { row[head.indexOf(title_(q))] = text_(String(answers[q.n] || '').slice(0, 2000)); });
    sh.getRange(lastRow + 1, 1, 1, row.length).setValues([row]);
    sh.getRange(lastRow + 1, 1).setNumberFormat('yyyy-mm-dd hh:mm');
    SpreadsheetApp.flush();
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return fail_('처리하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  } finally {
    lock.releaseLock();
  }
}

/* 학생이 자기 보고서 다시 보기. 학번과 비밀번호가 맞을 때만 보냅니다. */
function mine_(d, lock) {
  const no = String(d.no), pw = String(d.pw || '');
  if (!/^\d{3,8}$/.test(no) || !/^\d{6}$/.test(pw)) return fail_('학번과 비밀번호 숫자 6자리를 써 주세요.');
  if (!lock.tryLock(25000)) return fail_('한꺼번에 많이 보고 있어요. 잠시 뒤 다시 눌러 주세요.');
  const who = check_(no, pw, accounts_().filter(a => a.no === no));
  lock.releaseLock();
  if (who.error) return fail_(who.error);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const qs = ss.getSheetByName(QUESTIONS).getDataRange().getDisplayValues().slice(1).filter(r => r[0].trim() && r[5].trim());
  const open = {}, model = {};
  ss.getSheetByName(OPEN).getDataRange().getValues().slice(1).forEach(r => { open[String(r[0]).trim()] = r[2] === true; });
  ss.getSheetByName(MODEL).getDataRange().getDisplayValues().slice(1).forEach(r => { model[r[0].trim() + '|' + r[2].trim()] = r[4].trim(); });
  const idOf = {};
  qs.forEach(r => { idOf[r[1].trim() || r[0].trim()] = r[0].trim(); });

  const reports = [], years = who.years;
  /* 학번은 학년도마다 주인이 바뀌므로, 비밀번호가 맞은 학년도의 시트만 찾습니다. */
  ss.getSheetByName(TERMS).getDataRange().getDisplayValues().slice(1).filter(t => t[1].trim() && years.indexOf(year_(t[0])) >= 0).forEach(t => {
    let file;
    try { file = SpreadsheetApp.openByUrl(t[1].trim()); } catch (err) { console.error('열 수 없는 기록 시트: ' + t[0], err); return; }
    file.getSheets().filter(sh => idOf[sh.getName()]).forEach(sh => {
      const all = sh.getDataRange().getDisplayValues(), head = all[0], f = head.indexOf(FEED);
      const rows = all.slice(1).filter(r => r[1].trim() === no);
      const r = rows.filter(x => x[2]).pop();
      if (!r) return;
      const exp = idOf[sh.getName()], list = qs.filter(q => q[0].trim() === exp);
      const answerOf = q => (open[exp] && model[exp + '|' + q[2].trim()]) || '';
      const items = [];
      head.forEach((h, i) => {
        if (i < FIXED.length || i === f || !h) return;
        const q = list.find(x => title_({ n: Number(x[2]), text: x[5].trim() }) === h);
        if (r[i].trim() || (q && answerOf(q))) items.push({ q: h, a: r[i], model: q ? answerOf(q) : '' });
      });
      items.sort((a, b) => parseInt(a.q, 10) - parseInt(b.q, 10));
      const noted = f < 0 ? [] : rows.filter(x => x[f].trim()), last = noted[noted.length - 1];
      const out = { exp: exp, name: sh.getName(), term: t[0], at: r[0], records: r[3], items: items };
      if (last) { out.feedback = last[f].trim(); if (last !== r) out.feedbackFor = last[0]; }   // 고쳐 낸 뒤에도 앞 제출에 받은 피드백을 보여 줍니다.
      reports.push(out);
    });
  });
  reports.sort((a, b) => a.at < b.at ? 1 : -1);
  return json_({ ok: true, reports: reports });
}

/* ---------- 비밀번호 ---------- */

const WRONG = '학번이나 비밀번호가 맞지 않아요. 아직 보고서를 낸 적이 없다면 먼저 제출해 주세요.';

/* 학기 이름 "2027-1"의 학년도는 2027입니다. */
const year_ = term => (String(term).match(/\d{4}/) || [String(term).trim()])[0];
const weak_ = pw => !/^\d{6}$/.test(pw) || /^(\d)\1{5}$/.test(pw) || '01234567890'.indexOf(pw) >= 0 || '09876543210'.indexOf(pw) >= 0;

/* 비밀번호는 그대로 적어 두지 않고, 이 스크립트만 아는 열쇠로 바꾼 확인값만 시트에 남깁니다. */
function seal_(year, no, pw) {
  const store = PropertiesService.getScriptProperties();
  let key = store.getProperty('PASS_KEY');
  if (!key) { key = Utilities.getUuid() + Utilities.getUuid(); store.setProperty('PASS_KEY', key); }
  return Utilities.base64Encode(Utilities.computeHmacSha256Signature(year + '|' + no + '|' + pw, key));
}

function accounts_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PASS).getDataRange().getDisplayValues().slice(1)
    .map((r, i) => ({ year: r[0].trim(), no: r[1].trim(), seal: r[2].trim(), row: i + 2 })).filter(a => a.no);
}

function savePassword_(year, no, pw) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PASS), old = accounts_().find(a => a.year === year && a.no === no);
  const at = old ? old.row : sh.getLastRow() + 1;
  if (at > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
  sh.getRange(at, 1, 1, 2).setNumberFormat('@');
  sh.getRange(at, 1, 1, 4).setValues([[year, no, seal_(year, no, pw), new Date()]]);
  SpreadsheetApp.flush();
}

/* 잠금(lock)을 잡은 상태에서 부릅니다. 한 학번에 10분 동안 5번 틀리면 잠시 막습니다. */
function check_(no, pw, list) {
  const cache = CacheService.getScriptCache(), key = 'miss' + no, n = Number(cache.get(key) || 0);
  if (n >= 5) return { error: '비밀번호가 여러 번 틀려서 잠시 막았어요. 10분 뒤에 다시 해 주세요.' };
  const years = list.filter(a => a.seal === seal_(a.year, no, pw)).map(a => a.year);
  if (!years.length) { cache.put(key, String(n + 1), 600); return { error: WRONG }; }
  cache.remove(key);
  return { years: years };
}

function hasReport_(no) {
  return SpreadsheetApp.openByUrl(readSettings_()['기록 시트 주소']).getSheets()
    .some(sh => sh.getRange('B1').getDisplayValue() === FIXED[1] && sh.getDataRange().getDisplayValues().some(r => r[1].trim() === no));
}

/* ---------- 도우미 ---------- */

const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const fail_ = error => json_({ ok: false, error: error });
const title_ = q => q.n + '. ' + q.text;
const isOpen_ = set => String(set['제출 받기']).trim() === '예' && !!set['기록 시트 주소'];
/* 학생이 쓴 글이 =, +, -, @로 시작해도 수식으로 실행되지 않게 합니다. */
const text_ = s => /^[=+\-@']/.test(s) ? "'" + s : s;

function readSettings_() {
  const out = {};
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS).getDataRange().getDisplayValues()
    .forEach(r => { out[r[0].trim()] = r[1]; });
  return out;
}

function writeSetting_(name, value) {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS);
  const i = s.getDataRange().getDisplayValues().findIndex(r => r[0].trim() === name);
  s.getRange((i < 0 ? s.getLastRow() : i) + 1, 1, 1, 2).setValues([[name, value]]);
}

function readQuestions_(exp) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(QUESTIONS).getDataRange().getDisplayValues().slice(1)
    .filter(r => exp && r[0].trim() === exp && r[5].trim())
    .map(r => ({ name: r[1].trim() || exp, n: Number(r[2]), group: r[3].trim(), required: r[4].trim() !== '아니요', text: r[5].trim() }));
}

function recordSheet_(url, name) {
  const ss = SpreadsheetApp.openByUrl(url);
  const sh = ss.getSheetByName(name);
  if (sh) { feedColumn_(sh); return sh; }
  const made = ss.insertSheet(name, ss.getNumSheets());
  made.getRange(1, 1, 1, FIXED.length + 1).setValues([FIXED.concat(FEED)]);
  made.setColumnWidth(6, 300);
  made.setFrozenRows(1);
  made.setFrozenColumns(2);
  const v = ss.getSheetByName(VIEW);                       // "피드백 쓰기" 링크가 새 탭을 찾을 수 있게 적어 둡니다.
  if (v) v.getRange(v.getRange('F1:F').getDisplayValues().filter(r => r[0]).length + 1, 6, 1, 2).setValues([[name, made.getSheetId()]]);
  return made;
}

/* 예전에 만든 실험 탭에 피드백 열이 없으면 넣습니다. 이미 있는 답은 오른쪽으로 한 칸 옮겨질 뿐 그대로입니다. */
function feedColumn_(sh) {
  if (sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].indexOf(FEED) >= 0) return;
  sh.insertColumnAfter(FIXED.length);
  sh.getRange(1, FIXED.length + 1).setValue(FEED);
  sh.setColumnWidth(FIXED.length + 1, 300);
}

/* 질문 문장이 바뀌면 새 열을 만들어, 답이 언제나 그때의 질문 아래에 놓이게 합니다. */
function headers_(sh, qs) {
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const add = qs.map(title_).filter(t => head.indexOf(t) < 0);
  if (add.length) {
    const need = head.length + add.length - sh.getMaxColumns();
    if (need > 0) sh.insertColumnsAfter(sh.getMaxColumns(), need);
    sh.getRange(1, head.length + 1, 1, add.length).setValues([add]);
  }
  return head.concat(add);
}
