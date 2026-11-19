/* StayEase frontend - plain JavaScript, no libraries.
   All data below is SAMPLE data. Later, replace it with fetch() calls to the backend. */

const API_BASE = "http://localhost:8080/api"; // used later when we connect the backend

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

/* ---------- 2. Pages and sample data ---------- */
// Each page: title, icon, column names, and rows (first column is the ID).
const pages = {
  dashboard: { title: "Dashboard", icon: "dashboard" },

  customers: {
    title: "Customers", icon: "users",
    cols: ["ID", "Name", "Email", "Phone", "City", "Joined"],
    rows: [
      [1, "Aarav Mehta", "aarav@mail.com", "+91 98450 11223", "Bengaluru", "12 Jan 2026"],
      [2, "Isha Kapoor", "isha.k@mail.com", "+91 99001 45678", "Mumbai", "03 Feb 2026"],
      [3, "Daniel Brooks", "dbrooks@mail.com", "+44 7700 900123", "London", "21 Mar 2026"],
      [4, "Sofia Rossi", "sofia.r@mail.com", "+39 333 456 7890", "Milan", "09 Apr 2026"],
      [5, "Rohan Iyer", "rohan.i@mail.com", "+91 98860 77001", "Chennai", "30 May 2026"]
    ]
  },
  hotels: {
    title: "Hotels", icon: "hotel",
    cols: ["ID", "Hotel", "City", "Stars", "Branches", "Status"],
    rows: [
      [1, "Aurum Grand", "Bengaluru", "5 Star", 4, "Active"],
      [2, "The Velvet Crown", "Mumbai", "5 Star", 3, "Active"],
      [3, "Lakeside Retreat", "Udaipur", "4 Star", 2, "Active"],
      [4, "Harbor Light Inn", "Kochi", "3 Star", 2, "Renovation"],
      [5, "Summit Palace", "Shimla", "4 Star", 1, "Inactive"]
    ]
  },
  branches: {
    title: "Branches", icon: "pin",
    cols: ["ID", "Branch", "Hotel", "City", "Manager", "Rooms", "Status"],
    rows: [
      [1, "MG Road", "Aurum Grand", "Bengaluru", "Kavya Rao", 120, "Active"],
      [2, "Whitefield", "Aurum Grand", "Bengaluru", "Nikhil Shah", 85, "Active"],
      [3, "Marine Drive", "The Velvet Crown", "Mumbai", "Anita Desai", 140, "Active"],
      [4, "Fateh Sagar", "Lakeside Retreat", "Udaipur", "Vikram Singh", 60, "Active"],
      [5, "Fort Kochi", "Harbor Light Inn", "Kochi", "Joseph Mathew", 45, "Renovation"]
    ]
  },
  rooms: {
    title: "Rooms", icon: "bed",
    cols: ["ID", "Room No.", "Branch", "Type", "Price / Night", "Status"],
    rows: [
      [1, "101", "MG Road", "Deluxe", "₹6,500", "Available"],
      [2, "204", "MG Road", "Suite", "₹12,000", "Occupied"],
      [3, "310", "Marine Drive", "Presidential", "₹30,000", "Reserved"],
      [4, "112", "Fateh Sagar", "Standard", "₹4,200", "Maintenance"],
      [5, "208", "Whitefield", "Deluxe", "₹6,800", "Available"]
    ]
  },
  roomTypes: {
    title: "Room Types", icon: "tag",
    cols: ["ID", "Type", "Capacity", "Base Price", "Amenities"],
    rows: [
      [1, "Standard", "2 guests", "₹4,200", "Wi-Fi, TV, AC"],
      [2, "Deluxe", "3 guests", "₹6,500", "Wi-Fi, Minibar, City view"],
      [3, "Suite", "4 guests", "₹12,000", "Lounge, Bathtub, Butler"],
      [4, "Presidential", "6 guests", "₹30,000", "Private pool, Dining room"]
    ]
  },
  bookings: {
    title: "Bookings", icon: "calendar",
    cols: ["ID", "Customer", "Hotel", "Check-in", "Check-out", "Amount", "Status"],
    rows: [
      [1042, "Aarav Mehta", "Aurum Grand", "20 Nov 2026", "23 Nov 2026", "₹19,500", "Confirmed"],
      [1043, "Isha Kapoor", "The Velvet Crown", "21 Nov 2026", "22 Nov 2026", "₹30,000", "Pending"],
      [1044, "Daniel Brooks", "Lakeside Retreat", "18 Nov 2026", "21 Nov 2026", "₹36,000", "Checked-in"],
      [1045, "Sofia Rossi", "Aurum Grand", "10 Nov 2026", "12 Nov 2026", "₹13,000", "Completed"],
      [1046, "Rohan Iyer", "Harbor Light Inn", "25 Nov 2026", "27 Nov 2026", "₹8,400", "Cancelled"]
    ]
  },
  allocations: {
    title: "Room Allocations", icon: "key",
    cols: ["ID", "Booking", "Room", "Guest", "Allocated On", "Status"],
    rows: [
      [1, "#1042", "101", "Aarav Mehta", "19 Nov 2026", "Allocated"],
      [2, "#1044", "310", "Daniel Brooks", "18 Nov 2026", "Checked-in"],
      [3, "#1045", "204", "Sofia Rossi", "10 Nov 2026", "Checked-out"],
      [4, "#1043", "208", "Isha Kapoor", "19 Nov 2026", "Allocated"]
    ]
  },
  payments: {
    title: "Payments", icon: "card",
    cols: ["ID", "Booking", "Method", "Amount", "Date", "Status"],
    rows: [
      [1, "#1042", "UPI", "₹19,500", "19 Nov 2026", "Paid"],
      [2, "#1043", "Credit Card", "₹15,000", "19 Nov 2026", "Pending"],
      [3, "#1044", "Credit Card", "₹36,000", "18 Nov 2026", "Paid"],
      [4, "#1045", "Cash", "₹13,000", "12 Nov 2026", "Paid"],
      [5, "#1046", "UPI", "₹8,400", "15 Nov 2026", "Refunded"]
    ]
  },
  employees: {
    title: "Employees", icon: "briefcase",
    cols: ["ID", "Name", "Role", "Branch", "Phone", "Status"],
    rows: [
      [1, "Kavya Rao", "General Manager", "MG Road", "+91 98450 20001", "Active"],
      [2, "Anita Desai", "General Manager", "Marine Drive", "+91 98450 20002", "Active"],
      [3, "Sameer Khan", "Receptionist", "Whitefield", "+91 98450 20003", "On Leave"],
      [4, "Priya Nair", "Housekeeping Lead", "Fort Kochi", "+91 98450 20004", "Active"],
      [5, "Leo Fernandes", "Chef", "MG Road", "+91 98450 20005", "Active"]
    ]
  },
  services: {
    title: "Services", icon: "coffee",
    cols: ["ID", "Service", "Category", "Price", "Availability"],
    rows: [
      [1, "Airport Pickup", "Transport", "₹1,800", "Available"],
      [2, "Spa Session", "Wellness", "₹3,500", "Available"],
      [3, "Breakfast Buffet", "Dining", "₹750", "Available"],
      [4, "Laundry", "Housekeeping", "₹400", "Available"],
      [5, "Rooftop Dinner", "Dining", "₹5,200", "Unavailable"]
    ]
  },
  bookingServices: {
    title: "Booking Services", icon: "list",
    cols: ["ID", "Booking", "Service", "Qty", "Total", "Status"],
    rows: [
      [1, "#1042", "Airport Pickup", 1, "₹1,800", "Delivered"],
      [2, "#1044", "Spa Session", 2, "₹7,000", "Delivered"],
      [3, "#1043", "Rooftop Dinner", 1, "₹5,200", "Pending"],
      [4, "#1045", "Breakfast Buffet", 4, "₹3,000", "Delivered"]
    ]
  },
  reviews: {
    title: "Reviews", icon: "star",
    cols: ["ID", "Guest", "Hotel", "Rating", "Comment", "Date"],
    rows: [
      [1, "Sofia Rossi", "Aurum Grand", "★★★★★", "Spotless rooms and warm staff.", "13 Nov 2026"],
      [2, "Daniel Brooks", "Lakeside Retreat", "★★★★☆", "Beautiful view, slow check-in.", "17 Nov 2026"],
      [3, "Aarav Mehta", "The Velvet Crown", "★★★★★", "Best suite I have stayed in.", "02 Nov 2026"],
      [4, "Rohan Iyer", "Harbor Light Inn", "★★★☆☆", "Good location, noisy at night.", "28 Oct 2026"]
    ]
  }
};

// Status text -> badge color
const badgeColors = {
  Confirmed: "green", Completed: "green", Paid: "green", Active: "green", Available: "green",
  Delivered: "green", "Checked-out": "gray",
  Pending: "amber", Reserved: "amber", Maintenance: "amber", Renovation: "amber",
  "On Leave": "amber", Allocated: "amber",
  Cancelled: "red", Refunded: "red", Inactive: "red", Unavailable: "red",
  "Checked-in": "blue", Occupied: "blue"
};

/* ---------- 3. Small helpers ---------- */
const $ = (id) => document.getElementById(id);

function cell(value, colIndex) {
  if (colIndex === 0) return `<td class="id">${value}</td>`;
  if (badgeColors[value]) return `<td><span class="badge ${badgeColors[value]}">${value}</span></td>`;
  if (String(value).startsWith("★")) return `<td class="stars">${value}</td>`;
  return `<td>${value}</td>`;
}

function tableHTML(cols, rows) {
  if (!rows.length) return `<div class="empty">No records match your search.</div>`;
  const head = cols.map((c) => `<th>${c}</th>`).join("");
  const body = rows.map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("");
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function toast(message) {
  const t = $("toast");
  t.textContent = message;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- 4. Dashboard page ---------- */
function renderDashboard() {
  const stats = [
    ["Customers", 1284, "users", "+8.2% this month", ""],
    ["Hotels", 12, "hotel", "2 new this year", ""],
    ["Branches", 38, "pin", "Across 9 cities", ""],
    ["Rooms", 642, "bed", "71% occupied", ""],
    ["Bookings", 3917, "calendar", "+12.5% this month", ""],
    ["Payments", 482000, "card", "Collected this month", "₹"]
  ];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthly = [42, 55, 48, 62, 70, 66, 78, 85, 74, 90, 96, 82];
  const bookingStatus = [
    ["Confirmed", 46, "var(--green)"],
    ["Pending", 18, "var(--amber)"],
    ["Completed", 28, "var(--blue)"],
    ["Cancelled", 8, "var(--red)"]
  ];
  const roomStatus = [
    ["Occupied", 71, "var(--gold)"],
    ["Available", 19, "var(--green)"],
    ["Reserved", 7, "var(--blue)"],
    ["Maintenance", 3, "var(--amber)"]
  ];

  // Donut chart is a CSS conic-gradient built from the numbers above
  let start = 0;
  const slices = bookingStatus.map(([, v, color]) => {
    const part = `${color} ${start}% ${start + v}%`;
    start += v;
    return part;
  });

  $("view").innerHTML = `
    <section class="stats">
      ${stats.map(([name, num, ic, note, prefix]) => `
        <div class="card stat">
          <div class="ico">${icon(ic)}</div>
          <div class="num" data-count="${num}" data-prefix="${prefix}">0</div>
          <div class="name">${name}</div>
          <div class="trend">${note}</div>
        </div>`).join("")}
    </section>

    <section class="grid-2">
      <div class="card">
        <h3>Bookings per month</h3>
        <p class="sub">Sample data for 2026</p>
        <div class="bars">
          ${monthly.map((v, i) => `
            <div class="bar-col">
              <div class="bar" style="height:${v}%; animation-delay:${i * 60}ms" title="${v} bookings"></div>
              <span>${months[i]}</span>
            </div>`).join("")}
        </div>
      </div>

      <div class="card">
        <h3>Booking status</h3>
        <p class="sub">Share of all bookings</p>
        <div class="donut-wrap">
          <div class="donut" data-total="3,917" style="background:conic-gradient(${slices.join(",")})"></div>
          <div class="legend">
            ${bookingStatus.map(([n, v, c]) => `<div><i style="background:${c}"></i>${n}<b>${v}%</b></div>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="grid-3">
      <div class="card">
        <h3>Room status</h3>
        <p class="sub">Across all branches</p>
        ${roomStatus.map(([n, v, c]) => `
          <div class="meter">
            <div class="meter-top"><span>${n}</span><b>${v}%</b></div>
            <div class="track"><div class="fill" style="width:${v}%; background:${c}"></div></div>
          </div>`).join("")}
      </div>

      <div class="card">
        <h3>Recent bookings</h3>
        <p class="sub">Latest reservations</p>
        <div class="table-wrap" id="recent"></div>
      </div>
    </section>`;

  // Recent bookings: reuse a few columns from the Bookings sample data
  const b = pages.bookings;
  const pick = [0, 1, 5, 6];
  $("recent").innerHTML = tableHTML(
    pick.map((i) => b.cols[i]),
    b.rows.slice(0, 5).map((r) => pick.map((i) => r[i]))
  );

  countUp();
}

// Numbers count up from 0 when the dashboard opens
function countUp() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix;
    const steps = 40;
    let n = 0;
    const timer = setInterval(() => {
      n++;
      const value = Math.round((target * n) / steps);
      el.textContent = prefix + value.toLocaleString("en-IN");
      if (n >= steps) clearInterval(timer);
    }, 20);
  });
}

/* ---------- 5. Table pages (all other pages) ---------- */
function renderTablePage(key) {
  const page = pages[key];

  $("view").innerHTML = `
    <div class="page-head">
      <label class="search">${icon("search")}<input id="search" type="text" placeholder="Search ${page.title.toLowerCase()}"></label>
      <button class="btn gold" id="addBtn">${icon("plus")}Add ${page.title}</button>
    </div>
    <div class="card table-card" id="tableBox"></div>`;

  const draw = (filter = "") => {
    const text = filter.toLowerCase();
    const rows = page.rows.filter((r) => r.join(" ").toLowerCase().includes(text));
    $("tableBox").innerHTML = tableHTML(page.cols, rows);
  };
  draw();

if (key === "customers") {
    fetch(`${API_BASE}/customers`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load customers");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(customer => [
                customer.customerId,
                customer.fullName,
                customer.email,
                customer.phone,
                "-",
                new Date(customer.createdAt).toLocaleDateString("en-IN")
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Customer API error:", error);
            toast("Could not load customers from database");
        });
}
if (key === "hotels") {
    fetch(`${API_BASE}/hotels`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load hotels");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(hotel => [
                hotel.hotelId,
                hotel.hotelName,
                hotel.description,
                "-",
                "-",
                "-"
            ]);
            draw($("search").value);
        })
        .catch(error => {
            console.error("Hotels API error:", error);
            toast("Could not load hotels from database");
        });
}
if (key === "branches") {
    fetch(`${API_BASE}/branches`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load branches");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(branch => [
                branch.branchId,
                branch.branchName,
                branch.hotel?.hotelName || "-",
                branch.city,
                branch.address,
                branch.phone
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Branches API error:", error);
            toast("Could not load branches from database");
        });
}
if (key === "rooms") {
    fetch(`${API_BASE}/rooms`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load rooms");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(room => [
                room.roomId,
                room.roomNumber,
                room.branch?.branchName || "-",
                room.roomType?.typeName || "-",
                room.roomType?.capacity || "-",
                room.floor,
                room.roomStatus
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Rooms API error:", error);
            toast("Could not load rooms from database");
        });
}
if (key === "roomTypes") {
    fetch(`${API_BASE}/room-types`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load room types");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(type => [
                type.roomTypeId,
                type.typeName,
                type.capacity,
                type.description,
                "-"
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Room Types API error:", error);
            toast("Could not load room types from database");
        });
}
if (key === "bookings") {
    fetch(`${API_BASE}/bookings`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load bookings");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(booking => [
                booking.bookingId,
                booking.customer?.fullName || "-",
                booking.branch?.branchName || "-",
                booking.checkInDate,
                booking.checkOutDate,
                booking.bookingStatus
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Bookings API error:", error);
            toast("Could not load bookings from database");
        });
}
if (key === "allocations") {
    fetch(`${API_BASE}/booking-rooms`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load room allocations");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(allocation => [
                allocation.id?.bookingId,
                allocation.booking?.customer?.fullName || "-",
                allocation.booking?.branch?.branchName || "-",
                allocation.room?.roomNumber || "-",
                allocation.room?.roomType?.typeName || "-",
                allocation.room?.floor ?? "-",
                `₹${allocation.agreedRatePerNight}`
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Room Allocations API error:", error);
            toast("Could not load room allocations from database");
        });
}
if (key === "payments") {
    fetch(`${API_BASE}/payments`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load payments");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(payment => [
                payment.paymentId,
                `#${payment.booking?.bookingId || "-"}`,
                payment.paymentMethod || "-",
                `₹${payment.amount}`,
                payment.paymentDate
                    ? new Date(payment.paymentDate).toLocaleDateString("en-IN")
                    : "-",
                payment.paymentStatus || "-"
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Payments API error:", error);
            toast("Could not load payments from database");
        });
}
if (key === "employees") {
    fetch(`${API_BASE}/employees`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load employees");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(employee => [
                employee.employeeId,
                employee.fullName,
                employee.role,
                employee.branch?.branchName || "-",
                employee.phone || "-",
                employee.employeeStatus || "-"
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Employees API error:", error);
            toast("Could not load employees from database");
        });
}
if (key === "services") {
    fetch(`${API_BASE}/services`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load services");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(service => [
                service.serviceId,
                service.serviceName,
                service.category || "-",
                `₹${service.price}`,
                service.isAvailable ? "Available" : "Unavailable"
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Services API error:", error);
            toast("Could not load services from database");
        });
}
if (key === "bookingServices") {
    fetch(`${API_BASE}/booking-services`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load booking services");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(item => [
                item.id?.bookingId || item.booking?.bookingId || "-",
                item.booking?.customer?.fullName || "-",
                item.service?.serviceName || "-",
                item.quantity || 1,
                `₹${item.totalPrice || item.service?.price || 0}`,
                item.status || "-"
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Booking Services API error:", error);
            toast("Could not load booking services from database");
        });
}
if (key === "reviews") {
    fetch(`${API_BASE}/reviews`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load reviews");
            }
            return response.json();
        })
        .then(data => {
            page.rows = data.map(review => [
                review.reviewId,
                review.customer?.fullName || "-",
                review.hotel?.hotelName || "-",
                review.rating ? "★".repeat(review.rating) : "-",
                review.comment || "-",
                review.reviewDate
                    ? new Date(review.reviewDate).toLocaleDateString("en-IN")
                    : "-"
            ]);

            draw($("search").value);
        })
        .catch(error => {
            console.error("Reviews API error:", error);
            toast("Could not load reviews from database");
        });
}
}

if ($("addBtn")) {
    $("addBtn").addEventListener("click", () => openForm(key, draw));
}

// "Add" pop-up: builds one input for each column (except ID)
function openForm(key, redraw) {
  const page = pages[key];
  const fields = page.cols.slice(1);
  $("modal").innerHTML = `
    <div class="modal-box">
      <h3>Add ${page.title}</h3>
      ${fields.map((c, i) => `<div class="field"><label>${c}</label><input data-i="${i}" required></div>`).join("")}
      <div class="modal-actions">
        <button class="btn" id="cancel">Cancel</button>
        <button class="btn gold" id="save" style="margin-left:0">Save</button>
      </div>
    </div>`;
  $("modal").classList.add("show");

  $("cancel").onclick = closeModal;
  $("save").onclick = () => {
    const values = [...document.querySelectorAll(".field input")].map((i) => i.value.trim() || "-");
    page.rows.push([page.rows.length + 1, ...values]); // only saved in the browser for now
    closeModal();
    redraw();
    toast(`${page.title} added (sample data only)`);
  };
}
function closeModal() { $("modal").classList.remove("show"); }
$("modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ---------- 6. Sidebar and navigation ---------- */
$("nav").innerHTML = Object.entries(pages)
  .map(([key, p]) => `<a href="#${key}" data-key="${key}">${icon(p.icon)}<span class="label">${p.title}</span></a>`)
  .join("");

function showPage() {
  const key = location.hash.slice(1) in pages ? location.hash.slice(1) : "dashboard";
  document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("active", a.dataset.key === key));
  $("pageTitle").textContent = pages[key].title;
  key === "dashboard" ? renderDashboard() : renderTablePage(key);
  $("app").classList.remove("open"); // close the menu on mobile
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", showPage);

// Collapse the sidebar on desktop, slide it in on mobile
$("toggle").addEventListener("click", () => {
  const app = $("app");
  window.innerWidth > 900 ? app.classList.toggle("collapsed") : app.classList.toggle("open");
});
$("overlay").addEventListener("click", () => $("app").classList.remove("open"));

showPage();
