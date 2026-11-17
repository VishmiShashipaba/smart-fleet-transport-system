// ============================================================
// Smart Fleet and Store Operations - Sprint 2
// Student: Oshani
// Route Visualization | ETA Display | Trip Progress UI
// ============================================================

// ---------- Sample data for the 3 vehicles ----------
const vehicles = {
  "CAB-1234": {
    tripId: "TR001", model: "Mitsubishi Canter • 2022 Series", driver: "Kasun Perera", contact: "077 123 4567",
    location: "Near Store A (Main St)", origin: "Store A", destination: "Store B (Kandy)",
    speed: 45, eta: "10:30 AM", remaining: 33, remainTime: "50 min", status: "Moving", arrival: "✓ On Time",
    progress: 65, stage: 3, start: "08:30 AM", temp: "4.2°C",
    cargo: "Refrigerated Dairy & Fresh Produce", weight: "2,450 kg / 3,500 kg", seal: "#LK-88912 (Intact)",
    stops: [["Store A Central Hub", "08:30 AM", "Dispatched"], ["Ambepussa Interchange", "09:15 AM", "Checkpoint passed"], ["Kadugannawa Pass", "09:50 AM", "Current location"], ["Store B Kandy", "10:30 AM", "Expected arrival"]]
  },
  "CAB-5678": {
    tripId: "TR002", model: "Isuzu Elf • 2021 Series", driver: "Nimal Silva", contact: "071 987 6543",
    location: "Peradeniya Rest Area", origin: "Store B", destination: "Store C (Galle)",
    speed: 0, eta: "11:15 AM", remaining: 42, remainTime: "— min", status: "Stopped", arrival: "⏸ Stopped (Break)",
    progress: 38, stage: 3, start: "09:15 AM", temp: "24°C",
    cargo: "Dry Bakery Goods", weight: "1,820 kg / 3,200 kg", seal: "#LK-88944 (Intact)",
    stops: [["Store B Kandy Hub", "09:15 AM", "Dispatched"], ["Peradeniya Rest Area", "10:05 AM", "Driver break"], ["Southern Highway Entrance", "10:45 AM", "Expected"], ["Store C Galle", "11:15 AM", "Expected arrival"]]
  },
  "CAB-9012": {
    tripId: "TR003", model: "Hino Dutro • 2023 Series", driver: "Amal Fernando", contact: "075 456 7890",
    location: "Dodangoda Interchange", origin: "Store C", destination: "Store A (Colombo)",
    speed: 28, eta: "12:00 PM", remaining: 89, remainTime: "1h 20m", status: "Delayed", arrival: "⚠ Delayed (+20m)",
    progress: 22, stage: 3, start: "10:00 AM", temp: "-18.5°C",
    cargo: "Frozen Meat & Pastry", weight: "3,100 kg / 3,500 kg", seal: "#LK-89001 (Intact)",
    stops: [["Store C Galle Fort", "10:00 AM", "Departed 15m late"], ["Dodangoda Interchange", "10:35 AM", "Heavy traffic"], ["Kottawa Exit", "11:35 AM", "Expected"], ["Store A Colombo", "12:00 PM", "Revised arrival"]]
  }
};

let currentVehicle = "CAB-1234";

// ---------- Page start ----------
window.onload = function () {
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeTripModal();
      closeAddRoute();
      cancelPicking();
    }
  });

  // listen for clicks on the map (used when adding a new route)
  document.getElementById("mapBox").addEventListener("click", handleMapPick);
  document.getElementById("mapBox").addEventListener("mousemove", handleMapMove);

  // remove the red border as soon as the user types in a required box
  document.querySelectorAll("#addRouteModal .req").forEach(function (input) {
    input.addEventListener("input", function () { input.classList.remove("invalid"); });
  });

  loadCustomRoutes();
  placeVehiclesOnRoutes();
  selectVehicle("CAB-1234");
};


// ---------- Draw each vehicle on its own route ----------
// The solid part of the route = finished distance, the dashed part = remaining distance.
// The vehicle tag is moved to the point on the route that matches its trip progress.
function placeVehiclesOnRoutes() {
  Object.keys(vehicles).forEach(function (num) {
    const path = document.getElementById("route-" + num);
    const total = path.getTotalLength();
    const doneLength = total * vehicles[num].progress / 100;

    // solid line for finished part
    path.style.strokeDasharray = doneLength + " " + total;

    // move tag to the current point (map is 600 x 300 in SVG units)
    const point = path.getPointAtLength(doneLength);
    const tag = document.getElementById("tag" + num);
    tag.style.left = (point.x / 600 * 100) + "%";
    tag.style.top = (point.y / 300 * 100) + "%";
  });

  placeWaypoints();
}


// ---------- Towns / checkpoints on each route ----------
// "at" = how far along the route the town is (0 = start, 1 = end)
const waypoints = [
  { route: "CAB-1234", color: "green",  name: "Kadawatha",   at: 0.18 },
  { route: "CAB-1234", color: "green",  name: "Ambepussa",   at: 0.42 },
  { route: "CAB-1234", color: "green",  name: "Kadugannawa", at: 0.80 },
  { route: "CAB-5678", color: "orange", name: "Peradeniya",  at: 0.20 },
  { route: "CAB-5678", color: "orange", name: "Avissawella", at: 0.55 },
  { route: "CAB-5678", color: "orange", name: "Baddegama",   at: 0.85 },
  { route: "CAB-9012", color: "red",    name: "Dodangoda",   at: 0.15 },
  { route: "CAB-9012", color: "red",    name: "Kottawa",     at: 0.55 },
  { route: "CAB-9012", color: "red",    name: "Colombo Fort", at: 0.85 }
];

function placeWaypoints() {
  const layer = document.getElementById("waypointLayer");
  layer.innerHTML = "";

  waypoints.forEach(function (w) {
    const path = document.getElementById("route-" + w.route);
    const point = path.getPointAtLength(path.getTotalLength() * w.at);

    // a town is "passed" if the vehicle has already gone beyond it
    const passed = vehicles[w.route].progress / 100 >= w.at;

    const div = document.createElement("div");
    div.className = "wp " + w.color + (passed ? " passed" : "");
    div.dataset.route = w.route;
    div.style.left = (point.x / 600 * 100) + "%";
    div.style.top = (point.y / 300 * 100) + "%";
    div.innerHTML = '<span class="wp-dot"></span><span class="wp-name">' + w.name + "</span>";
    layer.appendChild(div);
  });
}


// ---------- Switch between the 3 pages ----------
function showPage(name) {
  document.querySelectorAll(".page").forEach(function (p) { p.classList.remove("active"); });
  document.querySelectorAll(".menu-item").forEach(function (m) { m.classList.remove("active"); });

  const parent = document.getElementById("crumbParent");
  const current = document.getElementById("crumbCurrent");

  if (name === "tracking") {
    document.getElementById("pageTracking").classList.add("active");
    document.getElementById("navTracking").classList.add("active");
    parent.textContent = "Transportation";
    current.textContent = "Live Vehicle Tracking";
  } else if (name === "reports") {
    document.getElementById("pageReports").classList.add("active");
    document.getElementById("navReports").classList.add("active");
    parent.textContent = "Reports & Monitoring";
    current.textContent = "Trip Reports";
  } else {
    document.getElementById("pageAlerts").classList.add("active");
    document.getElementById("navAlerts").classList.add("active");
    parent.textContent = "Reports & Monitoring";
    current.textContent = "Notifications & Alerts";
  }
  document.querySelector(".content").scrollTop = 0;
}


// ---------- Select a vehicle (updates map, ETA and trip progress) ----------
function selectVehicle(num) {
  const v = vehicles[num];
  if (!v) return;
  currentVehicle = num;

  // highlight vehicle tag on the map
  document.querySelectorAll(".veh-tag").forEach(function (t) { t.classList.remove("picked"); });
  const tag = document.getElementById("tag" + num);
  if (tag) tag.classList.add("picked");

  // highlight the picked vehicle's route and fade the others
  document.querySelectorAll(".route-group").forEach(function (g) { g.classList.remove("active"); });
  document.getElementById("grp-" + num).classList.add("active");
  document.getElementById("mapBox").classList.add("has-pick");

  // keep only the picked vehicle's towns bright
  document.querySelectorAll(".wp").forEach(function (w) {
    w.classList.toggle("show", w.dataset.route === num);
  });

  // highlight table row
  document.querySelectorAll("#tripsTable tbody tr").forEach(function (row) {
    row.classList.toggle("selected", row.textContent.includes(num));
  });

  // vehicle details
  document.getElementById("vdPlate").textContent = num;
  document.getElementById("vdModel").textContent = v.model;
  document.getElementById("vdDriver").textContent = v.driver;
  document.getElementById("vdContact").textContent = v.contact;
  document.getElementById("vdLocation").textContent = v.location;
  document.getElementById("vdDest").textContent = v.destination;
  document.getElementById("vdTrip").textContent = v.tripId;

  // status pill
  const pill = document.getElementById("vdStatus");
  pill.textContent = "● " + v.status;
  pill.className = "pill " + (v.status === "Moving" ? "green" : v.status === "Stopped" ? "amber" : "red");

  // ETA display
  document.getElementById("vdSpeed").textContent = v.speed;
  document.getElementById("vdEta").textContent = v.eta;
  document.getElementById("vdRemain").textContent = v.remaining;

  // trip progress
  document.getElementById("vdProgressText").textContent = v.progress + "%";
  document.getElementById("vdProgressFill").style.width = v.progress + "%";
  const names = ["Booked", "Assigned", "Started", "In Transit", "Arrived"];
  let html = "";
  names.forEach(function (n, i) {
    const cls = i < v.stage ? "done" : i === v.stage ? "now" : "";
    html += '<span class="' + cls + '">' + n + "</span>";
  });
  document.getElementById("vdSteps").innerHTML = html;
}


// ---------- Table filters ----------
function filterTable(text) {
  const q = text.toLowerCase().trim();
  document.querySelectorAll("#tripsTable tbody tr").forEach(function (row) {
    row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
  });
}

function filterByStatus(status) {
  document.querySelectorAll("#tripsTable tbody tr").forEach(function (row) {
    row.style.display = (status === "all" || row.dataset.status === status) ? "" : "none";
  });
}

function refreshData() {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  document.getElementById("lastUpdated").textContent = h + ":" + m + " " + ap;
}


// ---------- Map controls ----------
let zoomLevel = 1;

function zoomMap(dir) {
  if (dir === 0) zoomLevel = 1;
  else zoomLevel = Math.min(1.6, Math.max(0.8, zoomLevel + dir * 0.15));
  document.getElementById("mapInner").style.transform = "scale(" + zoomLevel + ")";
}

function setMapMode(btn) {
  document.querySelectorAll(".seg-btn").forEach(function (b) { b.classList.remove("active"); });
  btn.classList.add("active");
  const map = document.getElementById("mapBox");
  map.classList.remove("satellite", "traffic");
  const mode = btn.textContent.trim().toLowerCase();
  if (mode !== "map") map.classList.add(mode);
}


// ---------- Trip Details popup ----------
function openTripModal(num) {
  if (num) selectVehicle(num);
  const v = vehicles[currentVehicle];

  document.getElementById("mTripId").textContent = v.tripId;
  const st = document.getElementById("mStatus");
  st.textContent = v.arrival;
  st.className = "pill " + (v.status === "Moving" ? "green" : v.status === "Stopped" ? "amber" : "red");
  document.getElementById("mRoute").textContent = v.origin + " → " + v.destination;
  document.getElementById("mSub").textContent = "Dispatched at " + v.start + " • " + v.location;

  document.getElementById("mAvatar").textContent = v.driver.split(" ").map(function (n) { return n[0]; }).join("");
  document.getElementById("mDriver").textContent = v.driver;
  document.getElementById("mModel").textContent = v.model;
  document.getElementById("mPlate").textContent = "WP " + currentVehicle;
  document.getElementById("mContact").textContent = v.contact;
  document.getElementById("mPhone").href = "tel:" + v.contact.replace(/\s/g, "");

  document.getElementById("mPct").textContent = v.progress + "% Completed";
  document.getElementById("mFill").style.width = v.progress + "%";
  document.getElementById("mEta").textContent = v.eta;
  document.getElementById("mSpeed").textContent = v.speed + " km/h";
  document.getElementById("mDist").textContent = v.remaining + " km";
  document.getElementById("mTime").textContent = v.remainTime;
  document.getElementById("mTemp").textContent = v.temp;

  document.getElementById("mCargo").textContent = v.cargo;
  document.getElementById("mWeight").textContent = v.weight;
  document.getElementById("mSeal").textContent = v.seal;

  // timeline: stops before the "current" stop are done
  let html = "";
  v.stops.forEach(function (s, i) {
    const cls = i < 2 ? "done" : i === 2 ? "now" : "";
    const icon = i < 2 ? "✓" : i === 2 ? "●" : "○";
    html += '<div class="tl-item ' + cls + '"><div class="tl-left"><div class="tl-dot">' + icon +
            '</div><div class="tl-line"></div></div><div class="tl-text"><b>' + s[0] + " • " + s[1] +
            "</b><small>" + s[2] + "</small></div></div>";
  });
  document.getElementById("mTimeline").innerHTML = html;

  document.getElementById("tripModal").classList.add("open");
}

function closeTripModal() {
  document.getElementById("tripModal").classList.remove("open");
}


// ---------- Trip Reports filters ----------
function filterReports() {
  const q = document.getElementById("reportSearch").value.toLowerCase();
  const origin = document.getElementById("fOrigin").value;
  const dest = document.getElementById("fDest").value;
  const status = document.getElementById("fStatus").value;

  document.querySelectorAll("#reportTable tbody tr").forEach(function (row) {
    const c = row.children;
    const ok = (q === "" || (c[0].textContent + c[1].textContent).toLowerCase().includes(q)) &&
               (origin === "" || c[3].textContent.includes(origin)) &&
               (dest === "" || c[4].textContent.includes(dest)) &&
               (status === "" || c[8].textContent.includes(status));
    row.style.display = ok ? "" : "none";
  });
}

function resetReportFilters() {
  document.getElementById("reportSearch").value = "";
  document.getElementById("fOrigin").value = "";
  document.getElementById("fDest").value = "";
  document.getElementById("fStatus").value = "";
  filterReports();
}


// ---------- Notifications ----------
const alertData = [
  { badge: "Critical Priority", cls: "red", id: "ALT-0001", title: "Vehicle Delayed Beyond Expected Arrival", time: "Received today at 10:42 AM (18 mins ago)", vehicle: "CAB-9012 (Heavy Van)", trip: "TR-1046", route: "Galle → Colombo", delay: "+35 Minutes", narr: "Vehicle flagged an automatic ETA breach alert via GPS Geofence Checkpoint 4. Speed reduced to 12 km/h near Dodangoda interchange due to heavy maintenance work. Expected revised arrival is 11:35 AM." },
  { badge: "Warning", cls: "amber", id: "ALT-0002", title: "Vehicle Maintenance Service Due", time: "Received today at 10:15 AM", vehicle: "CAB-7890 (Light Truck)", trip: "TR-1044", route: "Store B → Store A", delay: "No delay", narr: "Vehicle has reached the 5,000 km threshold and needs a scheduled engine oil inspection at Depot Central." },
  { badge: "Booking", cls: "blue", id: "ALT-0003", title: "New Booking Request Received", time: "Received today at 09:45 AM", vehicle: "Not assigned", trip: "BK-1064", route: "Store B → Store C", delay: "Pending", narr: "Store B submitted a transfer request for 450 units of cargo to Store C. Awaiting vehicle allocation." },
  { badge: "Success", cls: "green", id: "ALT-0004", title: "Trip Successfully Completed", time: "Received today at 09:30 AM", vehicle: "CAB-1234 (Canter)", trip: "TR-1042", route: "Colombo → Kandy", delay: "On time", narr: "Trip completed without incidents. All 32 items were safely checked in at the destination." },
  { badge: "System", cls: "grey", id: "ALT-0005", title: "GPS Tracking Device Reconnected", time: "Received today at 09:10 AM", vehicle: "CAB-4567", trip: "—", route: "—", delay: "None", narr: "Telemetry connection restored for the onboard tracker unit. Signal strength is 96%." }
];

function showAlert(index, card) {
  document.querySelectorAll(".alert-item").forEach(function (a) { a.classList.remove("selected"); });
  card.classList.add("selected");
  card.classList.remove("unread-off");

  const a = alertData[index];
  const badge = document.getElementById("adBadge");
  badge.textContent = a.badge;
  badge.className = "badge " + a.cls;
  document.getElementById("adId").textContent = "ID: " + a.id;
  document.getElementById("adTitle").textContent = a.title;
  document.getElementById("adTime").textContent = a.time;
  document.getElementById("adVehicle").textContent = a.vehicle;
  document.getElementById("adTrip").textContent = a.trip;
  document.getElementById("adRoute").textContent = a.route;
  document.getElementById("adDelay").textContent = a.delay;
  document.getElementById("adNarr").textContent = a.narr;
}

function filterAlerts(type, btn) {
  document.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("on"); });
  btn.classList.add("on");
  document.querySelectorAll(".alert-item").forEach(function (item) {
    item.style.display = (type === "all" || item.dataset.type.includes(type)) ? "" : "none";
  });
}

function markAllRead() {
  document.getElementById("unreadCount").innerHTML = '00 <small class="muted">0 new</small>';
  document.querySelector(".menu-badge").style.display = "none";
}

function dismissAlert() {
  const selected = document.querySelector(".alert-item.selected");
  if (selected) selected.style.display = "none";
}


// ============================================================
// ADD NEW ROUTE
// We don't have the real GPS locations of the stores yet,
// so the user types the place names and clicks the start and
// end points on the map. Routes are saved in localStorage so
// they are still there after a page refresh.
// ============================================================

let customRoutes = [];     // list of routes added by the user
let newRouteForm = null;   // form values waiting for map points
let pickStep = 0;          // 0 = not picking, 1 = pick start, 2 = pick end
let pickStart = null;      // {x, y} of the start point

// ---------- Open / close the form ----------
function openAddRoute() {
  document.getElementById("arError").textContent = "";
  document.getElementById("addRouteModal").classList.add("open");
}

function closeAddRoute() {
  document.getElementById("addRouteModal").classList.remove("open");
}

// ---------- Step 1: check the form, then start picking on the map ----------
function startPicking() {
  const num = document.getElementById("arVehicle").value.trim().toUpperCase().replace(/\s+/g, "-");
  const from = document.getElementById("arFrom").value.trim();
  const to = document.getElementById("arTo").value.trim();
  const error = document.getElementById("arError");

  // simple validation (empty required boxes turn red)
  let missing = false;
  document.querySelectorAll("#addRouteModal .req").forEach(function (input) {
    const empty = input.value.trim() === "";
    input.classList.toggle("invalid", empty);
    if (empty) missing = true;
  });
  if (missing) {
    error.textContent = "Please fill the boxes marked with *.";
    return;
  }
  if (vehicles[num]) {
    error.textContent = "Vehicle " + num + " already has a route. Use a different vehicle number.";
    return;
  }

  let progress = Number(document.getElementById("arProgress").value);
  progress = Math.min(100, Math.max(0, progress));

  // keep the form values until the map points are picked
  newRouteForm = {
    num: num,
    from: from,
    to: to,
    driver: document.getElementById("arDriver").value.trim() || "Not assigned",
    contact: document.getElementById("arContact").value.trim() || "—",
    status: document.getElementById("arStatus").value,
    start: formatTime(document.getElementById("arStart").value),
    eta: formatTime(document.getElementById("arEta").value),
    progress: progress,
    remaining: Number(document.getElementById("arRemain").value) || 0,
    speed: Number(document.getElementById("arSpeed").value) || 0,
    color: document.querySelector('input[name="arColor"]:checked').value
  };

  closeAddRoute();
  showPage("tracking");

  pickStep = 1;
  document.getElementById("pickStep").textContent = "STEP 1 / 2";
  document.getElementById("pickText").textContent = "Click on the map to set the START point (" + from + ")";
  document.getElementById("mapBox").classList.add("picking");
  document.getElementById("mapBox").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---------- Step 2: user clicks the map twice (start, then end) ----------
// convert the mouse position into map units (600 x 300)
function getMapPoint(event) {
  const rect = document.querySelector(".map-svg").getBoundingClientRect();
  return {
    x: Math.round((event.clientX - rect.left) / rect.width * 600),
    y: Math.round((event.clientY - rect.top) / rect.height * 300)
  };
}

// builds the curved line between two points (same shape for preview and final route)
function buildCurve(x1, y1, x2, y2) {
  const cx = (x1 + x2) / 2 - (y2 - y1) * 0.2;
  const cy = (y1 + y2) / 2 + (x2 - x1) * 0.2;
  return "M" + x1 + " " + y1 + " Q" + cx + " " + cy + " " + x2 + " " + y2;
}

// while choosing the end point, show a dashed preview line to the mouse
function handleMapMove(event) {
  if (pickStep !== 2) return;
  const p = getMapPoint(event);
  document.getElementById("previewLine").setAttribute("d", buildCurve(pickStart.x, pickStart.y, p.x, p.y));
}

function handleMapPick(event) {
  if (pickStep === 0) return;
  if (event.target.closest(".pick-banner")) return; // ignore clicks on the banner

  const p = getMapPoint(event);
  const x = p.x;
  const y = p.y;

  if (pickStep === 1) {
    pickStart = { x: x, y: y };
    showTempPin(x, y);
    pickStep = 2;
    document.getElementById("pickStep").textContent = "STEP 2 / 2";
    document.getElementById("pickText").textContent = "Now click the END point (" + newRouteForm.to + ")";
  } else {
    // both points are ready: save and draw the route
    const route = Object.assign({}, newRouteForm, { x1: pickStart.x, y1: pickStart.y, x2: x, y2: y });
    customRoutes.push(route);
    saveCustomRoutes();
    drawCustomRoute(route);
    placeVehiclesOnRoutes();
    finishPicking();
    selectVehicle(route.num);
    resetAddRouteForm();
    showToast("✓ Route added: " + route.from + " → " + route.to + " (" + route.num + ")");

    // flash the new table row
    const row = document.querySelector('#tripsTable tr[data-route="' + route.num + '"]');
    if (row) row.classList.add("row-new");
  }
}

function showTempPin(x, y) {
  const pin = document.createElement("div");
  pin.className = "temp-pin";
  pin.id = "tempPin";
  pin.style.left = (x / 600 * 100) + "%";
  pin.style.top = (y / 300 * 100) + "%";
  document.getElementById("customPinLayer").appendChild(pin);
}

function finishPicking() {
  pickStep = 0;
  pickStart = null;
  newRouteForm = null;
  const temp = document.getElementById("tempPin");
  if (temp) temp.remove();
  document.getElementById("previewLine").setAttribute("d", "");
  document.getElementById("mapBox").classList.remove("picking");
}

function cancelPicking() {
  if (pickStep !== 0) {
    finishPicking();
    showToast("Route adding cancelled");
  }
}

// clear the form so it is empty for the next route
function resetAddRouteForm() {
  ["arVehicle", "arDriver", "arContact", "arFrom", "arTo"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  document.getElementById("arProgress").value = 30;
  document.getElementById("arProgressText").textContent = "30%";
}

// small message at the bottom of the screen
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
}

// ---------- Draw one user-added route on the map + table ----------
function drawCustomRoute(r) {
  const num = r.num;
  const svgNS = "http://www.w3.org/2000/svg";

  // curved line between the two picked points
  const d = buildCurve(r.x1, r.y1, r.x2, r.y2);

  // 1. route lines (same 3 layers as the sample routes)
  const group = document.createElementNS(svgNS, "g");
  group.setAttribute("class", "route-group");
  group.setAttribute("id", "grp-" + num);
  group.style.setProperty("--rc", r.color);
  group.addEventListener("click", function () { selectVehicle(num); });

  ["r-glow", "r-remain", "r-done"].forEach(function (cls) {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("class", cls);
    path.setAttribute("d", d);
    if (cls === "r-done") path.setAttribute("id", "route-" + num);
    group.appendChild(path);
  });
  document.getElementById("customRouteLayer").appendChild(group);

  // 2. start and end pins with the place names
  const layer = document.getElementById("customPinLayer");
  [[r.x1, r.y1, r.from, "START"], [r.x2, r.y2, r.to, "END"]].forEach(function (p) {
    const pin = document.createElement("div");
    pin.className = "store-pin custom-pin";
    pin.dataset.route = num;
    pin.style.left = (p[0] / 600 * 100) + "%";
    pin.style.top = (p[1] / 300 * 100) + "%";
    pin.style.setProperty("--pc", r.color);
    pin.innerHTML = '<span class="store-ico">●</span><span class="store-tag"><b>' + p[2] + "</b><br>" + p[3] + "</span>";
    layer.appendChild(pin);
  });

  // 3. vehicle tag (colour shows the status)
  const tagColor = r.status === "Moving" ? "green" : r.status === "Stopped" ? "orange" : "red";
  const tag = document.createElement("div");
  tag.className = "veh-tag " + tagColor;
  tag.id = "tag" + num;
  tag.dataset.route = num;
  tag.innerHTML = "▲ " + num + '<i class="veh-dot"></i>';
  tag.addEventListener("click", function () { selectVehicle(num); });
  layer.appendChild(tag);

  // 4. add to the vehicles data so ETA, progress and the popup work
  const arrival = r.status === "Moving" ? "✓ On Time" : r.status === "Stopped" ? "⏸ Stopped" : "⚠ Delayed";
  vehicles[num] = {
    tripId: "TR-" + num.slice(-4), model: "Added route • " + r.from + " → " + r.to,
    driver: r.driver, contact: r.contact, location: "Between " + r.from + " and " + r.to,
    origin: r.from, destination: r.to, speed: r.speed, eta: r.eta, remaining: r.remaining,
    remainTime: "—", status: r.status, arrival: arrival, progress: r.progress,
    stage: r.progress >= 100 ? 5 : 3, start: r.start, temp: "—",
    cargo: "Not specified", weight: "Not specified", seal: "Not specified",
    stops: [[r.from, r.start, "Dispatched"], ["On the way", "—", "Checkpoint"],
            ["Current position", "Now", r.progress + "% of trip done"], [r.to, r.eta, "Expected arrival"]]
  };

  // 5. add a row to the Ongoing Trips table
  const pillClass = tagColor === "green" ? "green" : tagColor === "orange" ? "amber" : "red";
  const row = document.createElement("tr");
  row.dataset.status = r.status;
  row.dataset.route = num;
  row.addEventListener("click", function () { selectVehicle(num); });
  row.innerHTML =
    '<td class="trip-id">' + vehicles[num].tripId + "</td>" +
    '<td><i class="dot ' + tagColor + '"></i><b>' + num + '</b><span class="new-badge">NEW</span></td>' +
    "<td>" + r.driver + "</td>" +
    '<td><span class="chip">' + r.from + "</span></td>" +
    '<td><a class="link-blue">' + r.to + "</a></td>" +
    "<td>" + r.start + "</td>" +
    "<td>" + r.eta + "</td>" +
    '<td><span class="pill ' + pillClass + '">' + arrival + "</span></td>" +
    '<td><button class="act view" onclick="event.stopPropagation(); openTripModal(\'' + num + '\')">View</button>' +
    '<button class="act remove" title="Remove route" onclick="event.stopPropagation(); removeCustomRoute(\'' + num + '\')">✕</button></td>';
  document.querySelector("#tripsTable tbody").appendChild(row);
}

// ---------- Remove routes ----------
function removeCustomRoute(num) {
  if (!confirm("Remove the route for " + num + "?")) return;

  document.getElementById("grp-" + num).remove();
  document.querySelectorAll('[data-route="' + num + '"]').forEach(function (el) { el.remove(); });
  delete vehicles[num];

  customRoutes = customRoutes.filter(function (r) { return r.num !== num; });
  saveCustomRoutes();

  if (currentVehicle === num) selectVehicle("CAB-1234");
  showToast("Route for " + num + " removed");
}

function clearCustomRoutes() {
  if (customRoutes.length === 0) {
    document.getElementById("arError").textContent = "There are no added routes to remove.";
    return;
  }
  if (!confirm("Remove all routes you added?")) return;

  customRoutes.forEach(function (r) {
    document.getElementById("grp-" + r.num).remove();
    document.querySelectorAll('[data-route="' + r.num + '"]').forEach(function (el) { el.remove(); });
    delete vehicles[r.num];
  });
  customRoutes = [];
  saveCustomRoutes();
  closeAddRoute();
  selectVehicle("CAB-1234");
  showToast("All added routes removed");
}

// ---------- Save / load (browser localStorage) ----------
function saveCustomRoutes() {
  localStorage.setItem("oshaniCustomRoutes", JSON.stringify(customRoutes));
}

function loadCustomRoutes() {
  const saved = localStorage.getItem("oshaniCustomRoutes");
  if (!saved) return;
  customRoutes = JSON.parse(saved);
  customRoutes.forEach(drawCustomRoute);
}

// ---------- Helper: "14:30" -> "2:30 PM" ----------
function formatTime(value) {
  if (!value) return "—";
  const parts = value.split(":");
  let h = Number(parts[0]);
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return h + ":" + parts[1] + " " + ap;
}
