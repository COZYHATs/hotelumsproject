# HostelHub UMS — University Hostel Management System

A clean, zero-dependency **HTML5, CSS3, and Vanilla JavaScript** web application for university hostel room allocation, roommate compatibility matching, and multi-role administrative oversight.

---

## 1. Project Overview & Purpose

**HostelHub UMS** replaces manual spreadsheet-based hostel room allotment and room-change approvals with a structured, role-isolated portal covering six institutional roles:

1. **System Admin** — Manages user profiles, 8-digit login UUIDs vs. 8-digit Registration IDs, account enable/disable status, compatibility weights, and role switching.
2. **Hostel Admin** — Adds vacant rooms across blocks (`Block A`–`Block D`) and floors, monitors vacant vs. allocated rooms, and configures cycle dates and 100%-validated policy quotas.
3. **Student** — Saves roommate preferences (home state, preferred partner state, lifestyle, sleep schedule, room type), views ranked compatible vacant rooms by floor, and submits room-change requests.
4. **Warden** — Reviews requests scoped to their assigned hostel block, approves, waitlists, or records reasoned overrides, and publishes approved requests into `Allocated` rooms.
5. **Chief Warden** — Reviews cross-hostel transfer proposals, performs bulk approvals, and publishes approved cross-hostel moves.
6. **Dean of Student Welfare (DSW)** — Strictly read-only analytics dashboard for total room inventory, allocation rates, block-and-floor vacancies, and override audit logs.

---

## 2. Clean Repository Structure

```text
hostelhub-ums/
├── index.html                  # Zero-leak 8-digit UUID login entry page
├── student-interface.html      # Student preferences, compatibility matches & request form
├── warden.html                 # Warden own-hostel review, override & publish page
├── chief-warden.html           # Chief Warden cross-hostel review & global publish page
├── hostel-administration.html  # Hostel Admin room inventory & 100% quota configuration
├── student-welfare.html        # DSW strictly read-only analytics & audit log
├── system-administration.html  # System Admin weights & 8-digit UUID/Reg ID management
├── styles.css                  # Shared responsive stylesheet (CSS variables, Grid, Flexbox)
├── app.js                      # Complete application state, auth guard, matching & DOM logic
├── .gitignore                  # Clean Git ignore rules for OS/editor/temp artifacts
└── README.md                   # Complete architecture, viva guide & setup documentation
```

---

## 3. How to Run Locally or Host on GitHub Pages / Vercel

Because the entire project is built with standard static **HTML, CSS, and JavaScript**, no build tools, Node servers, or external packages are required:

1. **Local Execution**: Open `index.html` directly in any modern browser (or serve with VS Code Live Server / `python -m http.server 8080`).
2. **GitHub Pages / Vercel Static Hosting**: Push this folder to a GitHub repository and enable GitHub Pages (root branch) or import the repo into Vercel with default static settings (`index.html` at root).

---

## 4. Test Accounts (8-Digit UUID Sign-In)

The sign-in page (`index.html`) intentionally hides user directories to prevent credential/directory leaks. Use any of the seeded 8-digit UUIDs below to test each role:

| Role | 8-Digit Login UUID | 8-Digit Registration ID | Assigned Scope |
| :--- | :--- | :--- | :--- |
| **System Admin** | `66666607` | `90000001` | System settings (can switch roles) |
| **Student** | `10000001` | `20240001` | Own profile (Rohit Das) |
| **Student** | `10000002` | `20240002` | Own profile (Priyanka Kalita) |
| **Warden** | `20000003` | `30000003` | Block A (Aman Verma) |
| **Chief Warden** | `30000004` | `40000004` | All hostels (Neha Sharma) |
| **Hostel Admin** | `40000005` | `50000005` | Inventory & policy (Vikram Nair) |
| **DSW** | `50000006` | `60000006` | Read-only analytics (Dr. Meera Iyer) |

---

## 5. How the Web App Works (Viva & Technical Walkthrough)

### A. Entry & Page-Level Route Guard (`initLogin` & `guardPageAndRenderHeader`)
- Every protected `.html` page declares its required role via `<body data-page="...">`.
- On `DOMContentLoaded`, `app.js` reads the active session from `localStorage` (`hostelhub_ums_v1_session`), verifies that the user still exists and has `status === "Active"`, and redirects unauthorized or unauthenticated visitors back to `index.html` or their locked role page.
- Only a user whose `baseRole === "System Admin"` renders the header role-switcher dropdown; all other roles remain locked to their assigned workspace.

### B. Strict Separation of 8-Digit UUID vs. 8-Digit Registration ID
- Both identifiers are validated with `/^\d{8}$/`.
- `hasIdentifierCollision()` ensures a user's login `uuid` can never equal their own `id` (Registration ID) or any other user's `uuid` or `id`.

### C. Weighted Compatibility & Proximity Matching (`rankCompatibleVacantRooms`)
- Each vacant room is scored from `0` to `100` against the student's saved preferences using four System Admin weights that must total `100%`:
  - **State preference** (`35%` default)
  - **Lifestyle compatibility** (`25%` default)
  - **Sleep schedule** (`20%` default)
  - **Room sharing type** (`20%` default)
- Ties or equal scores are broken by physical proximity:
  `distance = |roomFloor - currentFloor| * 100 + |roomNumber - currentRoomNumber|`.

### D. Publish-to-Allocated Room Lifecycle (`markRoomAllocated`)
- When a **Warden** or **Chief Warden** clicks **Publish**, each `Approved` request is matched to a `Vacant` room.
- `markRoomAllocated()` transitions the room's status to `"Allocated"`, sets `occupiedBeds = capacity`, records the student occupant, and clears its `block` field (`block: null`) so it is immediately removed from vacant room listings and reflected in live DSW occupancy metrics.
