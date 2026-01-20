const JSON_URL = "GMP_ICN_departure_arrival_combined.json";

let allData = [];

init();

async function init() {
  const res = await fetch(JSON_URL);
  allData = await res.json();

  // 필터 변경 시 재렌더
  ["day","airline","direction","startTime","duration"]
    .forEach(id =>
      document.getElementById(id)
        .addEventListener("change", render)
    );

  render();
}

// HH:MM → 분
function timeToMin(t) {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function render() {
  const day = document.getElementById("day").value;
  const airline = document.getElementById("airline").value;
  const direction = document.getElementById("direction").value;
  const start = timeToMin(document.getElementById("startTime").value);
  const duration = Number(document.getElementById("duration").value);
  const end = start + duration;

  const filtered = allData.filter(v => {
    // 1. 요일
    if (!v.운항요일.includes(day)) return false;

    // 2. 항공사
    if (airline !== "ALL" && v.항공사 !== airline) return false;

    // 3. 방향
    if (direction !== "ALL" && v.방향 !== direction) return false;

    // 4. 시간대 (출발/도착 기준 자동)
    const timeKey = v.방향 === "출발" ? "출발시간" : "도착시간";
    const t = timeToMin(v[timeKey]);
    if (t === null || t < start || t >= end) return false;

    return true;
  });

  drawTable(filtered);
}

function drawTable(list) {
  const table = document.getElementById("table");
  table.innerHTML = "";

  if (list.length === 0) {
    table.innerHTML = "<tr><td>조건에 맞는 항공편이 없습니다.</td></tr>";
    return;
  }

  const headers = Object.keys(list[0]);
  table.insertAdjacentHTML(
    "beforeend",
    "<tr>" + headers.map(h => `<th>${h}</th>`).join("") + "</tr>"
  );

  list.forEach(row => {
    table.insertAdjacentHTML(
      "beforeend",
      "<tr>" +
        headers.map(h => `<td>${row[h] ?? ""}</td>`).join("") +
      "</tr>"
    );
  });
}
