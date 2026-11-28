(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const STORAGE_PREFIX = "hostelhub_ums_v1_";
  const SESSION_KEY = STORAGE_PREFIX + "session";

  const ALL_ROLES = [
    "Student",
    "Warden",
    "Chief Warden",
    "Hostel Admin",
    "DSW",
    "System Admin",
  ];

  const ROLE_PAGES = {
    "Student": "student-interface.html",
    "Warden": "warden.html",
    "Chief Warden": "chief-warden.html",
    "Hostel Admin": "hostel-administration.html",
    "DSW": "student-welfare.html",
    "System Admin": "system-administration.html",
  };

  const ROLE_SUBTITLES = {
    "Student": "Student workspace",
    "Warden": "Own-hostel review",
    "Chief Warden": "Cross-hostel oversight",
    "Hostel Admin": "Inventory & policy",
    "DSW": "Read-only analytics",
    "System Admin": "System administration",
  };

  const STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Chandigarh", "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry",
  ];

  const DEFAULTS = {
    users: [
      { uuid: "66666607", id: "90000001", name: "System Admin", role: "System Admin", scope: "System settings", status: "Active" },
      { uuid: "10000001", id: "20240001", name: "Rohit Das", role: "Student", scope: "Own profile", status: "Active" },
      { uuid: "10000002", id: "20240002", name: "Priyanka Kalita", role: "Student", scope: "Own profile", status: "Active" },
      { uuid: "20000003", id: "30000003", name: "Aman Verma", role: "Warden", scope: "Block A", status: "Active" },
      { uuid: "30000004", id: "40000004", name: "Neha Sharma", role: "Chief Warden", scope: "All hostels", status: "Active" },
      { uuid: "40000005", id: "50000005", name: "Vikram Nair", role: "Hostel Admin", scope: "Inventory & policy", status: "Active" },
      { uuid: "50000006", id: "60000006", name: "Dr. Meera Iyer", role: "DSW", scope: "Read-only analytics", status: "Active" },
    ],
    rooms: [
      {
        id: "RM-ALLOC-100",
        roomNumber: "100",
        floor: 1,
        block: null,
        roomType: "Double sharing",
        capacity: 2,
        occupiedBeds: 2,
        status: "Allocated",
        occupants: [
          { reg: "20240010", name: "Aarav Sen" },
          { reg: "20240011", name: "Kabir Roy" },
        ],
      },
      {
        id: "RM-A-102",
        roomNumber: "102",
        floor: 1,
        block: "Block A",
        roomType: "Double sharing",
        capacity: 2,
        occupiedBeds: 0,
        status: "Vacant",
        occupants: [],
        peerProfile: { homeState: "Assam", lifestyle: ["Vegetarian"], sleep: "Regular (11 PM–1 AM)", roomType: "Double sharing" },
      },
      {
        id: "RM-A-201",
        roomNumber: "201",
        floor: 2,
        block: "Block A",
        roomType: "Double sharing",
        capacity: 2,
        occupiedBeds: 0,
        status: "Vacant",
        occupants: [],
        peerProfile: { homeState: "Assam", lifestyle: ["Vegetarian"], sleep: "Early (before 11 PM)", roomType: "Double sharing" },
      },
      {
        id: "RM-B-302",
        roomNumber: "302",
        floor: 3,
        block: "Block B",
        roomType: "Double sharing",
        capacity: 2,
        occupiedBeds: 0,
        status: "Vacant",
        occupants: [],
        peerProfile: { homeState: "West Bengal", lifestyle: ["No preference"], sleep: "Regular (11 PM–1 AM)", roomType: "Double sharing" },
      },
      {
        id: "RM-C-118",
        roomNumber: "118",
        floor: 1,
        block: "Block C",
        roomType: "Triple sharing",
        capacity: 3,
        occupiedBeds: 0,
        status: "Vacant",
        occupants: [],
        peerProfile: { homeState: "Assam", lifestyle: ["Non-vegetarian"], sleep: "Late (after 1 AM)", roomType: "Triple sharing" },
      },
    ],
    requests: [
      {
        id: "REQ-1048",
        ownerUuid: "10000001",
        name: "Rohit Das",
        reg: "20240001",
        hostel: "Block A",
        floor: 1,
        room: "A-101",
        partner: "Assam",
        status: "Pending",
        reason: "Study schedule compatibility",
        proposedRoomId: "RM-A-102",
        proposedRoomNumber: "102",
        proposedFloor: 1,
      },
      {
        id: "REQ-1049",
        ownerUuid: "10000002",
        name: "Priyanka Kalita",
        reg: "20240002",
        hostel: "Block A",
        floor: 2,
        room: "A-214",
        partner: "Assam",
        status: "Pending",
        reason: "Same-floor roommate preference",
        proposedRoomId: "RM-A-201",
        proposedRoomNumber: "201",
        proposedFloor: 2,
      },
    ],
    cross: [
      { id: "XH-201", name: "Rohit Das", reg: "20240001", from: "Block A · A-101", to: "Block B · B-302", targetRoomId: "RM-B-302", score: 94, status: "Pending" },
      { id: "XH-202", name: "Priyanka Kalita", reg: "20240002", from: "Block A · A-214", to: "Block C · C-118", targetRoomId: "RM-C-118", score: 89, status: "Pending" },
    ],
    policyHostel: "Block A",
    config: {
      cycle: "2026–27",
      start: "2026-08-01",
      end: "2026-11-15",
      policy: "balanced",
      quotas: { state: 25, need: 35, seniority: 20, other: 20 },
    },
    weights: { state: 35, lifestyle: 25, sleep: 20, room: 20 },
    overrides: [],
    preferencesByUuid: {},
  };

  /* ---------- Storage Helpers ---------- */
  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw === null ? structuredClone(fallback) : JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  const db = {};
  for (const key of Object.keys(DEFAULTS)) {
    db[key] = readStore(key, DEFAULTS[key]);
  }

  function save(key) {
    writeStore(key, db[key]);
  }

  /* ---------- Core UMS Validation & Domain Rules ---------- */
  function isValidEightDigits(val) {
    return typeof val === "string" && /^\d{8}$/.test(val);
  }

  function hasIdentifierCollision(users, candidateUuid, candidateId, excludeUuid = "") {
    if (candidateUuid && candidateId && candidateUuid === candidateId) {
      return "User UUID and Registration ID must be distinct 8-digit numbers.";
    }
    for (const u of users) {
      if (excludeUuid && u.uuid === excludeUuid) continue;
      if (candidateUuid && u.uuid === candidateUuid) return "A user with that 8-digit UUID already exists.";
      if (candidateId && u.id === candidateId) return "A user with that 8-digit Registration ID already exists.";
      if (candidateUuid && u.id === candidateUuid) return "UUID cannot match an existing user Registration ID.";
      if (candidateId && u.uuid === candidateId) return "Registration ID cannot match an existing user UUID.";
    }
    return null;
  }

  function getCapacityForRoomType(roomType) {
    const lower = String(roomType || "").toLowerCase();
    if (lower.includes("single")) return 1;
    if (lower.includes("double")) return 2;
    if (lower.includes("triple")) return 3;
    if (lower.includes("four")) return 4;
    if (lower.includes("five")) return 5;
    return 2;
  }

  function defaultScopeForRole(role) {
    switch (role) {
      case "Student": return "Own profile";
      case "Warden": return "Block A";
      case "Chief Warden": return "All hostels";
      case "Hostel Admin": return "Inventory & policy";
      case "DSW": return "Read-only analytics";
      case "System Admin": return "System settings";
      default: return "Own profile";
    }
  }

  function isRoomVacant(room) {
    return room.status === "Vacant" && Boolean(room.block);
  }

  function isRoomAllocated(room) {
    return room.status === "Allocated";
  }

  function markRoomAllocated(room, occupant) {
    const cap = Math.max(1, Number(room.capacity) || getCapacityForRoomType(room.roomType));
    room.status = "Allocated";
    room.block = null; // Block cleared upon publication
    room.capacity = cap;
    room.occupiedBeds = cap;
    room.occupants = [...(room.occupants || []), occupant];
  }

  function inferFloorFromRoom(roomStr) {
    const match = String(roomStr || "").match(/\d+/);
    const num = match ? Number(match[0]) : 101;
    return num >= 100 ? Math.max(1, Math.floor(num / 100)) : 1;
  }

  function sleepTier(sleep) {
    const s = String(sleep || "").toLowerCase();
    if (s.includes("early")) return 0;
    if (s.includes("late")) return 2;
    return 1;
  }

  function rankCompatibleVacantRooms(prefs, rooms, weights, options = {}) {
    const vacant = rooms.filter(isRoomVacant);
    const pool =
      options.preferredBlock && vacant.some((r) => r.block === options.preferredBlock)
        ? vacant.filter((r) => r.block === options.preferredBlock)
        : vacant;

    const curFloor = options.currentFloor || inferFloorFromRoom(options.currentRoomNumber);
    const curRoomMatch = String(options.currentRoomNumber || "").match(/\d+/);
    const curRoomNum = curRoomMatch ? Number(curRoomMatch[0]) : curFloor * 100 + 1;

    return pool
      .map((room) => {
        const peer = room.peerProfile || {};
        let stateScore = 1.0;
        if (prefs.partnerState && prefs.partnerState !== "No preference") {
          if (peer.homeState) {
            stateScore = peer.homeState === prefs.partnerState ? 1.0 : peer.homeState === prefs.homeState ? 0.65 : 0.25;
          } else {
            stateScore = prefs.homeState === prefs.partnerState ? 0.95 : 0.85;
          }
        }

        let lifestyleScore = 1.0;
        const reqLife = prefs.lifestyle || ["No preference"];
        if (peer.lifestyle && peer.lifestyle.length && !reqLife.includes("No preference") && !peer.lifestyle.includes("No preference")) {
          lifestyleScore = reqLife.some((x) => peer.lifestyle.includes(x)) ? 1.0 : 0.2;
        }

        let sleepScore = 0.9;
        if (peer.sleep) {
          const diff = Math.abs(sleepTier(prefs.sleep) - sleepTier(peer.sleep));
          sleepScore = diff === 0 ? 1.0 : diff === 1 ? 0.55 : 0.15;
        }

        const tierDiff = Math.abs(getCapacityForRoomType(prefs.roomType) - getCapacityForRoomType(room.roomType));
        const roomScore = tierDiff === 0 ? 1.0 : tierDiff === 1 ? 0.6 : 0.25;

        const totalWeight = (weights.state + weights.lifestyle + weights.sleep + weights.room) || 100;
        const compatibilityScore = Math.round(
          ((stateScore * weights.state +
            lifestyleScore * weights.lifestyle +
            sleepScore * weights.sleep +
            roomScore * weights.room) /
            totalWeight) *
            100
        );

        const candRoomMatch = String(room.roomNumber || "").match(/\d+/);
        const candRoomNum = candRoomMatch ? Number(candRoomMatch[0]) : room.floor * 100 + 1;
        const proximityDistance = Math.abs(room.floor - curFloor) * 100 + Math.abs(candRoomNum - curRoomNum);

        return {
          roomId: room.id,
          roomNumber: room.roomNumber,
          floor: room.floor,
          block: room.block,
          roomType: room.roomType,
          compatibilityScore: Math.max(0, Math.min(100, compatibilityScore)),
          proximityDistance,
        };
      })
      .sort((a, b) => {
        if (b.compatibilityScore !== a.compatibilityScore) {
          return b.compatibilityScore - a.compatibilityScore;
        }
        return a.proximityDistance - b.proximityDistance;
      });
  }

  /* ---------- Session & Access Control ---------- */
  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      const user = db.users.find((u) => u.uuid === sess.uuid);
      if (!user || user.status !== "Active") {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return sess;
    } catch {
      return null;
    }
  }

  function setSession(sess) {
    if (!sess) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  }

  function esc(val) {
    return String(val ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));
  }

  function badge(status) {
    return `<span class="badge ${esc(String(status).toLowerCase())}">${esc(status)}</span>`;
  }

  function setText(id, val) {
    const el = $("#" + id);
    if (el) el.textContent = val;
  }

  function toast(msg, error = false) {
    const region = $("#toastRegion");
    if (!region) return;
    const node = document.createElement("div");
    node.className = "toast" + (error ? " error" : "");
    node.textContent = msg;
    region.append(node);
    setTimeout(() => node.remove(), 3400);
  }

  function guardPageAndRenderHeader(expectedRole) {
    const session = getSession();
    if (!session) {
      window.location.href = "index.html";
      return null;
    }
    if (session.baseRole !== "System Admin" && session.activeRole !== session.baseRole) {
      session.activeRole = session.baseRole;
      setSession(session);
    }
    if (session.activeRole !== expectedRole) {
      window.location.href = ROLE_PAGES[session.activeRole] || "index.html";
      return null;
    }

    const header = $("#appHeader");
    if (header) {
      const canSwitch = session.baseRole === "System Admin";
      const roleControl = canSwitch
        ? `<select id="roleSwitcher" class="role-select" aria-label="Switch active role">
            ${ALL_ROLES.map((r) => `<option value="${esc(r)}" ${r === session.activeRole ? "selected" : ""}>${esc(r)}</option>`).join("")}
           </select>`
        : `<span class="user-pill">Role: ${esc(session.activeRole)} (Locked)</span>`;

      header.innerHTML = `
        <div class="brand">
          <span class="brand-mark">H</span>
          <span>
            <strong>HostelHub</strong>
            <small>${esc(ROLE_SUBTITLES[session.activeRole] || "UMS Portal")}</small>
          </span>
        </div>
        <div class="header-controls">
          <span class="cycle">● Cycle · ${esc(db.config.cycle)}</span>
          <span class="user-pill">${esc(session.name)} · Reg ${esc(session.id)}</span>
          ${roleControl}
          <button id="logoutBtn" class="btn outline btn-sm" type="button">Sign out</button>
        </div>
      `;

      const switcher = $("#roleSwitcher");
      if (switcher) {
        switcher.addEventListener("change", (e) => {
          if (session.baseRole !== "System Admin") return;
          const nextRole = e.target.value;
          session.activeRole = nextRole;
          session.activeScope = defaultScopeForRole(nextRole);
          setSession(session);
          window.location.href = ROLE_PAGES[nextRole];
        });
      }

      const logoutBtn = $("#logoutBtn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
          setSession(null);
          window.location.href = "index.html";
        });
      }
    }

    return session;
  }

  /* ---------- Page Initializers ---------- */
  function initLogin() {
    const existing = getSession();
    if (existing && ROLE_PAGES[existing.activeRole]) {
      window.location.href = ROLE_PAGES[existing.activeRole];
      return;
    }

    const form = $("#loginForm");
    const errBox = $("#loginError");
    const errText = $("#loginErrorText");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      errBox.style.display = "none";
      const uuid = ($("#uuidInput").value || "").trim();

      if (!isValidEightDigits(uuid)) {
        errText.textContent = "UUID must be an exact 8-digit numeric value.";
        errBox.style.display = "flex";
        return;
      }

      const user = db.users.find((u) => u.uuid === uuid);
      if (!user) {
        errText.textContent = "No user account found for that 8-digit UUID.";
        errBox.style.display = "flex";
        return;
      }

      if (user.status !== "Active") {
        errText.textContent = "This account is disabled. Contact System Administration.";
        errBox.style.display = "flex";
        return;
      }

      const session = {
        uuid: user.uuid,
        id: user.id,
        name: user.name,
        baseRole: user.role,
        activeRole: user.role,
        activeScope: user.scope || defaultScopeForRole(user.role),
      };
      setSession(session);
      window.location.href = ROLE_PAGES[user.role];
    });
  }

  function initStudent() {
    const session = guardPageAndRenderHeader("Student");
    if (!session) return;

    const form = $("#preferencesForm");
    const requestForm = $("#requestForm");

    // Populate Indian states
    const stateOptions = STATES.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
    $("#homeState").innerHTML = stateOptions;
    $("#partnerState").innerHTML = `<option value="No preference">No preference</option>` + stateOptions;

    const defaultPrefs = {
      homeState: "Assam",
      partnerState: "Assam",
      roomType: "Double sharing",
      lifestyle: ["No preference"],
      sleep: "Regular (11 PM–1 AM)",
      study: "Balanced / flexible",
      cleanliness: "Regular routine",
    };
    const prefs = db.preferencesByUuid[session.uuid] || defaultPrefs;

    for (const key of ["homeState", "partnerState", "roomType", "sleep", "study", "cleanliness"]) {
      if (form.elements[key] && prefs[key]) form.elements[key].value = prefs[key];
    }
    $$('input[name="lifestyle"]', form).forEach((el) => {
      el.checked = (prefs.lifestyle || []).includes(el.value);
    });

    if (session.baseRole === "Student") {
      $("#reqName").value = session.name;
      $("#reqReg").value = session.id;
    }

    function refreshMatches() {
      const currentPrefs = {
        homeState: form.elements.homeState.value,
        partnerState: form.elements.partnerState.value,
        roomType: form.elements.roomType.value,
        lifestyle: $$('input[name="lifestyle"]:checked', form).map((x) => x.value),
        sleep: form.elements.sleep.value,
        study: form.elements.study.value,
        cleanliness: form.elements.cleanliness.value,
      };

      const total = db.rooms.length;
      const vac = db.rooms.filter(isRoomVacant).length;
      const vacPct = total ? Math.round((vac / total) * 100) : 0;
      const matches = rankCompatibleVacantRooms(currentPrefs, db.rooms, db.weights, {
        preferredBlock: $("#reqHostel").value,
        currentRoomNumber: $("#reqCurrentRoom").value,
      });
      const topScore = matches[0] ? matches[0].compatibilityScore : 0;
      const allocPct = vac ? Math.round((vacPct * 0.4) + (topScore * 0.6)) : 0;

      setText("allocationProbability", allocPct + "%");
      setText("vacancyProbability", vacPct + "%");
      $("#allocationBar").style.width = allocPct + "%";
      $("#vacancyBar").style.width = vacPct + "%";
      setText(
        "allocationNote",
        vac
          ? `${vac} vacant room(s) available across blocks. Top match compatibility: ${topScore}%.`
          : "No vacant rooms currently available."
      );

      $("#matchedRoomsTable").innerHTML =
        matches
          .map(
            (m) => `<tr>
              <td><strong>${esc(m.block)} · ${esc(m.roomNumber)}</strong></td>
              <td>Floor ${m.floor}</td>
              <td>${esc(m.roomType)}</td>
              <td>${badge(m.compatibilityScore + "% match")}</td>
            </tr>`
          )
          .join("") || `<tr><td colspan="4">No vacant rooms available.</td></tr>`;

      const prefSelect = $("#reqPreferredRoom");
      const prevVal = prefSelect.value;
      prefSelect.innerHTML =
        `<option value="">Auto-assign highest compatibility room</option>` +
        matches
          .map(
            (m) =>
              `<option value="${esc(m.roomId)}">${esc(m.block)} · Room ${esc(m.roomNumber)} (Floor ${m.floor}, ${m.compatibilityScore}% match)</option>`
          )
          .join("");
      if (prevVal) prefSelect.value = prevVal;

      const myReqs = db.requests.filter((r) => r.reg === session.id || r.ownerUuid === session.uuid);
      if (myReqs.length) {
        const latest = myReqs[0];
        setText("studentRequestStatus", latest.status);
        setText(
          "studentRequestMeta",
          `${latest.id} · ${latest.hostel} (${latest.room}) → Matched Room ${latest.proposedRoomNumber || "Auto"}`
        );
      }
    }

    form.addEventListener("input", refreshMatches);
    form.addEventListener("change", refreshMatches);
    $("#reqHostel").addEventListener("change", refreshMatches);
    $("#reqCurrentRoom").addEventListener("input", refreshMatches);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      db.preferencesByUuid[session.uuid] = {
        homeState: form.elements.homeState.value,
        partnerState: form.elements.partnerState.value,
        roomType: form.elements.roomType.value,
        lifestyle: $$('input[name="lifestyle"]:checked', form).map((x) => x.value),
        sleep: form.elements.sleep.value,
        study: form.elements.study.value,
        cleanliness: form.elements.cleanliness.value,
      };
      save("preferencesByUuid");
      refreshMatches();
      toast("Preferences saved and compatibility scores updated.");
    });

    requestForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("#reqName").value || "").trim();
      const reg = ($("#reqReg").value || "").trim();
      const hostel = $("#reqHostel").value;
      const currentRoom = ($("#reqCurrentRoom").value || "").trim();
      const preferredRoomId = $("#reqPreferredRoom").value;
      const reason = ($("#reqReason").value || "").trim();

      if (!name || !currentRoom) {
        return toast("Complete all required fields.", true);
      }
      if (!isValidEightDigits(reg)) {
        return toast("Registration ID must be an exact 8-digit number.", true);
      }
      if (reg === session.uuid) {
        return toast("Registration ID cannot equal your login UUID.", true);
      }
      if (db.requests.some((r) => r.reg === reg && (r.status === "Pending" || r.status === "Approved"))) {
        return toast("An active request already exists for this 8-digit Registration ID.", true);
      }

      const currentPrefs = db.preferencesByUuid[session.uuid] || defaultPrefs;
      const matches = rankCompatibleVacantRooms(currentPrefs, db.rooms, db.weights, {
        preferredBlock: hostel,
        currentRoomNumber: currentRoom,
      });
      const chosen = matches.find((m) => m.roomId === preferredRoomId) || matches[0];

      const nextNum =
        Math.max(
          1050,
          ...db.requests.map((r) => Number((r.id.match(/\d+$/) || [0])[0]) || 0)
        ) + 1;

      db.requests.unshift({
        id: "REQ-" + nextNum,
        ownerUuid: session.uuid,
        name,
        reg,
        hostel,
        floor: inferFloorFromRoom(currentRoom),
        room: currentRoom,
        partner: currentPrefs.partnerState || "No preference",
        status: "Pending",
        reason,
        proposedRoomId: chosen ? chosen.roomId : undefined,
        proposedRoomNumber: chosen ? chosen.roomNumber : undefined,
        proposedFloor: chosen ? chosen.floor : undefined,
      });
      save("requests");
      refreshMatches();
      toast("Room-change request submitted for Warden review.");
    });

    refreshMatches();
  }

  function initWarden() {
    const session = guardPageAndRenderHeader("Warden");
    if (!session) return;

    const assignedBlock =
      session.activeScope && session.activeScope.startsWith("Block ")
        ? session.activeScope
        : db.policyHostel || "Block A";
    setText("wardenScopeHint", `Assigned scope: ${assignedBlock}`);

    function render() {
      const q = ($("#search").value || "").toLowerCase();
      const statusFilter = $("#statusFilter").value || "all";

      const scopedRequests = db.requests.filter((r) => r.hostel === assignedBlock);
      const filtered = scopedRequests.filter(
        (r) =>
          (statusFilter === "all" || r.status === statusFilter) &&
          [r.name, r.reg, r.id, r.room, r.proposedRoomNumber || ""].some((v) =>
            String(v).toLowerCase().includes(q)
          )
      );

      $("#wardenTable").innerHTML =
        filtered
          .map(
            (r) => `<tr>
              <td><strong>${esc(r.name)}</strong><br /><small>${esc(r.id)}</small></td>
              <td>${esc(r.reg)}</td>
              <td>${esc(r.hostel)} · ${esc(r.room)}</td>
              <td>${r.proposedRoomNumber ? `Room ${esc(r.proposedRoomNumber)} (Floor ${r.proposedFloor || 1})` : "Auto-match"}</td>
              <td>${badge(r.status)}</td>
              <td>
                <button class="btn outline btn-sm" data-action="approve" data-id="${esc(r.id)}">Approve</button>
                <button class="btn outline btn-sm" data-action="waitlist" data-id="${esc(r.id)}">Waitlist</button>
                <button class="btn outline btn-sm" data-action="override" data-id="${esc(r.id)}">Override</button>
              </td>
            </tr>`
          )
          .join("") || `<tr><td colspan="6">No requests found for ${esc(assignedBlock)}.</td></tr>`;

      setText("pendingCount", scopedRequests.filter((r) => r.status === "Pending").length);
      setText("waitingCount", scopedRequests.filter((r) => r.status === "Waiting list").length);
      setText("vacantCount", db.rooms.filter(isRoomVacant).length);

      const allocated = db.rooms.filter(isRoomAllocated);
      $("#wardenAllocatedTable").innerHTML =
        allocated
          .map(
            (rm) => `<tr>
              <td><strong>${esc(rm.id)}</strong></td>
              <td>${esc(rm.roomNumber)}</td>
              <td>Floor ${rm.floor}</td>
              <td>${esc(rm.roomType)}</td>
              <td>${(rm.occupants || []).map((o) => `${esc(o.name)} (${esc(o.reg)})`).join(", ") || "—"}</td>
              <td>${badge("Allocated")}</td>
            </tr>`
          )
          .join("") || `<tr><td colspan="6">No published allocations yet.</td></tr>`;
    }

    $("#wardenTable").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const req = db.requests.find((r) => r.id === btn.dataset.id && r.hostel === assignedBlock);
      if (!req) return;

      const action = btn.dataset.action;
      if (action === "approve") {
        if (req.status !== "Pending" && req.status !== "Waiting list") {
          return toast("Only Pending or Waiting list requests can be approved.", true);
        }
        req.status = "Approved";
        save("requests");
        render();
        toast(`Approved ${req.id}.`);
      } else if (action === "waitlist") {
        req.status = "Waiting list";
        save("requests");
        render();
        toast(`Moved ${req.id} to waiting list.`);
      } else if (action === "override") {
        const reason = prompt("Mandatory policy reason for override:");
        if (!reason || !reason.trim()) return toast("Override cancelled: reason is required.", true);
        const decision = prompt("Enter override decision: Approved or Rejected", "Approved");
        if (decision !== "Approved" && decision !== "Rejected") {
          return toast("Decision must be Approved or Rejected.", true);
        }
        req.status = decision;
        req.overrideReason = reason.trim();
        db.overrides.push({
          role: "Warden",
          actorId: session.id,
          requestId: req.id,
          decision,
          reason: reason.trim(),
          at: new Date().toISOString(),
        });
        save("requests");
        save("overrides");
        render();
        toast("Override decision and reason recorded.");
      }
    });

    $("#search").addEventListener("input", render);
    $("#statusFilter").addEventListener("change", render);

    $("#publishOwn").addEventListener("click", () => {
      const approved = db.requests.filter((r) => r.hostel === assignedBlock && r.status === "Approved");
      if (!approved.length) {
        return toast(`Approve at least one request in ${assignedBlock} first.`, true);
      }

      let publishedCount = 0;
      for (const req of approved) {
        let room = db.rooms.find((rm) => rm.id === req.proposedRoomId && isRoomVacant(rm));
        if (!room) {
          room = db.rooms.find((rm) => rm.block === assignedBlock && isRoomVacant(rm)) || db.rooms.find(isRoomVacant);
        }
        if (!room) continue;

        markRoomAllocated(room, { reg: req.reg, name: req.name });
        req.status = "Published";
        req.allocatedRoom = {
          roomId: room.id,
          roomNumber: room.roomNumber,
          floor: room.floor,
          roomType: room.roomType,
          status: "Allocated",
        };
        publishedCount++;
      }

      save("rooms");
      save("requests");
      render();
      toast(`Published ${publishedCount} allocation(s); matched rooms converted to Allocated.`);
    });

    render();
  }

  function initChief() {
    const session = guardPageAndRenderHeader("Chief Warden");
    if (!session) return;

    function render() {
      $("#crossTable").innerHTML =
        db.cross
          .map(
            (c) => `<tr>
              <td><input type="checkbox" data-select="${esc(c.id)}" ${c.selected ? "checked" : ""} ${c.status !== "Pending" ? "disabled" : ""} /></td>
              <td><strong>${esc(c.id)}</strong><br /><small>${esc(c.name)} (${esc(c.reg || "20240001")})</small></td>
              <td>${esc(c.from)}</td>
              <td>${esc(c.to)}</td>
              <td>${c.score}%</td>
              <td>${badge(c.status)}</td>
            </tr>`
          )
          .join("") || `<tr><td colspan="6">No cross-hostel proposals.</td></tr>`;

      setText("crossPending", db.cross.filter((c) => c.status === "Pending").length);
      setText("crossApproved", db.cross.filter((c) => c.status === "Approved").length);

      const allocated = db.rooms.filter(isRoomAllocated);
      $("#chiefAllocatedTable").innerHTML =
        allocated
          .map(
            (rm) => `<tr>
              <td><strong>${esc(rm.id)}</strong></td>
              <td>${esc(rm.roomNumber)}</td>
              <td>Floor ${rm.floor}</td>
              <td>${esc(rm.roomType)}</td>
              <td>${(rm.occupants || []).map((o) => `${esc(o.name)} (${esc(o.reg)})`).join(", ") || "—"}</td>
              <td>${badge("Allocated")}</td>
            </tr>`
          )
          .join("") || `<tr><td colspan="6">No allocated rooms yet.</td></tr>`;
    }

    $("#crossTable").addEventListener("change", (e) => {
      if (e.target.matches("[data-select]")) {
        const item = db.cross.find((c) => c.id === e.target.dataset.select);
        if (item) item.selected = e.target.checked;
      }
    });

    $("#selectAll").addEventListener("click", () => {
      const pending = db.cross.filter((c) => c.status === "Pending");
      const nextState = !pending.every((c) => c.selected);
      pending.forEach((c) => (c.selected = nextState));
      render();
    });

    $("#approveSelected").addEventListener("click", () => {
      const selected = db.cross.filter((c) => c.selected && c.status === "Pending");
      if (!selected.length) return toast("Select at least one pending proposal.", true);
      selected.forEach((c) => {
        c.status = "Approved";
        c.selected = false;
      });
      save("cross");
      render();
      toast(`Approved ${selected.length} cross-hostel proposal(s).`);
    });

    $("#publishAll").addEventListener("click", () => {
      const approved = db.cross.filter((c) => c.status === "Approved");
      if (!approved.length) return toast("Approve proposals before publishing.", true);

      let publishedCount = 0;
      for (const item of approved) {
        let room = db.rooms.find((rm) => rm.id === item.targetRoomId && isRoomVacant(rm));
        if (!room) room = db.rooms.find(isRoomVacant);
        if (!room) continue;

        markRoomAllocated(room, { reg: item.reg || "20240001", name: item.name });
        item.status = "Published";
        publishedCount++;
      }

      save("rooms");
      save("cross");
      render();
      toast(`Published ${publishedCount} cross-hostel allocation(s).`);
    });

    render();
  }

  function initHostelAdmin() {
    const session = guardPageAndRenderHeader("Hostel Admin");
    if (!session) return;

    const addRoomForm = $("#addRoomForm");
    const cfgForm = $("#inventoryForm");

    cfgForm.elements.hostel.value = db.policyHostel || "Block A";
    cfgForm.elements.cycle.value = db.config.cycle;
    cfgForm.elements.start.value = db.config.start;
    cfgForm.elements.end.value = db.config.end;
    cfgForm.elements.policy.value = db.config.policy;
    cfgForm.elements.stateQuota.value = db.config.quotas.state;
    cfgForm.elements.needQuota.value = db.config.quotas.need;
    cfgForm.elements.seniorityQuota.value = db.config.quotas.seniority;
    cfgForm.elements.otherQuota.value = db.config.quotas.other;

    function renderInventory() {
      const vacant = db.rooms.filter(isRoomVacant);
      const allocated = db.rooms.filter(isRoomAllocated);
      setText("adminTotalRooms", vacant.length + allocated.length);
      setText("adminVacantRooms", vacant.length);
      setText("adminAllocatedRooms", allocated.length);

      $("#adminVacantTable").innerHTML =
        vacant
          .map(
            (rm) => `<tr>
              <td><strong>${esc(rm.id)}</strong></td>
              <td>${esc(rm.block)}</td>
              <td>Floor ${rm.floor}</td>
              <td>${esc(rm.roomNumber)}</td>
              <td>${esc(rm.roomType)}</td>
              <td>${rm.capacity} bed(s)</td>
              <td>${badge("Vacant")}</td>
            </tr>`
          )
          .join("") || `<tr><td colspan="7">No vacant rooms in inventory.</td></tr>`;
    }

    addRoomForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const block = addRoomForm.elements.block.value;
      const floor = Number(addRoomForm.elements.floor.value);
      const roomNumber = (addRoomForm.elements.roomNumber.value || "").trim();
      const roomType = addRoomForm.elements.roomType.value;

      if (!roomNumber) return toast("Room number is required.", true);
      if (db.rooms.some((r) => r.block === block && r.roomNumber.toLowerCase() === roomNumber.toLowerCase())) {
        return toast(`Room ${roomNumber} already exists in ${block}.`, true);
      }

      const cap = getCapacityForRoomType(roomType);
      const blockCode = block.replace(/[^A-Z0-9]/gi, "").toUpperCase();
      db.rooms.push({
        id: `RM-${blockCode}-${roomNumber}`,
        roomNumber,
        floor,
        block,
        roomType,
        capacity: cap,
        occupiedBeds: 0,
        status: "Vacant",
        occupants: [],
      });
      save("rooms");
      addRoomForm.elements.roomNumber.value = "";
      renderInventory();
      toast(`Added vacant room ${roomNumber} to ${block} (Floor ${floor}).`);
    });

    cfgForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const quotas = {
        state: Number(cfgForm.elements.stateQuota.value),
        need: Number(cfgForm.elements.needQuota.value),
        seniority: Number(cfgForm.elements.seniorityQuota.value),
        other: Number(cfgForm.elements.otherQuota.value),
      };
      const sum = quotas.state + quotas.need + quotas.seniority + quotas.other;
      if (sum !== 100) {
        return toast(`Quota shares must total 100%. Current total: ${sum}%.`, true);
      }
      db.policyHostel = cfgForm.elements.hostel.value;
      db.config = {
        cycle: cfgForm.elements.cycle.value,
        start: cfgForm.elements.start.value,
        end: cfgForm.elements.end.value,
        policy: cfgForm.elements.policy.value,
        quotas,
      };
      save("policyHostel");
      save("config");
      toast("Cycle configuration and 100% quotas saved.");
    });

    $("#resetInventory").addEventListener("click", () => {
      if (!confirm("Reset rooms and cycle settings to default seed values?")) return;
      db.rooms = structuredClone(DEFAULTS.rooms);
      db.config = structuredClone(DEFAULTS.config);
      db.policyHostel = DEFAULTS.policyHostel;
      save("rooms");
      save("config");
      save("policyHostel");
      window.location.reload();
    });

    renderInventory();
  }

  function initDsw() {
    const session = guardPageAndRenderHeader("DSW");
    if (!session) return;

    const vacant = db.rooms.filter(isRoomVacant);
    const allocated = db.rooms.filter(isRoomAllocated);
    const total = vacant.length + allocated.length;
    const rate = total ? Math.round((allocated.length / total) * 100) : 0;

    setText("totalRooms", total);
    setText("occupiedRooms", allocated.length);
    setText("vacantRooms", vacant.length);
    setText("occupancyRate", `${rate}% allocated`);
    $("#occupancyBar").style.width = `${rate}%`;

    const approvedCount =
      db.requests.filter((r) => r.status === "Approved" || r.status === "Published").length +
      db.cross.filter((c) => c.status === "Approved" || c.status === "Published").length;
    setText("allocationCount", approvedCount);
    setText("overrideCount", db.overrides.length);

    const blocks = ["Block A", "Block B", "Block C", "Block D"];
    $("#blockBreakdownTable").innerHTML = blocks
      .map((b) => {
        const blockRooms = vacant.filter((r) => r.block === b);
        const floors = Array.from(new Set(blockRooms.map((r) => r.floor))).sort((a, b) => a - b);
        return `<tr>
          <td><strong>${esc(b)}</strong></td>
          <td>${floors.length ? floors.map((f) => `Floor ${f}`).join(", ") : "None"}</td>
          <td>${blockRooms.length}</td>
        </tr>`;
      })
      .join("");

    $("#overrideTable").innerHTML =
      db.overrides
        .slice()
        .reverse()
        .map(
          (o) => `<tr>
            <td>${esc(o.role)}</td>
            <td><strong>${esc(o.requestId)}</strong></td>
            <td>${badge(o.decision)}</td>
            <td>${esc(o.reason)}</td>
          </tr>`
        )
        .join("") || `<tr><td colspan="4">No overrides recorded.</td></tr>`;
  }

  function initSystem() {
    const session = guardPageAndRenderHeader("System Admin");
    if (!session) return;

    const form = $("#weightsForm");
    for (const k of ["state", "lifestyle", "sleep", "room"]) {
      form.elements[k].value = db.weights[k];
      setText(k + "Value", db.weights[k] + "%");
    }

    $$('input[type="range"]', form).forEach((el) => {
      el.addEventListener("input", () => setText(el.name + "Value", el.value + "%"));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nextWeights = {
        state: Number(form.elements.state.value),
        lifestyle: Number(form.elements.lifestyle.value),
        sleep: Number(form.elements.sleep.value),
        room: Number(form.elements.room.value),
      };
      const sum = nextWeights.state + nextWeights.lifestyle + nextWeights.sleep + nextWeights.room;
      if (sum !== 100) {
        return toast(`Compatibility weights must total 100%. Current total: ${sum}%.`, true);
      }
      db.weights = nextWeights;
      save("weights");
      toast("Compatibility weights saved.");
    });

    function renderUsers() {
      const q = ($("#userSearch").value || "").toLowerCase();
      const filtered = db.users.filter((u) =>
        [u.name, u.uuid, u.id, u.role, u.scope, u.status].some((v) =>
          String(v).toLowerCase().includes(q)
        )
      );

      $("#userTable").innerHTML =
        filtered
          .map(
            (u) => `<tr>
              <td><strong>${esc(u.name)}</strong></td>
              <td><code>${esc(u.uuid)}</code></td>
              <td><code>${esc(u.id)}</code></td>
              <td>
                <select data-role="${esc(u.uuid)}" aria-label="Role for ${esc(u.name)}">
                  ${ALL_ROLES.map((r) => `<option ${r === u.role ? "selected" : ""}>${esc(r)}</option>`).join("")}
                </select>
              </td>
              <td>${esc(u.scope)}</td>
              <td>${badge(u.status)}</td>
              <td>
                <button class="btn outline btn-sm" data-toggle="${esc(u.uuid)}">
                  ${u.status === "Active" ? "Disable" : "Enable"}
                </button>
              </td>
            </tr>`
          )
          .join("") || `<tr><td colspan="7">No matching users.</td></tr>`;

      setText("userCount", `Showing ${filtered.length} of ${db.users.length} user profile(s)`);
    }

    $("#userTable").addEventListener("change", (e) => {
      if (!e.target.matches("[data-role]")) return;
      const user = db.users.find((u) => u.uuid === e.target.dataset.role);
      if (!user) return;
      user.role = e.target.value;
      user.scope = defaultScopeForRole(user.role);
      save("users");
      renderUsers();
      toast(`Updated ${user.name}'s role to ${user.role}.`);
    });

    $("#userTable").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toggle]");
      if (!btn) return;
      const user = db.users.find((u) => u.uuid === btn.dataset.toggle);
      if (!user) return;
      if (user.uuid === session.uuid && user.status === "Active") {
        return toast("You cannot disable your own active System Admin account.", true);
      }
      user.status = user.status === "Active" ? "Disabled" : "Active";
      save("users");
      renderUsers();
      toast(`${user.name} is now ${user.status}.`);
    });

    $("#userSearch").addEventListener("input", renderUsers);

    $("#addUser").addEventListener("click", () => {
      const name = prompt("Full name:");
      if (!name || !name.trim()) return;

      const uuid = prompt("Unique 8-digit Login UUID (e.g. 10000099):");
      if (!isValidEightDigits(uuid || "")) {
        return toast("Login UUID must be an exact 8-digit number.", true);
      }

      const regId = prompt("Unique 8-digit Registration ID (must differ from UUID, e.g. 20240099):");
      if (!isValidEightDigits(regId || "")) {
        return toast("Registration ID must be an exact 8-digit number.", true);
      }

      const collision = hasIdentifierCollision(db.users, uuid, regId);
      if (collision) return toast(collision, true);

      const role = prompt(
        "Role (Student, Warden, Chief Warden, Hostel Admin, DSW, or System Admin):",
        "Student"
      );
      if (!ALL_ROLES.includes(role)) {
        return toast("Invalid role selected.", true);
      }

      db.users.push({
        uuid,
        id: regId,
        name: name.trim(),
        role,
        scope: defaultScopeForRole(role),
        status: "Active",
      });
      save("users");
      renderUsers();
      toast(`Created user ${name.trim()} (UUID ${uuid}, Reg ID ${regId}).`);
    });

    renderUsers();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    const handlers = {
      login: initLogin,
      student: initStudent,
      warden: initWarden,
      chief: initChief,
      hostelAdmin: initHostelAdmin,
      dsw: initDsw,
      system: initSystem,
    };
    if (handlers[page]) handlers[page]();
  });
})();
