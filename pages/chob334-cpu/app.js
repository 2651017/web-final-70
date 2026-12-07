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
let lastKeyword = "";

async function findNearby(lat, lon) {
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
    const url =
      "https://apis.data.go.kr/6300000/GetPakpListService1/getPakpList1?serviceKey=" +
      key +
      "&pageNo=1&numOfRows=300&type=json&_type=json";

    const data = await fetchJSON(url);
    const body = (data.response && data.response.body) || data.body || data;
    const rawItems = (body && body.items && (body.items.item || body.items)) || body.item || body.data || [];
    const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];

    // 1) 좌표가 있는 주차장 거리 계산
    const list = [];
    for (const p of items) {
      if (onlyFree && p.parkingchrgeInfo !== "무료") continue;
      const pLat = Number(p.latitude || p.lat || p.la);
      const pLon = Number(p.longitude || p.lot || p.lon || p.lo);
      if (pLat > 0 && pLon > 0) {
        const dy = (pLat - lastLat) * 111000;
        const dx = (pLon - lastLon) * 89400;
        const dist = Math.round(Math.sqrt(dx * dx + dy * dy));
        list.push({ item: p, dist: dist, lat: pLat, lon: pLon });
      }
    }

    // 2) API 데이터에 좌표가 비어 있는 경우 주소로 위치 변환
    if (list.length === 0 && items.length > 0) {
      const candidates = [];
      for (const p of items) {
        if (onlyFree && p.parkingchrgeInfo !== "무료") continue;
        const addr = p.rdnmadr || p.lnmadr || "";
        const name = p.prkplceNm || "";
        if (lastKeyword !== "" && (addr.includes(lastKeyword) || name.includes(lastKeyword))) {
          candidates.push(p);
        }
      }
      const targets = candidates.length > 0 ? candidates : items;
      for (const p of targets) {
        if (list.length === 3) break;
        if (onlyFree && p.parkingchrgeInfo !== "무료") continue;
        const addr = p.rdnmadr || p.lnmadr || "";
        if (addr === "") continue;
        const geoUrl =
          "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
          encodeURIComponent(addr);
        const geo = await fetchJSON(geoUrl);
        if (geo.length > 0) {
          const gLat = Number(geo[0].lat);
          const gLon = Number(geo[0].lon);
          const dy = (gLat - lastLat) * 111000;
          const dx = (gLon - lastLon) * 89400;
          const dist = Math.round(Math.sqrt(dx * dx + dy * dy));
          list.push({ item: p, dist: dist, lat: gLat, lon: gLon });
        }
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
  lastKeyword = text;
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
    findNearby(data[0].lat, data[0].lon);
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

document.getElementById("locBtn").addEventListener("click", () => {
  const result = document.getElementById("result");
  lastKeyword = "";
  setState(result, "loading", "내 위치 확인 중...");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      findNearby(pos.coords.latitude, pos.coords.longitude);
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
    findNearby(lastLat, lastLon);
  }
});

setState(document.getElementById("result"), "empty", "'내 위치로 찾기'를 누르거나 지역을 검색해 보세요.");