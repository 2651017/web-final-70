# 자리요-대전광역시 주차장 찾기
- 한 줄 소개 : 내 위치나 검색한 장소 주변의 가장 가까운 대전광역시 주차장 최대 3곳을 지도와 주소로 안내하는 페이지
- 만든 사람 : chob334-cpu

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| 대전광역시_주차장조회서비스 | 대전광역시 (공공데이터포털) | `https://apis.data.go.kr/6300000/GetPakpListService1/getPakpList1?serviceKey=KEY&pageNo=1&numOfRows=500&type=json` | `Parking_KEY` | 공공데이터포털(data.go.kr), 자동승인(즉시 발급) |
| Nominatim 지오코딩 API | OpenStreetMap | `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=목원대학교` | 불필요(무료 공개 API) | 별도 발급 불필요 |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "chob334-cpu", name: "자리요" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- 주차장 정보: 공공데이터포털 - 대전광역시_주차장조회서비스 (제공기관: 대전광역시, 이용허락범위 제한 없음)
- 지도 및 위치 검색: Google Maps 타일, Leaflet, OpenStreetMap Nominatim