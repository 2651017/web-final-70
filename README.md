# 자리요
- 한 줄 소개 : 요즘 상영 영화와 박스오피스 순위를 확인하고, 극장·약속 장소 주변의 가까운 주차장까지 한눈에 찾는 사이트
- 만든 사람 : chob334-cpu
- 사이트 주소 : https://chob334-cpu.github.io/web-final/
- 저장소 주소 : https://github.com/chob334-cpu/web-final
- Velog 글 : https://velog.io/@chob334-cpu/작성한-글-주소
- 키 관리 : 키는 keys.js에 적어 저장소에 함께 올립니다(공개). 브라우저가 부르는 키는 어떻게 해도 배포 사이트에서 보이므로 무료 교육용 키만 씁니다.

## 페이지
| 페이지 | 파일 | 보여 주는 것 |
|---|---|---|
| 보드 | index.html, board.js, board.css | 상영 중 영화, 평점 배지, 검색, 정렬, 찜, 개봉 년도 |
| 박스오피스 | boxoffice.html, boxoffice.js, boxoffice.css | 어제 순위 10편과 포스터, 개봉 일자, 누적 관객, 순위 변동 |
| 상세 | detail.html, detail.js, detail.css | 장르, 상영시간, 줄거리 |
| 플러스원 | pages/chob334-cpu/ | 내 위치 또는 검색한 장소 주변의 가까운 주차장 최대 3곳 지도 및 주소 안내 |

## 사용 API
| API | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 쓰는 페이지 |
|---|---|---|---|---|
| TMDB | TMDB (The Movie Database) | `https://api.themoviedb.org/3/movie/now_playing?api_key=KEY&language=ko-KR&region=KR` | `TMDB_KEY` | 보드, 상세, 박스오피스(포스터) |
| KOBIS | 영화진흥위원회 | `http://www.kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=KEY&targetDt=20261206` | `KOBIS_KEY` | 박스오피스 |
| Geoapify Places & Geocoding API | Geoapify | `https://api.geoapify.com/v2/places?categories=parking&filter=circle:127.3845,36.3504,3000&bias=proximity:127.3845,36.3504&limit=3&lang=ko&apiKey=KEY` | `PARKING_KEY` | 플러스원(자리요) |

## 기능 확인표
| 기능 | 상태(완성, 일부, 없음) | 시연 방법 |
|---|---|---|
| 1 TMDB 실시간 목록 | 완성 | 보드 페이지 접속 시 현재 상영 중인 영화 목록과 평점·포스터가 자동 표시됨 |
| 2 요청을 바꾸는 검색 | 완성 | 보드 상단 검색창에 영화 제목 입력 후 Enter를 누르면 TMDB 검색 API 결과로 목록이 바뀜 |
| 3 정렬 2가지 | 완성 | 보드 상단 정렬 선택 상자에서 제목순·평점순 등 기준을 바꾸면 카드 순서가 즉시 재정렬됨 |
| 4 상세 두 번째 호출(목록에 없던 정보 2개) | 완성 | 영화 카드 클릭 시 상세 페이지로 이동하며 장르, 상영시간, 줄거리를 추가로 불러옴 |
| 5 찜과 찜 모두 지우기 | 완성 | 카드의 ♥ 버튼 클릭 시 빨간색으로 바뀌며 localStorage에 저장되고, '찜 모두 지우기'로 초기화됨 |
| 6 KOBIS 박스오피스 + TMDB 영화 포스터 매칭 | 완성 | 박스오피스 메뉴에서 어제 순위 10편의 관객 수·순위 변동과 TMDB 매칭 포스터가 함께 표시됨 |
| 플러스원 페이지(키가 필요한 API) | 완성 | '내 플러스원' 메뉴에서 '내 위치로 찾기' 또는 지역명 검색 시 Google Maps 타일 지도 위에 거리순 주차장 최대 3곳의 마커와 주소를 표시함 |
| 도전 과제(했다면 이름) | 없음 | - |

## 주고받은 페이지
보낸 PR(아웃바운드: 내 플러스원을 받아 간 사람)

| 받아 간 사람 아이디 | PR 링크 |
|---|---|
| jabcho7 | https://github.com/jabcho7/web-final/pull/2 |
| yeirmkim | https://github.com/YeirmKim/web-final/pull/2 | o
| imzero281 | https://github.com/imzero281/web-final/pull/4 | o
| hywoo325 | https://github.com/hywoo325/web-final/pull/3 | o
| faraaaway | https://github.com/faraaaway/web-final/pull/5 | o
| 2651017 | https://github.com/2651017/web-final/pull/2 |

받은 PR(인바운드: 내 사이트 메뉴에 단 동료 페이지)

| 보낸 사람 아이디 | 페이지 이름 | PR 링크 |
|---|---|---|
| imzero281 | 옷씨 | https://github.com/chob334-cpu/web-final/pull/1 |
| hywoo325 | 대전 탐방 | https://github.com/chob334-cpu/web-final/pull/2 |


## 첫 사용자 의견과 고친 것
- 받은 의견 3줄 :
  1. 영화 카드에서 찜(♥) 버튼을 눌러도 색상이 변하지 않아 찜한 상태인지 구분하기 어렵다는 의견
  2. (두 번째 의견)
  3. (세 번째 의견)
- 고친 것 1개 : `board.css`에 `.like.liked` 스타일을 추가해 찜 버튼을 누르면 하트와 테두리가 빨간색으로 강조되도록 수정함

## 생성형 AI 사용 내역 (없으면 "없음")
- 날짜, 질문 요지, 답변 요약, 채택 여부, 관련 파일 :
- 2026-12-07 / 플러스원 주차장 페이지 지도·거리순 API 연동 / Leaflet + Google Maps 타일 및 Geoapify Places·Geocoding API로 주변 주차장 3곳을 조회하는 코드 구성 / 채택 / `app.js`