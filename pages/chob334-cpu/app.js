/* 페이지: 자리요(pages/chob334-cpu/index.html)   만든 사람: 김경빈(chob334-cpu)
   맡은 기능: 플러스원 페이지(쓰는 API: 대전광역시_주차장조회서비스, DATA_GO_KR_KEY)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 없음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

// app.js : 키가 필요한 API를 불러와 결과 칸에 넣기(4단계). 주석을 따라 여러분이 채웁니다
const map = L.map("map").setView([36.3504, 127.3845], 12); // 초기 좌표: 대전광역시청 근처
L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
  attribution: "© Google"
}).addTo(map);
const markers = L.layerGroup().addTo(map);

let lastLat = null;
let lastLon = null;

async function findParking(lat, lon) {
  const result = document.getElementById("result");
  const key = getKey("Parking_KEY");   // 내 폴더 keys.js의 키(내 API의 키 이름으로 바꿈. 대문자와 밑줄, _KEY로 끝냄)
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 Parking_KEY가 없습니다");
    return;
  }

  lastLat = Number(lat);
  lastLon = Number(lon);
  const onlyFree = document.getElementById("only-free").checked;

  setState(result, "loading", "근처 주차장 검색중...");
  try {
    // 1. 주소 조립
    const url =
      "https://apis.data.go.kr/6300000/GetPakpListService1/getPakpList1?serviceKey=" +
      key +
      "&pageNo=1&numOfRows=500&type=json";
    // 2. 불러오기: const data = await fetchJSON(url);  (XML만 주는 API는 fetchXML(url, "item"))
    const data = await fetchJSON(url);
    console.log("주차장 API 응답:", data);

    const header = data.response && data.response.header;
    if (header && header.resultCode && header.resultCode !== "00") {
      result.innerHTML = "";
      setState(result, "error", "API 오류: " + (header.resultMsg || header.resultCode));
      return;
    }
    // 3. 응답 경로 찾기: console.log(data)로 펼쳐 보며 화면에 쓸 값의 경로를 찾습니다(예: data.response.body.items.item).
    const body = data.response && data.response.body;
    const rawItems = (body && body.items && (body.items.item || body.items)) || body.item || [];
    const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];
    console.log("추출된 주차장 목록:", items);
    const list = [];
    for (const p of items) {
      if (onlyFree && p.parkingchrgeInfo !== "무료") continue;
      const pLat = Number(p.latitude || p.lat || p.la || p.ypos || p.yPos);
      const pLon = Number(p.longitude || p.lot || p.lon || p.lo || p.xpos || p.xPos);
      if (pLat > 0 && pLon > 0) {
        const dy = (pLat - lastLat) * 111000;
        const dx = (pLon - lastLon) * 89400;
        const dist = Math.round(Math.sqrt(dx * dx + dy * dy));
        list.push({ item: p, dist: dist, lat: pLat, lon: pLon });
      }
    }
    list.sort((a, b) => a.dist - b.dist);
    markers.clearLayers();
    map.setView([lastLat, lastLon], 14);
    L.circleMarker([lastLat, lastLon]).addTo(markers);

    if (list.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "근처에 주차장이 없습니다.");
      return;
    }
    // 4. 화면에 넣기: setState(result, "done", "") 뒤 값을 result에 넣습니다(HTML로 넣을 때는 escapeHTML).
    setState(result, "done", "");
    let html = "<ul>";
    let count = 0;
    for (const entry of list) {
      if (count === 3) break;
      const p = entry.item;
      const name = p.prkplceNm || "이름 없음";
      const address = p.rdnmadr || p.lnmadr || "주소 없음";
      const distance = " (" + entry.dist + "m)";

      L.marker([entry.lat, entry.lon]).addTo(markers).bindPopup(escapeHTML(name));
      html += "<li><b>" + escapeHTML(name) + "</b>" + distance + "<br>" + escapeHTML(address) + "</li>";
      count = count + 1;
    }
    html += "</ul>";
    result.innerHTML = html;
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

async function searchPlace(text) {
  const result = document.getElementById("result");
  if (text === "") {
    result.innerHTML = "";
    setState(result, "error", "지역 이름을 입력해 주세요.");
    return;
  }

  setState(result, "loading", "지역을 찾는 중입니다.");
  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
      encodeURIComponent(text);
    const data = await fetchJSON(url);
    if (data.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "지역을 찾지 못했습니다.");
      return;
    }
    findParking(data[0].lat, data[0].lon);
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

document.getElementById("locBtn").addEventListener("click", () => {
  const result = document.getElementById("result");
  setState(result, "loading", "내 위치 확인 중...");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      findParking(pos.coords.latitude, pos.coords.longitude);
    },
    (err) => {
      setState(result, "error", "내 위치를 확인할 수 없습니다(" + err.message + ")");
    },
    { timeout: 7000, maximumAge: 60000 }
  );
});

document.getElementById("searchBtn").addEventListener("click", () => {
  searchPlace(document.getElementById("place").value.trim());
});

document.getElementById("place").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  searchPlace(e.target.value.trim());
});

document.getElementById("only-free").addEventListener("change", () => {
  if (lastLat !== null && lastLon !== null) {
    findParking(lastLat, lastLon);
  }
});

setState(document.getElementById("result"), "empty", "'내 위치로 찾기'를 누르거나 지역을 검색해 보세요.");