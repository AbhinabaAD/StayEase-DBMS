/* StayEase frontend - plain JavaScript, no libraries.
   Every screen reads from and writes to the Spring Boot REST API (MySQL). No sample data. */
"use strict";

const API_BASE = "/api"; // same origin as the page served by Spring Boot (http://localhost:8080)

/* ---------- 1. Icons (simple SVG paths) ---------- */
const icons = {
  dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  hotel: "M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01",
  pin: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
  bed: "M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9",
  tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
  calendar: "M3 4h18v18H3zM16 2v4M8 2v4M3 10h18",
  key: "M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4",
  card: "M1 4h22v16H1zM1 10h22",
  briefcase: "M2 7h20v14H2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
  coffee: "M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4zM6 1v3M10 1v3M14 1v3",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z",
  plus: "M12 5v14M5 12h14",
  search: "M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14"
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;

/* ---------- 2. Small helpers ---------- */
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Accepts "2026-11-29", "2026-11-29T10:30:00", [2026,11,29,...] and returns a local Date (or null)
function parseDate(v) {
  if (v === null || v === undefined || v === "") return null;
  if (Array.isArray(v)) return new Date(v[0], v[1] - 1, v[2], v[3] || 0, v[4] || 0, v[5] || 0);
  const s = String(v);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  const d = new Date(s);
  return isNaN(d) ? null : d;
}
const isoDate = (v) => { const d = parseDate(v); return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : ""; };
const isoDateTime = (v) => { const d = parseDate(v); return d ? `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` : ""; };
const fmtDate = (v) => { const d = parseDate(v); return d ? `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : "-"; };
const fmtDateTime = (v) => { const d = parseDate(v); return d ? `${fmtDate(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}` : "-"; };
const today = () => isoDate(new Date());
const nowLocal = () => isoDateTime(new Date());
const money = (v) =>
  v === null || v === undefined || v === ""
    ? "-"
    : "₹" + Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dash = (v) => (v === null || v === undefined || v === "" ? "-" : v);
const num = (v) => (v === "" || v === null || v === undefined ? null : Number(v));

// Status text -> badge colour
const badgeColors = {
  CONFIRMED: "green", COMPLETED: "blue", PENDING: "amber", CANCELLED: "red",
  ACTIVE: "green", MAINTENANCE: "amber", INACTIVE: "red",
  SUCCESS: "green", FAILED: "red", REFUNDED: "gray"
};
const badge = (v) => {
  const key = String(v ?? "").toUpperCase();
  return badgeColors[key] ? `<span class="badge ${badgeColors[key]}">${esc(v)}</span>` : esc(dash(v));
};

function toast(message, type = "success") {
  const t = $("toast");
  t.textContent = message;
  t.className = "toast show" + (type === "error" ? " error" : "");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), type === "error" ? 4500 : 2600);
}

/* ---------- 3. API client ---------- */
class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(API_BASE + path, { headers: { "Content-Type": "application/json" }, ...options });
  } catch (e) {
    throw new ApiError("Cannot reach the server. Is the StayEase backend running?", 0);
  }
  const text = await res.text();
  let body = null;
  if (text) { try { body = JSON.parse(text); } catch (e) { body = null; } }
  if (!res.ok) {
    throw new ApiError((body && body.message) || `Request failed (${res.status})`, res.status, (body && body.errors) || {});
  }
  return body;
}

/* ---------- 4. Module definitions (all 12 modules) ----------
   columns : table columns  { label, get(record) -> text, html(record) -> html (optional), cls }
   fields  : form inputs    { key, label, type, required, max, min, step, options(ctx), dependsOn, serverKey, ... }
   refs    : endpoints loaded for dropdowns when the form opens
   toForm  : record -> initial form values        defaults : () -> initial values for "Add"
   toPayload(values, record) : form values -> JSON sent to the API                              */
const STATUS_OPTS = (list) => list.map((v) => ({ value: v, label: v }));
const optionsFrom = (list, value, label) => (list || []).map((r) => ({ value: String(value(r)), label: label(r) }));

const branchLabel = (b) => `${b.branchName}${b.hotel ? " — " + b.hotel.hotelName : ""}`;
const bookingLabel = (b) =>
  `#${b.bookingId} · ${b.customer ? b.customer.fullName : "?"} · ${b.branch ? b.branch.branchName : "?"} · ${fmtDate(b.checkInDate)} → ${fmtDate(b.checkOutDate)}`;
const branchSelect = (key = "branchId") => ({
  key, serverKey: "branch", label: "Hotel branch", type: "select", required: true,
  options: ({ data }) => optionsFrom(data["/branches"], (b) => b.branchId, branchLabel)
});

const modules = {
  dashboard: { title: "Dashboard", icon: "dashboard" },

  customers: {
    title: "Customers", singular: "Customer", icon: "users", endpoint: "/customers",
    id: (r) => r.customerId,
    columns: [
      { label: "ID", get: (r) => r.customerId, cls: "id" },
      { label: "Name", get: (r) => r.fullName },
      { label: "Email", get: (r) => r.email },
      { label: "Phone", get: (r) => dash(r.phone) },
      { label: "Joined", get: (r) => fmtDate(r.createdAt) }
    ],
    fields: [
      { key: "fullName", label: "Full name", type: "text", required: true, max: 100 },
      { key: "email", label: "Email", type: "email", required: true, max: 150 },
      { key: "phone", label: "Phone", type: "text", required: true, max: 20 }
    ],
    toForm: (r) => ({ fullName: r.fullName, email: r.email, phone: r.phone }),
    toPayload: (v) => ({ fullName: v.fullName, email: v.email, phone: v.phone })
  },

  hotels: {
    title: "Hotels", singular: "Hotel", icon: "hotel", endpoint: "/hotels",
    id: (r) => r.hotelId,
    columns: [
      { label: "ID", get: (r) => r.hotelId, cls: "id" },
      { label: "Hotel", get: (r) => r.hotelName },
      { label: "Description", get: (r) => dash(r.description), cls: "wrap" }
    ],
    fields: [
      { key: "hotelName", label: "Hotel name", type: "text", required: true, max: 100, full: true },
      { key: "description", label: "Description", type: "textarea", max: 1000, full: true }
    ],
    toForm: (r) => ({ hotelName: r.hotelName, description: r.description }),
    toPayload: (v) => ({ hotelName: v.hotelName, description: v.description || null })
  },

  branches: {
    title: "Branches", singular: "Branch", icon: "pin", endpoint: "/branches",
    refs: ["/hotels"],
    id: (r) => r.branchId,
    columns: [
      { label: "ID", get: (r) => r.branchId, cls: "id" },
      { label: "Branch", get: (r) => r.branchName },
      { label: "Hotel", get: (r) => r.hotel ? r.hotel.hotelName : "-" },
      { label: "Address", get: (r) => dash(r.address) },
      { label: "City", get: (r) => dash(r.city) },
      { label: "State", get: (r) => dash(r.state) },
      { label: "Pincode", get: (r) => dash(r.pincode) },
      { label: "Country", get: (r) => dash(r.country) },
      { label: "Phone", get: (r) => dash(r.phone) }
    ],
    fields: [
      { key: "hotelId", serverKey: "hotel", label: "Hotel", type: "select", required: true, full: true,
        options: ({ data }) => optionsFrom(data["/hotels"], (h) => h.hotelId, (h) => h.hotelName) },
      { key: "branchName", label: "Branch name", type: "text", required: true, max: 100, full: true },
      { key: "address", label: "Address", type: "text", required: true, max: 255, full: true },
      { key: "city", label: "City", type: "text", required: true, max: 100 },
      { key: "state", label: "State", type: "text", required: true, max: 100 },
      { key: "pincode", label: "Pincode", type: "text", required: true, max: 10 },
      { key: "country", label: "Country", type: "text", required: true, max: 100 },
      { key: "phone", label: "Phone", type: "text", max: 20 }
    ],
    defaults: () => ({ country: "India" }),
    toForm: (r) => ({ hotelId: r.hotel ? r.hotel.hotelId : "", branchName: r.branchName, address: r.address, city: r.city,
      state: r.state, pincode: r.pincode, country: r.country, phone: r.phone }),
    toPayload: (v) => ({ hotel: { hotelId: num(v.hotelId) }, branchName: v.branchName, address: v.address, city: v.city,
      state: v.state, pincode: v.pincode, country: v.country, phone: v.phone || null })
  },

  rooms: {
    title: "Rooms", singular: "Room", icon: "bed", endpoint: "/rooms",
    refs: ["/branches", "/room-types"],
    id: (r) => r.roomId,
    columns: [
      { label: "ID", get: (r) => r.roomId, cls: "id" },
      { label: "Room No.", get: (r) => r.roomNumber },
      { label: "Branch", get: (r) => r.branch ? r.branch.branchName : "-" },
      { label: "Type", get: (r) => r.roomType ? r.roomType.typeName : "-" },
      { label: "Capacity", get: (r) => r.roomType ? r.roomType.capacity : "-" },
      { label: "Floor", get: (r) => dash(r.floor) },
      { label: "Status", get: (r) => r.roomStatus, html: (r) => badge(r.roomStatus) }
    ],
    fields: [
      branchSelect(),
      { key: "roomNumber", label: "Room number", type: "text", required: true, max: 20 },
      { key: "roomTypeId", serverKey: "roomType", label: "Room type", type: "select", required: true,
        options: ({ data }) => optionsFrom(data["/room-types"], (t) => t.roomTypeId, (t) => `${t.typeName} (${t.capacity} guests)`) },
      { key: "floor", label: "Floor", type: "number", min: 0, step: 1 },
      { key: "roomStatus", label: "Status", type: "select", required: true, options: () => STATUS_OPTS(["ACTIVE", "MAINTENANCE", "INACTIVE"]) }
    ],
    defaults: () => ({ roomStatus: "ACTIVE" }),
    toForm: (r) => ({ branchId: r.branch ? r.branch.branchId : "", roomNumber: r.roomNumber,
      roomTypeId: r.roomType ? r.roomType.roomTypeId : "", floor: r.floor, roomStatus: r.roomStatus }),
    toPayload: (v) => ({ branch: { branchId: num(v.branchId) }, roomNumber: v.roomNumber,
      roomType: { roomTypeId: num(v.roomTypeId) }, floor: num(v.floor), roomStatus: v.roomStatus })
  },

  roomTypes: {
    title: "Room Types", singular: "Room Type", icon: "tag", endpoint: "/room-types",
    id: (r) => r.roomTypeId,
    columns: [
      { label: "ID", get: (r) => r.roomTypeId, cls: "id" },
      { label: "Type", get: (r) => r.typeName },
      { label: "Capacity", get: (r) => r.capacity },
      { label: "Description", get: (r) => dash(r.description), cls: "wrap" }
    ],
    fields: [
      { key: "typeName", label: "Type name", type: "text", required: true, max: 50 },
      { key: "capacity", label: "Capacity (guests)", type: "number", required: true, min: 1, step: 1 },
      { key: "description", label: "Description", type: "textarea", full: true }
    ],
    toForm: (r) => ({ typeName: r.typeName, capacity: r.capacity, description: r.description }),
    toPayload: (v) => ({ typeName: v.typeName, capacity: num(v.capacity), description: v.description || null })
  },

  bookings: {
    title: "Bookings", singular: "Booking", icon: "calendar", endpoint: "/bookings",
    refs: ["/customers", "/branches"],
    id: (r) => r.bookingId,
    columns: [
      { label: "ID", get: (r) => r.bookingId, cls: "id" },
      { label: "Customer", get: (r) => r.customer ? r.customer.fullName : "-" },
      { label: "Branch", get: (r) => r.branch ? r.branch.branchName : "-" },
      { label: "Booked on", get: (r) => fmtDate(r.bookingDate) },
      { label: "Check-in", get: (r) => fmtDate(r.checkInDate) },
      { label: "Check-out", get: (r) => fmtDate(r.checkOutDate) },
      { label: "Status", get: (r) => r.bookingStatus, html: (r) => badge(r.bookingStatus) }
    ],
    fields: [
      { key: "customerId", serverKey: "customer", label: "Customer", type: "select", required: true,
        options: ({ data }) => optionsFrom(data["/customers"], (c) => c.customerId, (c) => `${c.fullName} (${c.email})`) },
      branchSelect(),
      { key: "checkInDate", label: "Check-in date", type: "date", required: true },
      { key: "checkOutDate", label: "Check-out date", type: "date", required: true },
      { key: "bookingStatus", label: "Status", type: "select", required: true, full: true,
        options: () => STATUS_OPTS(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]) }
    ],
    defaults: () => ({ bookingStatus: "PENDING" }),
    toForm: (r) => ({ customerId: r.customer ? r.customer.customerId : "", branchId: r.branch ? r.branch.branchId : "",
      checkInDate: isoDate(r.checkInDate), checkOutDate: isoDate(r.checkOutDate), bookingStatus: r.bookingStatus }),
    // Existing bookings may be edited (e.g. completed) without moving their past check-in date
    validate: (v, record) => {
      const errs = {};
      if (v.checkInDate && v.checkOutDate && v.checkOutDate <= v.checkInDate) errs.checkOutDate = "Check-out date must be after check-in date";
      const checkInChanged = !record || v.checkInDate !== isoDate(record.checkInDate);
      if (v.checkInDate && checkInChanged && v.checkInDate < today()) errs.checkInDate = "Check-in date cannot be in the past";
      return errs;
    },
    toPayload: (v, record) => ({
      customer: { customerId: num(v.customerId) }, branch: { branchId: num(v.branchId) },
      bookingDate: record && record.bookingDate ? isoDateTime(record.bookingDate) : nowLocal(),
      checkInDate: v.checkInDate, checkOutDate: v.checkOutDate, bookingStatus: v.bookingStatus
    })
  },

  allocations: {
    title: "Room Allocations", singular: "Room Allocation", icon: "key", endpoint: "/booking-rooms",
    refs: ["/bookings", "/rooms"],
    id: (r) => `${r.booking.bookingId}/${r.room.roomId}`,
    columns: [
      { label: "Booking", get: (r) => `#${r.booking.bookingId}`, cls: "id" },
      { label: "Guest", get: (r) => r.booking.customer ? r.booking.customer.fullName : "-" },
      { label: "Branch", get: (r) => r.booking.branch ? r.booking.branch.branchName : "-" },
      { label: "Stay", get: (r) => `${fmtDate(r.booking.checkInDate)} → ${fmtDate(r.booking.checkOutDate)}` },
      { label: "Room", get: (r) => r.room.roomNumber },
      { label: "Type", get: (r) => r.room.roomType ? r.room.roomType.typeName : "-" },
      { label: "Rate / night", get: (r) => money(r.agreedRatePerNight) },
      { label: "Booking status", get: (r) => r.booking.bookingStatus, html: (r) => badge(r.booking.bookingStatus) }
    ],
    fields: [
      // Only pending/confirmed bookings are eligible; the room list follows the booking's branch
      { key: "bookingId", serverKey: "booking", label: "Booking", type: "select", required: true, full: true, lockOnEdit: true,
        options: ({ data, editing }) => optionsFrom(
          (data["/bookings"] || []).filter((b) => editing || ["PENDING", "CONFIRMED"].includes(b.bookingStatus)),
          (b) => b.bookingId, bookingLabel) },
      { key: "roomId", serverKey: "room", label: "Room", type: "select", required: true, full: true, lockOnEdit: true,
        dependsOn: ["bookingId"], emptyLabel: "Select a booking first",
        options: ({ data, values, editing }) => {
          const booking = (data["/bookings"] || []).find((b) => String(b.bookingId) === String(values.bookingId));
          if (!booking) return [];
          return optionsFrom(
            (data["/rooms"] || []).filter((r) => r.branch && booking.branch && r.branch.branchId === booking.branch.branchId
              && (editing || r.roomStatus === "ACTIVE")),
            (r) => r.roomId, (r) => `${r.roomNumber} · ${r.roomType ? r.roomType.typeName : "-"} · floor ${dash(r.floor)} · ${r.roomStatus}`);
        } },
      { key: "agreedRatePerNight", label: "Agreed rate per night (₹)", type: "number", required: true, min: 0.01, step: 0.01, full: true }
    ],
    toForm: (r) => ({ bookingId: r.booking.bookingId, roomId: r.room.roomId, agreedRatePerNight: r.agreedRatePerNight }),
    toPayload: (v) => ({ booking: { bookingId: num(v.bookingId) }, room: { roomId: num(v.roomId) }, agreedRatePerNight: num(v.agreedRatePerNight) })
  },

  payments: {
    title: "Payments", singular: "Payment", icon: "card", endpoint: "/payments",
    refs: ["/bookings"],
    id: (r) => r.paymentId,
    columns: [
      { label: "ID", get: (r) => r.paymentId, cls: "id" },
      { label: "Booking", get: (r) => r.booking ? `#${r.booking.bookingId}` : "-" },
      { label: "Method", get: (r) => dash(r.paymentMethod) },
      { label: "Amount", get: (r) => money(r.amount) },
      { label: "Date", get: (r) => fmtDateTime(r.paymentDate) },
      { label: "Reference", get: (r) => dash(r.transactionReference) },
      { label: "Status", get: (r) => r.paymentStatus, html: (r) => badge(r.paymentStatus) }
    ],
    fields: [
      { key: "bookingId", serverKey: "booking", label: "Booking", type: "select", required: true, full: true,
        options: ({ data }) => optionsFrom(data["/bookings"], (b) => b.bookingId, bookingLabel) },
      { key: "amount", label: "Amount (₹)", type: "number", required: true, min: 0.01, step: 0.01 },
      { key: "paymentDate", label: "Payment date & time", type: "datetime-local", required: true },
      { key: "paymentMethod", label: "Method", type: "select", required: true, options: () => STATUS_OPTS(["CASH", "CARD", "UPI", "NET_BANKING"]) },
      { key: "paymentStatus", label: "Status", type: "select", required: true, options: () => STATUS_OPTS(["PENDING", "SUCCESS", "FAILED", "REFUNDED"]) },
      { key: "transactionReference", label: "Transaction reference", type: "text", max: 100, full: true }
    ],
    defaults: () => ({ paymentDate: nowLocal().slice(0, 16), paymentStatus: "PENDING" }),
    toForm: (r) => ({ bookingId: r.booking ? r.booking.bookingId : "", amount: r.amount,
      paymentDate: isoDateTime(r.paymentDate).slice(0, 16), paymentMethod: r.paymentMethod,
      paymentStatus: r.paymentStatus, transactionReference: r.transactionReference }),
    toPayload: (v) => ({ booking: { bookingId: num(v.bookingId) }, amount: num(v.amount),
      paymentDate: v.paymentDate.length === 16 ? v.paymentDate + ":00" : v.paymentDate,
      paymentMethod: v.paymentMethod, paymentStatus: v.paymentStatus, transactionReference: v.transactionReference || null })
  },

  employees: {
    title: "Employees", singular: "Employee", icon: "briefcase", endpoint: "/employees",
    refs: ["/branches"],
    id: (r) => r.employeeId,
    columns: [
      { label: "ID", get: (r) => r.employeeId, cls: "id" },
      { label: "Name", get: (r) => r.fullName },
      { label: "Designation", get: (r) => dash(r.designation) },
      { label: "Branch", get: (r) => r.branch ? r.branch.branchName : "-" },
      { label: "Email", get: (r) => r.email },
      { label: "Phone", get: (r) => dash(r.phone) },
      { label: "Hired", get: (r) => fmtDate(r.hireDate) }
    ],
    fields: [
      { key: "fullName", label: "Full name", type: "text", required: true, max: 100 },
      branchSelect(),
      { key: "email", label: "Email", type: "email", required: true, max: 150 },
      { key: "phone", label: "Phone", type: "text", required: true, max: 20 },
      { key: "designation", label: "Designation", type: "text", required: true, max: 100 },
      { key: "hireDate", label: "Hire date", type: "date", required: true }
    ],
    toForm: (r) => ({ fullName: r.fullName, branchId: r.branch ? r.branch.branchId : "", email: r.email, phone: r.phone,
      designation: r.designation, hireDate: isoDate(r.hireDate) }),
    toPayload: (v) => ({ branch: { branchId: num(v.branchId) }, fullName: v.fullName, email: v.email, phone: v.phone,
      designation: v.designation, hireDate: v.hireDate })
  },

  services: {
    title: "Services", singular: "Service", icon: "coffee", endpoint: "/services",
    refs: ["/branches"],
    id: (r) => r.serviceId,
    columns: [
      { label: "ID", get: (r) => r.serviceId, cls: "id" },
      { label: "Service", get: (r) => r.serviceName },
      { label: "Branch", get: (r) => r.branch ? r.branch.branchName : "-" },
      { label: "Price", get: (r) => money(r.servicePrice) },
      { label: "Description", get: (r) => dash(r.description), cls: "wrap" }
    ],
    fields: [
      branchSelect(),
      { key: "serviceName", label: "Service name", type: "text", required: true, max: 100 },
      { key: "servicePrice", label: "Price (₹)", type: "number", required: true, min: 0, step: 0.01, full: true },
      { key: "description", label: "Description", type: "textarea", full: true }
    ],
    toForm: (r) => ({ branchId: r.branch ? r.branch.branchId : "", serviceName: r.serviceName,
      servicePrice: r.servicePrice, description: r.description }),
    toPayload: (v) => ({ branch: { branchId: num(v.branchId) }, serviceName: v.serviceName,
      servicePrice: num(v.servicePrice), description: v.description || null })
  },

  bookingServices: {
    title: "Booking Services", singular: "Booking Service", icon: "list", endpoint: "/booking-services",
    refs: ["/bookings", "/services"],
    id: (r) => r.bookingServiceId,
    columns: [
      { label: "ID", get: (r) => r.bookingServiceId, cls: "id" },
      { label: "Booking", get: (r) => r.booking ? `#${r.booking.bookingId}` : "-" },
      { label: "Guest", get: (r) => r.booking && r.booking.customer ? r.booking.customer.fullName : "-" },
      { label: "Service", get: (r) => r.service ? r.service.serviceName : "-" },
      { label: "Date", get: (r) => fmtDate(r.serviceDate) },
      { label: "Qty", get: (r) => r.quantity },
      { label: "Unit price", get: (r) => money(r.unitPrice) },
      { label: "Total", get: (r) => money(Number(r.quantity) * Number(r.unitPrice)) }
    ],
    fields: [
      { key: "bookingId", serverKey: "booking", label: "Booking", type: "select", required: true, full: true,
        options: ({ data }) => optionsFrom(data["/bookings"], (b) => b.bookingId, bookingLabel) },
      // Services are offered per branch, so the list follows the booking's branch
      { key: "serviceId", serverKey: "service", label: "Service", type: "select", required: true, full: true,
        dependsOn: ["bookingId"], emptyLabel: "Select a booking first",
        options: ({ data, values }) => {
          const booking = (data["/bookings"] || []).find((b) => String(b.bookingId) === String(values.bookingId));
          if (!booking) return [];
          return optionsFrom(
            (data["/services"] || []).filter((s) => s.branch && booking.branch && s.branch.branchId === booking.branch.branchId),
            (s) => s.serviceId, (s) => `${s.serviceName} (${money(s.servicePrice)})`);
        },
        // Pre-fill the unit price from the chosen service
        afterChange: ({ data, values, setValue }) => {
          const service = (data["/services"] || []).find((s) => String(s.serviceId) === String(values.serviceId));
          if (service) setValue("unitPrice", service.servicePrice);
        } },
      { key: "serviceDate", label: "Service date", type: "date", required: true },
      { key: "quantity", label: "Quantity", type: "number", required: true, min: 1, step: 1 },
      { key: "unitPrice", label: "Unit price (₹)", type: "number", required: true, min: 0, step: 0.01, full: true }
    ],
    defaults: () => ({ serviceDate: today(), quantity: 1 }),
    toForm: (r) => ({ bookingId: r.booking ? r.booking.bookingId : "", serviceId: r.service ? r.service.serviceId : "",
      serviceDate: isoDate(r.serviceDate), quantity: r.quantity, unitPrice: r.unitPrice }),
    toPayload: (v) => ({ booking: { bookingId: num(v.bookingId) }, service: { serviceId: num(v.serviceId) },
      serviceDate: v.serviceDate, quantity: num(v.quantity), unitPrice: num(v.unitPrice) })
  },

  reviews: {
    title: "Reviews", singular: "Review", icon: "star", endpoint: "/reviews",
    refs: ["/bookings", "/reviews"],
    id: (r) => r.reviewId,
    columns: [
      { label: "ID", get: (r) => r.reviewId, cls: "id" },
      { label: "Booking", get: (r) => r.booking ? `#${r.booking.bookingId}` : "-" },
      { label: "Guest", get: (r) => r.booking && r.booking.customer ? r.booking.customer.fullName : "-" },
      { label: "Branch", get: (r) => r.booking && r.booking.branch ? r.booking.branch.branchName : "-" },
      { label: "Rating", get: (r) => "★".repeat(r.rating) + "☆".repeat(5 - r.rating), cls: "stars" },
      { label: "Comments", get: (r) => dash(r.comments), cls: "wrap" },
      { label: "Date", get: (r) => fmtDate(r.reviewDate) }
    ],
    fields: [
      // Each booking can have only one review
      { key: "bookingId", serverKey: "booking", label: "Booking", type: "select", required: true, full: true,
        options: ({ data, editing, values }) => {
          const reviewed = new Set((data["/reviews"] || []).filter((r) => r.booking).map((r) => String(r.booking.bookingId)));
          return optionsFrom(
            (data["/bookings"] || []).filter((b) => !reviewed.has(String(b.bookingId)) || (editing && String(b.bookingId) === String(values.bookingId))),
            (b) => b.bookingId, bookingLabel);
        } },
      { key: "rating", label: "Rating", type: "select", required: true,
        options: () => [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} ${"★".repeat(n)}` })) },
      { key: "reviewDate", label: "Review date", type: "date", required: true },
      { key: "comments", label: "Comments", type: "textarea", max: 1000, full: true }
    ],
    defaults: () => ({ reviewDate: today() }),
    toForm: (r) => ({ bookingId: r.booking ? r.booking.bookingId : "", rating: r.rating, reviewDate: isoDate(r.reviewDate), comments: r.comments }),
    toPayload: (v) => ({ booking: { bookingId: num(v.bookingId) }, rating: num(v.rating), reviewDate: v.reviewDate, comments: v.comments || null })
  }
};

modules.allocations.label = (r) => `room ${r.room.roomNumber} on booking #${r.booking.bookingId}`;
const recordLabel = (m, r) => (m.label ? m.label(r) : `${m.singular} #${m.id(r)}`);

/* ---------- 5. Navigation state ---------- */
let navToken = 0; // lets slow responses from a previous page be ignored
const current = { key: null, rows: [], shown: [], query: "" };

/* ---------- 6. Table pages ---------- */
function rowText(m, r) {
  return m.columns.map((c) => String(c.get(r))).join(" ").toLowerCase();
}

function tableHTML(m, rows) {
  const head = m.columns.map((c) => `<th>${esc(c.label)}</th>`).join("") + `<th class="actions-h">Actions</th>`;
  const body = rows.map((r, i) =>
    `<tr>${m.columns.map((c) => `<td class="${c.cls || ""}">${c.html ? c.html(r) : esc(c.get(r))}</td>`).join("")}` +
    `<td class="actions">` +
    `<button class="btn-sm" data-act="edit" data-i="${i}">Edit</button>` +
    `<button class="btn-sm danger" data-act="delete" data-i="${i}">Delete</button></td></tr>`
  ).join("");
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function drawTable() {
  const m = modules[current.key];
  const box = $("tableBox");
  if (!box) return;
  const q = current.query.trim().toLowerCase();
  current.shown = q ? current.rows.filter((r) => rowText(m, r).includes(q)) : current.rows;
  $("recordCount").textContent = q ? `${current.shown.length} of ${current.rows.length} records` : `${current.rows.length} records`;
  if (!current.rows.length) {
    box.innerHTML = `<div class="empty">No ${esc(m.title.toLowerCase())} yet. Use “Add ${esc(m.singular)}” to create the first record.</div>`;
  } else if (!current.shown.length) {
    box.innerHTML = `<div class="empty">No records match your search.</div>`;
  } else {
    box.innerHTML = tableHTML(m, current.shown);
  }
}

async function loadTable(token) {
  const m = modules[current.key];
  const box = $("tableBox");
  box.innerHTML = `<div class="loading"><span class="spinner"></span>Loading ${esc(m.title.toLowerCase())}…</div>`;
  try {
    const rows = await api(m.endpoint);
    if (token !== undefined && token !== navToken) return;
    current.rows = rows || [];
    drawTable();
  } catch (e) {
    if (token !== undefined && token !== navToken) return;
    box.innerHTML = `<div class="load-error">Could not load ${esc(m.title.toLowerCase())}: ${esc(e.message)}<br><button class="btn" id="retry">Try again</button></div>`;
    $("retry").onclick = () => loadTable(navToken);
  }
}

function renderTablePage(key) {
  const m = modules[key];
  current.key = key; current.rows = []; current.shown = []; current.query = "";
  const topSearch = document.querySelector(".top-search input");
  if (topSearch) topSearch.value = "";
  $("view").innerHTML = `
    <div class="page-head">
      <label class="search">${icon("search")}<input id="search" type="text" placeholder="Search ${esc(m.title.toLowerCase())}" aria-label="Search ${esc(m.title)}"></label>
      <span class="count-note" id="recordCount"></span>
      <button class="btn gold" id="addBtn">${icon("plus")}Add ${esc(m.singular)}</button>
    </div>
    <div class="card table-card" id="tableBox"></div>`;
  $("search").addEventListener("input", (e) => setQuery(e.target.value));
  $("addBtn").addEventListener("click", () => openForm(key, null));
  $("tableBox").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const record = current.shown[Number(btn.dataset.i)];
    if (!record) return;
    btn.dataset.act === "edit" ? openForm(key, record) : confirmDelete(key, record);
  });
  loadTable(navToken);
}

function setQuery(value) {
  current.query = value;
  const local = $("search");
  if (local && local.value !== value) local.value = value;
  const top = document.querySelector(".top-search input");
  if (top && top.value !== value) top.value = value;
  if (current.key && current.key !== "dashboard") drawTable();
}

/* ---------- 7. Add / Edit form ---------- */
function showModal(html) {
  $("modal").innerHTML = html;
  $("modal").classList.add("show");
}
function closeModal() {
  $("modal").classList.remove("show");
  $("modal").innerHTML = "";
}

function optionsHTML(f, ctx, selected) {
  const opts = f.options(ctx);
  const placeholder = opts.length || !f.emptyLabel ? "Select…" : f.emptyLabel;
  return `<option value="">${esc(placeholder)}</option>` +
    opts.map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(selected ?? "") ? " selected" : ""}>${esc(o.label)}</option>`).join("");
}

function fieldHTML(f, values, ctx) {
  const id = "f_" + f.key;
  const v = values[f.key] ?? "";
  const disabled = f.lockOnEdit && ctx.editing ? " disabled" : "";
  let control;
  if (f.type === "select") {
    control = `<select id="${id}" data-key="${f.key}"${disabled}>${optionsHTML(f, ctx, v)}</select>`;
  } else if (f.type === "textarea") {
    control = `<textarea id="${id}" data-key="${f.key}"${f.max ? ` maxlength="${f.max}"` : ""}>${esc(v)}</textarea>`;
  } else {
    const attrs = [
      f.max && f.type !== "number" ? `maxlength="${f.max}"` : "",
      f.min !== undefined ? `min="${f.min}"` : "",
      f.step !== undefined ? `step="${f.step}"` : ""
    ].join(" ");
    control = `<input id="${id}" data-key="${f.key}" type="${f.type}" value="${esc(v)}" ${attrs}${disabled}>`;
  }
  return `<div class="field${f.full ? " full" : ""}" data-field="${f.key}">
    <label for="${id}">${esc(f.label)}${f.required ? ' <span class="req">*</span>' : ""}</label>
    ${control}<div class="err"></div></div>`;
}

function readValues(m) {
  const values = {};
  m.fields.forEach((f) => {
    const el = $("f_" + f.key);
    values[f.key] = el ? el.value : "";
  });
  return values;
}

function validateValues(m, values, record) {
  const errs = {};
  m.fields.forEach((f) => {
    const v = String(values[f.key] ?? "").trim();
    if (f.required && v === "") { errs[f.key] = `${f.label} is required`; return; }
    if (v === "") return;
    if (f.max && ["text", "email", "textarea"].includes(f.type) && v.length > f.max) errs[f.key] = `${f.label} cannot exceed ${f.max} characters`;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errs[f.key] = "Enter a valid email address";
    if (f.type === "number") {
      const n = Number(v);
      if (Number.isNaN(n)) errs[f.key] = `${f.label} must be a number`;
      else if (f.min !== undefined && n < f.min) errs[f.key] = `${f.label} must be at least ${f.min}`;
      else if (f.step === 1 && !Number.isInteger(n)) errs[f.key] = `${f.label} must be a whole number`;
    }
  });
  if (m.validate) Object.assign(errs, m.validate(values, record));
  return errs;
}

function showFieldErrors(errs) {
  document.querySelectorAll("#modal .field").forEach((el) => {
    el.classList.remove("invalid");
    el.querySelector(".err").textContent = "";
  });
  Object.entries(errs).forEach(([key, msg]) => {
    const el = document.querySelector(`#modal .field[data-field="${key}"]`);
    if (el) { el.classList.add("invalid"); el.querySelector(".err").textContent = msg; }
  });
}

async function openForm(key, record) {
  const m = modules[key];
  const editing = !!record;
  const token = navToken;
  showModal(`<div class="modal-box"><div class="loading"><span class="spinner"></span>Loading…</div></div>`);

  // Dropdown data is fetched fresh each time so it matches the database
  const data = {};
  try {
    const refs = m.refs || [];
    const lists = await Promise.all(refs.map((p) => api(p)));
    refs.forEach((p, i) => { data[p] = lists[i]; });
  } catch (e) {
    if (token === navToken) { closeModal(); toast(e.message, "error"); }
    return;
  }
  if (token !== navToken) return; // user navigated away while the dropdown data was loading

  const initial = editing ? m.toForm(record) : (m.defaults ? m.defaults() : {});
  const ctx0 = { data, values: initial, editing };
  showModal(`
    <div class="modal-box wide">
      <h3>${editing ? "Edit" : "Add"} ${esc(m.singular)}</h3>
      <div id="formError"></div>
      <form id="crudForm" novalidate>
        <div class="form-grid">${m.fields.map((f) => fieldHTML(f, initial, ctx0)).join("")}</div>
        <div class="modal-actions">
          <button type="button" class="btn" id="cancel">Cancel</button>
          <button type="submit" class="btn gold" id="save" style="margin-left:0">${editing ? "Save changes" : "Add " + esc(m.singular)}</button>
        </div>
      </form>
    </div>`);

  const form = $("crudForm");
  $("cancel").onclick = closeModal;
  const first = form.querySelector("input:not([disabled]), select:not([disabled]), textarea");
  if (first) first.focus();

  // Dependent dropdowns (e.g. rooms of the selected booking's branch) and auto-filled values
  const setValue = (k, v) => { const el = $("f_" + k); if (el) el.value = v ?? ""; };
  form.addEventListener("change", (e) => {
    const changedKey = e.target.dataset.key;
    if (!changedKey) return;
    const values = readValues(m);
    m.fields.filter((f) => f.dependsOn && f.dependsOn.includes(changedKey)).forEach((f) => {
      const el = $("f_" + f.key);
      el.innerHTML = optionsHTML(f, { data, values, editing }, el.value);
    });
    const changed = m.fields.find((f) => f.key === changedKey);
    if (changed && changed.afterChange) changed.afterChange({ data, values: readValues(m), setValue });
  });

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const values = readValues(m);
    const errs = validateValues(m, values, record);
    $("formError").innerHTML = "";
    showFieldErrors(errs);
    if (Object.keys(errs).length) {
      const bad = document.querySelector("#modal .field.invalid input, #modal .field.invalid select, #modal .field.invalid textarea");
      if (bad) bad.focus();
      return;
    }
    const save = $("save");
    const label = save.textContent;
    save.disabled = true;
    save.textContent = "Saving…";
    try {
      const body = JSON.stringify(m.toPayload(values, record));
      if (editing) await api(`${m.endpoint}/${m.id(record)}`, { method: "PUT", body });
      else await api(m.endpoint, { method: "POST", body });
      closeModal();
      toast(`${m.singular} ${editing ? "updated" : "added"} successfully`);
      if (current.key === key) await loadTable(navToken);
    } catch (e) {
      save.disabled = false;
      save.textContent = label;
      // Map server-side field errors onto the form, show the message in a banner
      const mapped = {};
      Object.entries(e.errors || {}).forEach(([serverKey, msg]) => {
        const f = m.fields.find((x) => (x.serverKey || x.key) === serverKey);
        if (f) mapped[f.key] = msg;
      });
      showFieldErrors(mapped);
      $("formError").innerHTML = `<div class="modal-error">${esc(e.message)}</div>`;
    }
  });
}

/* ---------- 8. Delete with confirmation ---------- */
function confirmDelete(key, record) {
  const m = modules[key];
  showModal(`
    <div class="modal-box">
      <h3>Delete ${esc(m.singular)}</h3>
      <p class="confirm-text">Are you sure you want to delete <b>${esc(recordLabel(m, record))}</b>? This cannot be undone.</p>
      <div class="modal-actions">
        <button class="btn" id="cancel">Cancel</button>
        <button class="btn danger" id="confirm">Delete</button>
      </div>
    </div>`);
  $("cancel").onclick = closeModal;
  $("confirm").focus();
  $("confirm").onclick = async () => {
    const btn = $("confirm");
    btn.disabled = true;
    btn.textContent = "Deleting…";
    try {
      await api(`${m.endpoint}/${m.id(record)}`, { method: "DELETE" });
      closeModal();
      toast(`${m.singular} deleted`);
      if (current.key === key) await loadTable(navToken);
    } catch (e) {
      closeModal();
      toast(e.message, "error");
    }
  };
}

$("modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ---------- 9. Dashboard (live numbers from the API) ---------- */
async function renderDashboard(token) {
  current.key = "dashboard";
  $("view").innerHTML = `<div class="card"><div class="loading"><span class="spinner"></span>Loading dashboard…</div></div>`;

  const sources = {
    customers: "/customers", hotels: "/hotels", branches: "/branches", rooms: "/rooms",
    bookings: "/bookings", allocations: "/booking-rooms", payments: "/payments"
  };
  const keys = Object.keys(sources);
  const results = await Promise.allSettled(keys.map((k) => api(sources[k])));
  if (token !== navToken) return;

  const d = {};
  const failed = [];
  results.forEach((r, i) => { if (r.status === "fulfilled") d[keys[i]] = r.value || []; else failed.push(sources[keys[i]]); });
  const count = (k) => (d[k] ? d[k].length : null);
  const t = today();
  const ACTIVE = ["PENDING", "CONFIRMED"];

  // "Allocated today" = rooms attached to a pending/confirmed booking whose stay includes today.
  // The schema has no check-in/check-out events, so true "occupied" cannot be known.
  let allocated = null, available = null, maintenance = null, inactive = null, activeRooms = null;
  if (d.rooms && d.allocations) {
    const ids = new Set(d.allocations
      .filter((a) => ACTIVE.includes(a.booking.bookingStatus) && isoDate(a.booking.checkInDate) <= t && t < isoDate(a.booking.checkOutDate))
      .map((a) => a.room.roomId));
    allocated = d.rooms.filter((r) => ids.has(r.roomId)).length;
    available = d.rooms.filter((r) => r.roomStatus === "ACTIVE" && !ids.has(r.roomId)).length;
    maintenance = d.rooms.filter((r) => r.roomStatus === "MAINTENANCE" && !ids.has(r.roomId)).length;
    inactive = d.rooms.filter((r) => r.roomStatus === "INACTIVE" && !ids.has(r.roomId)).length;
  }
  if (d.rooms) activeRooms = d.rooms.filter((r) => r.roomStatus === "ACTIVE").length;

  const byStatus = (s) => (d.bookings ? d.bookings.filter((b) => b.bookingStatus === s).length : null);
  const collected = d.payments
    ? d.payments.filter((p) => p.paymentStatus === "SUCCESS").reduce((sum, p) => sum + Number(p.amount || 0), 0)
    : null;

  const stats = [
    ["Customers", count("customers"), "users", "Registered customers"],
    ["Hotels", count("hotels"), "hotel", "Hotel brands"],
    ["Branches", count("branches"), "pin", "Across all hotels"],
    ["Rooms", count("rooms"), "bed", activeRooms === null ? "" : `${activeRooms} active`],
    ["Available rooms", available, "bed", "Active and not allocated today"],
    ["Allocated rooms", allocated, "key", "On a pending/confirmed stay today"],
    ["Bookings", count("bookings"), "calendar", "All statuses"],
    ["Pending", byStatus("PENDING"), "calendar", "Awaiting confirmation"],
    ["Confirmed", byStatus("CONFIRMED"), "calendar", "Confirmed bookings"],
    ["Completed", byStatus("COMPLETED"), "calendar", "Finished stays"],
    ["Payments collected", collected, "card", "Sum of SUCCESS payments", "₹", 2]
  ];

  // Bookings per check-in month (last 6 months, real data)
  const now = new Date();
  const monthsList = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthsList.push({ label: MONTHS[dt.getMonth()], y: dt.getFullYear(), m: dt.getMonth(), n: 0 });
  }
  if (d.bookings) {
    d.bookings.forEach((b) => {
      const dt = parseDate(b.checkInDate);
      const slot = dt && monthsList.find((x) => x.y === dt.getFullYear() && x.m === dt.getMonth());
      if (slot) slot.n++;
    });
  }
  const maxMonth = Math.max(1, ...monthsList.map((x) => x.n));

  // Booking status donut
  const statusDefs = [["Confirmed", "CONFIRMED", "var(--green)"], ["Pending", "PENDING", "var(--amber)"],
    ["Completed", "COMPLETED", "var(--blue)"], ["Cancelled", "CANCELLED", "var(--red)"]];
  const totalBookings = count("bookings");
  let donutBg = "var(--panel-2)";
  if (totalBookings) {
    let start = 0;
    donutBg = `conic-gradient(${statusDefs.map(([, s, c]) => {
      const pct = (byStatus(s) / totalBookings) * 100;
      const part = `${c} ${start}% ${start + pct}%`;
      start += pct;
      return part;
    }).join(",")})`;
  }

  const totalRooms = count("rooms");
  const roomMeters = totalRooms === null || allocated === null ? [] : [
    ["Allocated today", allocated, "var(--gold)"], ["Available today", available, "var(--green)"],
    ["Maintenance", maintenance, "var(--amber)"], ["Inactive", inactive, "var(--red)"]
  ];
  const pctOf = (n, total) => (total ? Math.round((n / total) * 100) : 0);

  const recent = d.bookings ? [...d.bookings].sort((a, b) => b.bookingId - a.bookingId).slice(0, 5) : null;
  const recentHTML = recent === null
    ? `<div class="empty">Recent bookings are unavailable (API error).</div>`
    : !recent.length
      ? `<div class="empty">No bookings yet.</div>`
      : `<table><thead><tr><th>ID</th><th>Customer</th><th>Branch</th><th>Check-in</th><th>Status</th></tr></thead><tbody>${
        recent.map((b) => `<tr><td class="id">${b.bookingId}</td><td>${esc(b.customer ? b.customer.fullName : "-")}</td>` +
          `<td>${esc(b.branch ? b.branch.branchName : "-")}</td><td>${esc(fmtDate(b.checkInDate))}</td><td>${badge(b.bookingStatus)}</td></tr>`).join("")
      }</tbody></table>`;

  $("view").innerHTML = `
    ${failed.length ? `<div class="notice">Some figures could not be loaded and are shown as “—”: ${esc(failed.join(", "))}</div>` : ""}
    <section class="stats">
      ${stats.map(([name, value, ic, note, prefix = "", decimals = 0]) => `
        <div class="card stat">
          <div class="ico">${icon(ic)}</div>
          ${value === null
            ? `<div class="num">—</div>`
            : `<div class="num" data-count="${value}" data-prefix="${prefix}" data-decimals="${decimals}">0</div>`}
          <div class="name">${esc(name)}</div>
          <div class="trend">${esc(value === null ? "Unavailable" : note)}</div>
        </div>`).join("")}
    </section>
    <section class="grid-2">
      <div class="card">
        <h3>Bookings by check-in month</h3>
        <p class="sub">Last 6 months, from your bookings</p>
        ${d.bookings ? `<div class="bars">${monthsList.map((x, i) => `
          <div class="bar-col">
            <div class="bar" style="height:${x.n ? Math.max(4, (x.n / maxMonth) * 100) : 1}%; animation-delay:${i * 60}ms" title="${x.n} bookings"></div>
            <span>${x.label}</span>
          </div>`).join("")}</div>` : `<div class="empty">Unavailable (API error)</div>`}
      </div>
      <div class="card">
        <h3>Booking status</h3>
        <p class="sub">Share of all bookings</p>
        ${totalBookings === null ? `<div class="empty">Unavailable (API error)</div>` : `
        <div class="donut-wrap">
          <div class="donut" data-total="${totalBookings}" style="background:${donutBg}"></div>
          <div class="legend">
            ${statusDefs.map(([n, s, c]) => `<div><i style="background:${c}"></i>${n}<b>${byStatus(s)}</b></div>`).join("")}
          </div>
        </div>`}
      </div>
    </section>
    <section class="grid-3">
      <div class="card">
        <h3>Room status</h3>
        <p class="sub">Across all branches, as of today</p>
        ${roomMeters.length ? roomMeters.map(([n, v, c]) => `
          <div class="meter">
            <div class="meter-top"><span>${n}</span><b>${v} (${pctOf(v, totalRooms)}%)</b></div>
            <div class="track"><div class="fill" style="width:${pctOf(v, totalRooms)}%; background:${c}"></div></div>
          </div>`).join("") : `<div class="empty">Unavailable (API error)</div>`}
        <p class="footnote">“Allocated” means assigned to a pending or confirmed stay that includes today. The database does not record actual check-in/check-out, so “occupied” cannot be calculated.</p>
      </div>
      <div class="card">
        <h3>Recent bookings</h3>
        <p class="sub">Latest five by booking ID</p>
        <div class="table-wrap">${recentHTML}</div>
      </div>
    </section>`;
  countUp();
}

// Numbers count up from 0 when the dashboard opens
function countUp() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const decimals = Number(el.dataset.decimals || 0);
    const fmt = (v) => prefix + v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const steps = 30;
    let n = 0;
    const timer = setInterval(() => {
      n++;
      el.textContent = fmt(n >= steps ? target : (target * n) / steps);
      if (n >= steps) clearInterval(timer);
    }, 20);
  });
}

/* ---------- 10. Sidebar and navigation ---------- */
$("nav").innerHTML = Object.entries(modules)
  .map(([key, p]) => `<a href="#${key}" data-key="${key}">${icon(p.icon)}<span class="label">${esc(p.title)}</span></a>`)
  .join("");

function showPage() {
  const key = location.hash.slice(1) in modules ? location.hash.slice(1) : "dashboard";
  const token = ++navToken;
  closeModal();
  document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("active", a.dataset.key === key));
  $("pageTitle").textContent = modules[key].title;
  const top = document.querySelector(".top-search input");
  if (top) top.value = "";
  if (key === "dashboard") renderDashboard(token);
  else renderTablePage(key);
  $("app").classList.remove("open"); // close the menu on mobile
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", showPage);

// The top search box filters the table on the current page
const topSearchInput = document.querySelector(".top-search input");
if (topSearchInput) {
  topSearchInput.placeholder = "Search this page";
  topSearchInput.addEventListener("input", (e) => setQuery(e.target.value));
}

// Collapse the sidebar on desktop, slide it in on mobile
$("toggle").addEventListener("click", () => {
  const app = $("app");
  window.innerWidth > 900 ? app.classList.toggle("collapsed") : app.classList.toggle("open");
});
$("overlay").addEventListener("click", () => $("app").classList.remove("open"));

showPage();
