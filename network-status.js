(() => {
  "use strict";

  // Resource catalogue. Coordinates are always latitude, longitude (WGS84).
  // Unknown is the initial state until a configured monitor returns a known status.
  const resources = [
    { id: "pop-arsenale", name: "PoP Arsenale", latitude: 45.437443, longitude: 12.355813, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/61/status" },
    { id: "pop-riva-7-martiri", name: "PoP Riva 7 martiri", latitude: 45.430661, longitude: 12.354717, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/17/status" },
    { id: "san-camillo", name: "San Camillo", latitude: 45.3542926, longitude: 12.3276768, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/19/status" },
    { id: "aaot", name: "AAOT", latitude: 45.3138333, longitude: 12.5082833, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/20/status" },
    { id: "hfr-server", name: "CNR-ISMAR - HFR Server", latitude: 43.718804, longitude: 10.422721, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/49/status" },
    { id: "it-ioos", name: "IT-IOOS", latitude: 40.806636, longitude: 14.337582, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/62/status" },
    { id: "san-lorenzo", name: "San Lorenzo", latitude: 45.436844, longitude: 12.344113, status: "unknown",
      statusUrl: "http://kuma.ve.ismar.cnr.it/api/badge/12/status" }
  ];
  const states = { unknown: "Non rilevato", up: "Disponibile", down: "Non disponibile" };

  // Physical links. Their displayed status is derived from the monitored endpoints.
  const networkLinks = [
    ["pop-riva-7-martiri", "san-camillo", "radio"],
    ["san-camillo", "aaot", "radio"],
    ["san-lorenzo", "pop-arsenale", "fiber"],
    ["san-lorenzo", "pop-riva-7-martiri", "fiber"]
  ];

  // Both maps share the Mercator projection of assets/maps/italy-outline.svg.
  // The lagoon detail uses OSM water polygons and coastlines projected onto the same viewBox.
  const italyView = { x: 0, y: 0, width: 760, height: 920 };
  const lagoonView = { x: 362.3232284147887, y: 159.49995260285885,
    width: 18.2247853582723, height: 16.90524464541423 };
  const mercator = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
  function project(latitude, longitude, view) {
    const x = 50.995736880854 + (longitude - 6.602728) * 55.22662229779487;
    const y = 32 + (mercator(47.085215) - mercator(latitude)) * 55.22662229779487;
    return { x: (x - view.x) / view.width, y: (y - view.y) / view.height };
  }
  const inView = ({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1;

  const italy = document.getElementById("italy-map");
  const lagoon = document.getElementById("lagoon-map");
  const lagoonImage = lagoon.querySelector(".network-outline");
  const radioOverlay = lagoon.querySelector(".network-radio-links");
  const zoomIn = document.getElementById("zoom-in");
  const zoomOut = document.getElementById("zoom-out");
  const zoomReset = document.getElementById("zoom-reset");
  const markers = new Map();
  const detailMarkers = [];
  const detailLinks = [];

  function tooltipText(map, button, title, description) {
    const popup = map.querySelector(".network-tooltip");
    const name = document.createElement("strong");
    name.textContent = title;
    const state = document.createElement("span");
    state.textContent = description;
    popup.replaceChildren(name, state);
    popup.hidden = false;
    popup.dataset.marker = button.dataset.resource || "cluster";
    const x = button.offsetLeft;
    const y = button.offsetTop;
    const left = Math.max(6, Math.min(map.clientWidth - popup.offsetWidth - 6, x - popup.offsetWidth / 2));
    const top = y - popup.offsetHeight - 14 >= 6 ? y - popup.offsetHeight - 14 : y + 14;
    popup.style.left = `${left}px`;
    popup.style.top = `${Math.max(6, Math.min(map.clientHeight - popup.offsetHeight - 6, top))}px`;
  }

  function hideTooltip(map, button) {
    const popup = map.querySelector(".network-tooltip");
    if (!button || popup.dataset.marker === (button.dataset.resource || "cluster")) popup.hidden = true;
  }

  function position(button, point) {
    button.style.left = `${point.x * 100}%`;
    button.style.top = `${point.y * 100}%`;
  }

  function bindTooltip(map, button, label, description) {
    const show = () => tooltipText(map, button, label(), description());
    button.addEventListener("pointerenter", show);
    button.addEventListener("pointerleave", () => hideTooltip(map, button));
    button.addEventListener("focus", show);
    button.addEventListener("blur", () => hideTooltip(map, button));
    button.addEventListener("click", show);
    button.addEventListener("keydown", event => {
      if (event.key === "Escape") hideTooltip(map, button);
    });
  }

  function createMarker(map, resource, point) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "network-marker";
    button.dataset.resource = resource.id;
    const dot = document.createElement("span");
    dot.className = "network-dot";
    dot.dataset.status = resource.status;
    dot.setAttribute("aria-hidden", "true");
    button.append(dot);
    button.setAttribute("aria-label", `${resource.name} — ${states[resource.status]}`);
    position(button, point);
    bindTooltip(map, button, () => resource.name, () => states[resource.status]);
    map.querySelector(".network-markers").append(button);
    markers.set(resource.id, { resource, button, map, dot });
    return button;
  }

  // Group points in the national overview when they fall inside the lagoon detail.
  // Future resources in central Italy and Naples are placed directly on the national map.
  const lagoonResources = resources.filter(r => inView(project(r.latitude, r.longitude, lagoonView)));
  for (const resource of resources) {
    if (lagoonResources.includes(resource)) {
      const point = project(resource.latitude, resource.longitude, lagoonView);
      detailMarkers.push({ button: createMarker(lagoon, resource, point), point });
    } else {
      createMarker(italy, resource, project(resource.latitude, resource.longitude, italyView));
    }
  }
  for (const [fromId, toId, type] of networkLinks) {
    const from = detailMarkers.find(m => m.button.dataset.resource === fromId);
    const to = detailMarkers.find(m => m.button.dataset.resource === toId);
    if (!from || !to) continue;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.dataset.from = fromId;
    line.dataset.to = toId;
    line.dataset.type = type;
    line.dataset.status = "unknown";
    radioOverlay.append(line);
    detailLinks.push({ line, from: from.point, to: to.point });
  }

  function updateNetworkLinks() {
    const descriptions = detailLinks.map(({ line }) => {
      const from = markers.get(line.dataset.from).resource;
      const to = markers.get(line.dataset.to).resource;
      // One confirmed unavailable endpoint is enough for red.
      // Green requires both endpoints up; otherwise the link is unknown.
      const status = from.status === "down" || to.status === "down" ? "down" :
        from.status === "up" && to.status === "up" ? "up" : "unknown";
      line.dataset.status = status;
      const medium = line.dataset.type === "fiber" ? "Fibra" : "Ponte radio";
      return `${medium}: ${from.name} - ${to.name}: ${states[status]}`;
    });
    radioOverlay.setAttribute("aria-label", `Collegamenti (stato derivato dalle due estremità): ${descriptions.join("; ")}`);
  }
  updateNetworkLinks();
  if (lagoonResources.length) {
    const cluster = document.createElement("button");
    cluster.type = "button";
    cluster.className = "network-marker network-cluster";
    cluster.textContent = String(lagoonResources.length);
    cluster.setAttribute("aria-label", `Laguna di Venezia — ${lagoonResources.length} risorse. Apri il dettaglio.`);
    const label = document.createElement("span");
    label.className = "network-cluster-label";
    label.textContent = "Laguna di Venezia";
    label.setAttribute("aria-hidden", "true");
    cluster.append(label);
    position(cluster, project(45.40, 12.38, italyView));
    cluster.addEventListener("click", () => {
      document.getElementById("lagoon-panel").scrollIntoView({ block: "nearest" });
      document.getElementById("lagoon-title").focus({ preventScroll: true });
    });
    italy.querySelector(".network-markers").append(cluster);
  }

  // Zoom and pan maintain the geographic position of every marker relative to the SVG.
  let zoom = 1, offsetX = 0, offsetY = 0;
  const transformDetailPoint = point => ({ x: point.x * zoom + offsetX, y: point.y * zoom + offsetY });
  function renderDetail() {
    offsetX = Math.min(0, Math.max(1 - zoom, offsetX));
    offsetY = Math.min(0, Math.max(1 - zoom, offsetY));
    lagoonImage.style.width = `${zoom * 100}%`;
    lagoonImage.style.height = `${zoom * 100}%`;
    lagoonImage.style.left = `${offsetX * 100}%`;
    lagoonImage.style.top = `${offsetY * 100}%`;
    for (const { button, point } of detailMarkers) {
      const transformed = transformDetailPoint(point);
      position(button, transformed);
      button.hidden = !inView(transformed);
    }
    for (const { line, from, to } of detailLinks) {
      const start = transformDetailPoint(from), end = transformDetailPoint(to);
      line.setAttribute("x1", `${start.x * 100}%`);
      line.setAttribute("y1", `${start.y * 100}%`);
      line.setAttribute("x2", `${end.x * 100}%`);
      line.setAttribute("y2", `${end.y * 100}%`);
    }
    lagoon.classList.toggle("is-zoomed", zoom > 1);
    zoomOut.disabled = zoom === 1;
    zoomReset.disabled = zoom === 1;
    zoomIn.disabled = zoom >= 5;
    hideTooltip(lagoon);
  }

  function setZoom(next) {
    next = Math.max(1, Math.min(5, next));
    offsetX = .5 - (.5 - offsetX) * next / zoom;
    offsetY = .5 - (.5 - offsetY) * next / zoom;
    zoom = next;
    renderDetail();
  }
  zoomIn.addEventListener("click", () => setZoom(zoom * 1.65));
  zoomOut.addEventListener("click", () => setZoom(zoom / 1.65));
  zoomReset.addEventListener("click", () => { zoom = 1; offsetX = offsetY = 0; renderDetail(); });

  let drag = null;
  lagoon.addEventListener("pointerdown", event => {
    if (zoom === 1 || event.target.closest("button") || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ox: offsetX, oy: offsetY };
    lagoon.setPointerCapture(event.pointerId);
    lagoon.classList.add("is-dragging");
  });
  lagoon.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    offsetX = drag.ox + (event.clientX - drag.x) / lagoon.clientWidth;
    offsetY = drag.oy + (event.clientY - drag.y) / lagoon.clientHeight;
    renderDetail();
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    lagoon.classList.remove("is-dragging");
  }
  lagoon.addEventListener("pointerup", endDrag);
  lagoon.addEventListener("pointercancel", endDrag);
  lagoon.addEventListener("lostpointercapture", endDrag);
  document.addEventListener("pointerdown", event => {
    if (!event.target.closest(".network-marker")) { hideTooltip(italy); hideTooltip(lagoon); }
  });
  renderDetail();

  // Update a resource without recreating the map.
  window.ISMAR_NETWORK_STATUS = {
    setStatus(id, status) {
      const marker = markers.get(id);
      if (!marker || !Object.hasOwn(states, status)) return false;
      marker.resource.status = status;
      marker.dot.dataset.status = status;
      marker.button.setAttribute("aria-label", `${marker.resource.name} — ${states[status]}`);
      const popup = marker.map.querySelector(".network-tooltip");
      if (!popup.hidden && popup.dataset.marker === id) tooltipText(marker.map, marker.button, marker.resource.name, states[status]);
      updateNetworkLinks();
      return true;
    }
  };

  // Read the public Kuma SVG as data, never insert its markup into the page.
  function badgeStatus(svgText) {
    const svg = new DOMParser().parseFromString(svgText, "image/svg+xml").documentElement;
    if (svg.localName !== "svg" || svg.namespaceURI !== "http://www.w3.org/2000/svg") return "unknown";
    const label = svg.getAttribute("aria-label") || svg.querySelector("title")?.textContent || "";
    switch (label.trim().toLowerCase()) {
      case "status: up": return "up";
      case "status: down": return "down";
      default: return "unknown";
    }
  }

  const pollInterval = 60_000;
  const requestTimeout = 8_000;
  async function checkStatus(resource) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), requestTimeout);
    let status = "unknown";
    try {
      const url = new URL(resource.statusUrl, document.baseURI);
      // A secure portal must use a secure endpoint (or a same-origin proxy).
      if (location.protocol === "https:" && url.protocol === "http:") url.protocol = "https:";
      const response = await fetch(url, {
        credentials: "omit", cache: "no-store", signal: controller.signal
      });
      if (response.ok) status = badgeStatus(await response.text());
    } catch {
      // Connectivity, TLS, CORS or timeout cannot prove the monitored resource is down.
    } finally {
      clearTimeout(timer);
      window.ISMAR_NETWORK_STATUS.setStatus(resource.id, status);
      // Schedule only after this request completes, preventing overlapping checks.
      setTimeout(() => checkStatus(resource), pollInterval);
    }
  }
  for (const resource of resources) {
    if (resource.statusUrl) checkStatus(resource);
  }
})();
