/* 페이지: 자리요(pages/chob334-cpu/index.html)   만든 사람: 김경빈(chob334-cpu)
   맡은 기능: 플러스원 페이지(쓰는 API: 대전광역시_주차장조회서비스, Parking_KEY)
   수업 밖 문법: 없음
   생성형 AI 사용 기록: 있음(내 사이트 README.md의 생성형 AI 사용 내역에 기록) */

const map = L.map("map").setView([36.3504, 127.3845], 12); // 초기 좌표: 대전광역시청 근처
L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
  attribution: "© Google"
}).addTo(map);
const markers = L.layerGroup().addTo(map);

let lastLat = null;
let lastLon = null;
let lastPlaceText = "";

// 다양한 공공데이터 JSON 구조에서 주차장 배열 추출
function extractParkingItems(data) {
  const candidates = [
    data && data.response && data.response.body && data.response.body.items && data.response.body.items.item,
    data && data.response && data.response.body && data.response.body.items,
    data && data.getPakpList1 && data.getPakpList1.body && data.getPakpList1.body.items && data.getPakpList1.body.items.item,
    data && data.getPakpList1 && data.getPakpList1.body && data.getPakpList1.body.items,
    data && data.body && data.body.items && data.body.items.item,
    data && data.body && data.body.items,
    data && data.items,
    data && data.data
  ];

  for (const c of candidates) {
    if (Array.isArray(c) && c.length > 0) return c;
    if (c && typeof c === "object" && !Array.isArray(c)) return [c];
  }
  return [];
}

async function findParking(lat, lon) {
  const result = document.getElementById("result");
  const key = getKey("Parking_KEY");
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
      "&pageNo=1&numOfRows=100&type=json";

    // 2. 불러오기
    const data = await fetchJSON(url);
    console.log("주차장 API 응답:", data);

    // 3. 응답 경로 찾기 및 거리 계산
    const items = extractParkingItems(data);
    const list = [];

    for (const p of items) {
      const charge = p.parkingchrgeInfo || p.chrgeInfo || "";
      if (onlyFree && charge !== "무료") continue;

      const pLat = Number(p.latitude || p.lat || p.la || p.wgs84Lat || p.ypos);
      const pLon = Number(p.longitude || p.lot || p.lon || p.lo || p.wgs84Lon || p.xpos);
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

    // API에서 0건이 온 경우 원인 확인용 안내 표시
    if (items.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "API에서 받은 주차장 데이터가 0건입니다. 응답: " + JSON.stringify(data).slice(0, 140));
      return;
    }

    // 4-A. 좌표가 있는 주차장이 있는 경우: 거리순 최대 3개 표시
    if (list.length > 0) {
      setState(result, "done", "");
      let html = "<ul>";
      let count = 0;
      for (const entry of list) {
        if (count === 3) break;
        const p = entry.item;
        const name = p.prkplceNm || p.parkNm || p.parkingNm || "이름 없음";
        const address = p.rdnmadr || p.lnmadr || p.adres || p.addr || "주소 없음";
        const distance = " (" + entry.dist + "m)";

        L.marker([entry.lat, entry.lon]).addTo(markers).bindPopup(escapeHTML(name));
        html += "<li><b>" + escapeHTML(name) + "</b>" + distance + "<br>" + escapeHTML(address) + "</li>";
        count = count + 1;
      }
      html += "</ul>";
      result.innerHTML = html;
      return;
    }

    // 4-B. API 데이터에 좌표 필드가 없는 경우: 주소로 위치 찾아 최대 3개 표시
    const matched = [];
    for (const p of items) {
      const charge = p.parkingchrgeInfo || p.chrgeInfo || "";
      if (onlyFree && charge !== "무료") continue;
      const name = p.prkplceNm || p.parkNm || p.parkingNm || "";
      const address = p.rdnmadr || p.lnmadr || p.adres || p.addr || "";
      if (lastPlaceText !== "" && (address.includes(lastPlaceText) || name.includes(lastPlaceText))) {
        matched.push(p);
      }
    }

    const targets = matched.length > 0 ? matched : items;
    const geocoded = [];
    for (const p of targets) {
      if (geocoded.length === 3) break;
      const address = p.rdnmadr || p.lnmadr || p.adres || p.addr || "";
      if (address === "") continue;
      const geoUrl =
        "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
        encodeURIComponent(address);
      const geoData = await fetchJSON(geoUrl);
      if (geoData.length > 0) {
        const gLat = Number(geoData[0].lat);
        const gLon = Number(geoData[0].lon);
        const dy = (gLat - lastLat) * 111000;
        const dx = (gLon - lastLon) * 89400;
        const dist = Math.round(Math.sqrt(dx * dx + dy * dy));
        geocoded.push({ item: p, dist: dist, lat: gLat, lon: gLon });
      }
    }
    geocoded.sort((a, b) => a.dist - b.dist);

    if (geocoded.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "주변 주차장 주소를 지도 좌표로 찾지 못했습니다.");
      return;
    }

    setState(result, "done", "");
    let html = "<ul>";
    for (const entry of geocoded) {
      const p = entry.item;
      const name = p.prkplceNm || p.parkNm || p.parkingNm || "이름 없음";
      const address = p.rdnmadr || p.lnmadr || p.adres || p.addr || "주소 없음";
      const distance = " (" + entry.dist + "m)";

      L.marker([entry.lat, entry.lon]).addTo(markers).bindPopup(escapeHTML(name));
      html += "<li><b>" + escapeHTML(name) + "</b>" + distance + "<br>" + escapeHTML(address) + "</li>";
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

  lastPlaceText = text;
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
  lastPlaceText = "";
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