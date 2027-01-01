/* 과목과 실험 목록. 이 파일만 고치면 첫 화면이 바뀝니다.
   - 실험을 다른 과목으로 옮기기: 그 실험의 subjects 값을 바꿉니다. 여러 과목을 적으면 양쪽에 모두 보입니다.
   - 실험 추가: sims/새이름/ 폴더에 index.html과 thumb.svg를 넣고, EXPERIMENTS에 한 묶음을 추가합니다.
   - id는 주소(#coriolis)로 쓰입니다. 나중에 보고서 기록을 구분하는 이름도 되므로 한번 공개하면 바꾸지 마세요. */

const SUBJECTS = [
  { id: 'planetary', name: '행성우주과학', grade: '3학년 선택' },
  { id: 'earth-system', name: '지구시스템과학', grade: '2학년 선택' },
  { id: 'earth', name: '지구과학', grade: '2학년 선택' },
  { id: 'science2', name: '통합과학2', grade: '1학년 공통' },
  { id: 'science1', name: '통합과학1', grade: '1학년 공통' }
];

const EXPERIMENTS = [
  {
    id: 'coriolis',
    title: '회전원판과 전향 효과',
    subjects: ['earth-system'],
    question: '도는 판 위에서 굴린 쇠구슬은 어떤 자국을 남길까?',
    controls: ['회전 방향', '회전 속도', '구슬 속도']
  },
  {
    id: 'foucault',
    title: '위도별 푸코 진자',
    subjects: ['earth-system'],
    question: '서울과 북극에서 진자의 진동면은 얼마나 다르게 돌까?',
    controls: ['위도', '시간 빠르기']
  },
  {
    id: 'wind',
    title: '지균풍과 경도풍',
    subjects: ['earth-system'],
    question: '힘이 평형을 이루면 바람은 어느 쪽으로 불까?',
    controls: ['위도', '등압선 간격', '마찰력', '고기압·저기압']
  },
  {
    id: 'exoplanet',
    title: '외계 행성 찾기 1: 탐사 방법의 원리',
    subjects: ['planetary'],
    question: '보이지 않는 행성을 별빛만으로 어떻게 찾아낼까?',
    controls: ['행성 질량과 크기', '별 크기', '궤도 반지름', '기울기']
  },
  {
    id: 'exomap',
    title: '외계 행성 찾기 2: 발견 지도',
    subjects: ['planetary'],
    question: '방법마다 잘 찾는 행성은 어떻게 다를까?',
    controls: ['행성 질량', '궤도 반지름', '별빛 가리기']
  },
  {
    id: 'strata',
    title: '암석 나이 구하기 1: 지층의 순서',
    subjects: ['earth'],
    question: '땅속 모습만 보고 무엇이 먼저 생겼는지 알 수 있을까?',
    controls: ['퇴적', '침식', '관입', '기울어짐', '습곡', '단층의 순서']
  },
  {
    id: 'rockage',
    title: '암석 나이 구하기 2: 절대연령',
    subjects: ['earth'],
    question: '줄어드는 원자로 몇억 년 전을 어떻게 잴까?',
    controls: ['동위원소 종류', '원자 수', '온도와 압력', '시료를 캘 곳']
  },
  {
    id: 'cannon',
    title: '뉴턴의 대포: 인공위성과 달',
    subjects: ['science1'],
    question: '달과 인공위성은 왜 땅으로 떨어지지 않을까?',
    controls: ['쏘는 속력', '대포의 높이', '중력 끄기']
  },
  {
    id: 'greenhouse',
    title: '온실효과와 복사 평형',
    subjects: ['science2'],
    question: '온실 기체가 늘어나면 지구는 왜 더워질까?',
    controls: ['처음 온도', '대기', '온실 기체의 양']
  },
  {
    id: 'elnino',
    title: '엘니뇨와 라니냐: 워커 순환과 남방진동',
    subjects: ['earth'],
    question: '무역풍의 세기가 달라지면 태평양의 바다와 대기는 어떻게 변할까?',
    controls: ['무역풍의 세기', '시간', '실제 관측 시기']
  }
];
