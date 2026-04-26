# Calendar App — Tasks & Acceptance Criteria

## 1. Project Scaffold
- [x] Create index.html with DOCTYPE, viewport meta, link to style.css, script tag for app.js
- [x] Create empty style.css
- [x] Create empty app.js

**AC:** Opening index.html in a browser shows a blank page with no console errors.

---

## 2. Header & Navigation Controls
- [x] Add header with month label, Prev/Next buttons, Today button, Add Event button
- [x] Wire prevMonth / nextMonth / goToToday in app.js
- [x] Month label updates correctly (e.g. "April 2026")

**AC:**
- Clicking Prev from January goes to December of the prior year
- Clicking Next from December goes to January of the next year
- Clicking Today always shows the current month with no page reload

---

## 3. Calendar Grid Rendering
- [x] Render 7-column day-header row (Sun–Sat)
- [x] Render 42 day cells (6 rows × 7 cols) for any month
- [x] Leading/trailing cells belong to adjacent months and carry `.other-month` class
- [x] Current date cell carries `.today` class
- [x] buildCalendarMatrix handles all edge cases (month starting Sun, Feb in leap year)

**AC:**
- February 2028 (leap year) shows 29 in the correct column
- May 2026 starts on Friday (column index 5)
- No day number is duplicated within a month's cells

---

## 4. localStorage Data Layer
- [x] loadEvents() returns [] when storage is empty, valid array otherwise
- [x] saveEvents() persists array; survives page reload
- [x] generateId() produces unique strings (crypto.randomUUID)
- [x] Corrupt localStorage value is caught and reset to []

**AC:**
- Add an event, reload the page — event is still visible
- Manually set localStorage key to invalid JSON, reload — no crash, grid renders empty

---

## 5. Add-Event Modal
- [x] Modal opens when clicking "+ Add Event" button
- [x] Date field pre-filled when modal opened by clicking a day cell
- [x] All form fields clear between openings (no stale data)
- [x] Delete button is hidden when adding a new event

**AC:**
- Click a cell for 2026-05-10, open modal — date field shows "2026-05-10"
- Close and reopen via header button — date field is blank or today's date

---

## 6. Form Validation
- [x] Save with empty title shows inline error, does not close modal
- [x] Save with end time before start time shows inline error, does not close modal
- [x] Errors clear when user corrects the field and resubmits
- [x] Events with no times (time fields blank) save successfully

**AC:**
- Submit with title="" → error text visible in #err-title
- Submit with start=14:00, end=09:00 → error text visible in #err-time
- Submit with title="Lunch", start="", end="" → event saves, no error

---

## 7. Edit & Delete Events
- [x] Clicking an event chip opens modal pre-populated with all fields
- [x] Saving edits updates the event in-place (same id, no duplicate)
- [x] Delete button is visible in edit mode; requires native confirm() before deleting

**AC:**
- Edit title of existing event, save — chip on grid shows new title
- Delete event — chip disappears from grid; event absent from localStorage
- Press Cancel after opening edit — no data changed

---

## 8. CSS Layout & Responsive Design
- [x] Grid uses `grid-template-columns: repeat(7, 1fr)`
- [x] Modal uses `width: min(480px, 95vw)` — readable on 375 px wide phone
- [x] On screens < 480 px, event chips shrink to colored dots (no layout overflow)
- [x] Header buttons remain reachable on 375 px viewport

**AC:**
- Resize browser to 375 px width — no horizontal scrollbar appears on body
- Modal opened on 375 px — form is fully visible and scrollable
- Chips on a day with 3+ events do not break out of cell bounds

---

## 9. Accessibility & UX Polish
- [x] Modal has role="dialog" and aria-modal="true"
- [x] Pressing Escape closes modal
- [x] Clicking outside modal (on overlay) closes modal
- [x] Today's cell is visually distinct (background highlight)
- [x] `.other-month` cells are visually dimmed

**AC:**
- Press Escape with modal open — modal closes, no JS error
- Tab through form fields — logical order, no focus trap outside modal
- Today's cell is noticeably different from other same-month cells

---

## 10. End-to-End Verification
- [ ] Open app fresh (cleared localStorage)
- [ ] Add 3 events on different days in current month
- [ ] Navigate to next month and back — events still present
- [ ] Edit one event's title and time
- [ ] Delete one event
- [ ] Reload page — 2 remaining events are correct

**AC:** All 6 steps above complete without console errors or visual glitches.
