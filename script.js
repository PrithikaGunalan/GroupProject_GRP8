
/* =========================================
   MARITIME LOGISTICS MANAGEMENT SYSTEM
   Main JavaScript
   ========================================= */

const STORAGE = {
    session: "mlmsSession",
    cargo: "mlmsCargo",
    users: "mlmsUsers",
    shipments: "mlmsShipments",
    inquiries: "mlmsInquiries"
};

function loadData(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data === null ? fallback : data;
    } catch {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getSession() {
    return loadData(STORAGE.session, null);
}

/* LOGIN */

function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    const message = document.getElementById("loginMessage");

    if (!username || !password) {
        message.textContent = "Please enter your username and password.";
        message.classList.remove("hidden");
        return;
    }

    const session = {
        username: username,
        role: role,
        loginTime: new Date().toISOString()
    };

    saveData(STORAGE.session, session);

    message.textContent = "Login successful. Redirecting...";
    message.classList.remove("hidden");

    setTimeout(() => {
        if (role === "Admin") {
            location.href = "admin.html";
        } else if (role === "Staff") {
            location.href = "cargo.html";
        } else {
            location.href = "tracking.html";
        }
    }, 700);
}

/* LOGOUT */

function handleLogout(event) {
    if (event) event.preventDefault();

    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem(STORAGE.session);
        location.href = "login.html";
    }
}

/* OPTIONAL SESSION DISPLAY */

function updateLoginDisplay() {
    const session = getSession();
    const display = document.getElementById("userDisplay");

    if (display && session) {
        display.textContent =
            "Logged in as " + session.username + " (" + session.role + ")";
    }
}

/* CARGO MANAGEMENT */

let editingRow = null;

function getCargoRecords() {
    return loadData(STORAGE.cargo, [
        {
            id: "CG-201",
            name: "Palm Oil Containers",
            weight: "18500",
            origin: "Port Klang",
            destination: "Port of Rotterdam"
        },
        {
            id: "CG-202",
            name: "Automotive Spare Parts",
            weight: "9200",
            origin: "Penang Port",
            destination: "Port of Tokyo"
        },
        {
            id: "CG-203",
            name: "Textiles & Garments",
            weight: "6400",
            origin: "Johor Port",
            destination: "Port of Singapore"
        }
    ]);
}

function saveCargo(event) {
    event.preventDefault();

    const id = document.getElementById("cargoId").value.trim();
    const name = document.getElementById("cargoName").value.trim();
    const weight = Number(document.getElementById("cargoWeight").value);
    const origin = document.getElementById("originPort").value.trim();
    const destination = document.getElementById("destPort").value.trim();

    if (!id || !name || !origin || !destination ||
        !Number.isFinite(weight) || weight <= 0) {
        alert("Please enter valid cargo information.");
        return;
    }

    const records = getCargoRecords();

    const duplicate = records.some(record =>
        record.id.toLowerCase() === id.toLowerCase() &&
        (!editingRow || record.id !== editingRow.cells[0].textContent)
    );

    if (duplicate) {
        alert("This Cargo ID already exists.");
        return;
    }

    const record = { id, name, weight: String(weight), origin,
        destination };

    if (editingRow) {
        editingRow.cells[0].textContent = id;
        editingRow.cells[1].textContent = name;
        editingRow.cells[2].textContent = weight;
        editingRow.cells[3].textContent = origin;
        editingRow.cells[4].textContent = destination;
        editingRow = null;
    } else {
        records.push(record);
    }

    saveData(STORAGE.cargo, editingRow ? getCargoRecords() : records);

    // Rebuild saved records from the visible table.
    const tbody = document.getElementById("cargoTableBody");
    const updatedRecords = Array.from(tbody.rows).map(row => ({
        id: row.cells[0].textContent,
        name: row.cells[1].textContent,
        weight: row.cells[2].textContent,
        origin: row.cells[3].textContent,
        destination: row.cells[4].textContent
    }));

    saveData(STORAGE.cargo, updatedRecords);

    document.getElementById("cargoForm").reset();
    document.getElementById("cargoSubmitBtn").textContent = "Add Cargo";
}

function viewCargo(button) {
    const row = button.closest("tr");

    document.getElementById("modalCargoId").textContent = row.cells[0].textContent;
    document.getElementById("modalCargoName").textContent = row.cells[1].textContent;
    document.getElementById("modalCargoWeight").textContent = row.cells[2].textContent;
    document.getElementById("modalOriginPort").textContent = row.cells[3].textContent;
    document.getElementById("modalDestPort").textContent = row.cells[4].textContent;

    document.getElementById("cargoModal").classList.remove("hidden");
}

function closeCargoModal() {
    document.getElementById("cargoModal").classList.add("hidden");
}

function editCargo(button) {
    editingRow = button.closest("tr");

    document.getElementById("cargoId").value = editingRow.cells[0].textContent;
    document.getElementById("cargoName").value = editingRow.cells[1].textContent;
    document.getElementById("cargoWeight").value = editingRow.cells[2].textContent;
    document.getElementById("originPort").value = editingRow.cells[3].textContent;
    document.getElementById("destPort").value = editingRow.cells[4].textContent;

    document.getElementById("cargoSubmitBtn").textContent = "Update Cargo";

    document.getElementById("cargoForm").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteRow(button) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    const row = button.closest("tr");
    const tbody = row.parentElement;
    const tableId = tbody.id;

    if (tableId === "cargoTableBody") {
        if (editingRow === row) {
            editingRow = null;
            document.getElementById("cargoForm").reset();
            document.getElementById("cargoSubmitBtn").textContent = "Add Cargo";
        }

        row.remove();

        saveData(STORAGE.cargo, Array.from(tbody.rows).map(r => ({
            id: r.cells[0].textContent,
            name: r.cells[1].textContent,
            weight: r.cells[2].textContent,
            origin: r.cells[3].textContent,
            destination: r.cells[4].textContent
        })));

    } else if (tableId === "adminShipmentTableBody") {
        const id = row.cells[0].textContent;
        const records = getShipments().filter(s => s.id !== id);
        saveData(STORAGE.shipments, records);
        row.remove();
        updateMetrics();

    } else if (tableId === "adminUserTableBody") {
        row.remove();

        saveData(STORAGE.users, Array.from(tbody.rows).map(r => ({
            id: r.cells[0].textContent,
            name: r.cells[1].textContent,
            role: r.cells[2].textContent,
            department: r.cells[3].textContent
        })));
        updateMetrics();
    }
}

/* TABLE SEARCH */

function filterTable(inputId, tableBodyId) {
    const query = document.getElementById(inputId).value.toLowerCase();
    const rows = document.getElementById(tableBodyId).rows;

    Array.from(rows).forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(query)
            ? ""
            : "none";
    });
}

/* SHIPMENT TRACKING */

function getShipments() {
    return loadData(STORAGE.shipments, [
        {
            id: "MLMS-1001",
            vessel: "MV Terengganu Star",
            destination: "Port of Singapore",
            route: "Port Klang -> Port of Singapore",
            status: "In Transit",
            eta: "05 Dec 2026"
        },
        {
            id: "MLMS-1002",
            vessel: "MV Ocean Pioneer",
            destination: "Port of Rotterdam",
            route: "Penang Port -> Port of Rotterdam",
            status: "Arrived at Port",
            eta: "29 Nov 2026"
        },
        {
            id: "MLMS-1003",
            vessel: "MV Eastern Horizon",
            destination: "Port of Tokyo",
            route: "Johor Port -> Port of Tokyo",
            status: "Delivered",
            eta: "25 Nov 2026"
        }
    ]);
}

function trackShipment(event) {
    event.preventDefault();

    const code = document.getElementById("trackingInput").value.trim().toUpperCase();
    const result = document.getElementById("trackingResult");

    const shipment = getShipments().find(s =>
        s.id.toUpperCase() === code
    );

    result.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Tracking ID: " + code;
    result.appendChild(heading);

    if (!shipment) {
        const p = document.createElement("p");
        p.textContent = "No shipment found. Please check your tracking number.";
        result.appendChild(p);
    } else {
        [
            ["Status", shipment.status],
            ["Assigned Vessel", shipment.vessel],
            ["Route", shipment.route],
            ["Destination", shipment.destination],
            ["Estimated Delivery Date", shipment.eta]
        ].forEach(([label, value]) => {
            const p = document.createElement("p");
            const strong = document.createElement("strong");
            strong.textContent = label + ": ";
            p.append(strong, document.createTextNode(value || "Not available"));
            result.appendChild(p);
        });
    }

    result.classList.remove("hidden");
}

/* CONTACT FORM */

function submitInquiry(event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !message) {
        alert("Please complete all required fields.");
        return;
    }

    const inquiries = loadData(STORAGE.inquiries, []);

    inquiries.push({
        name,
        email,
        subject,
        message,
        date: new Date().toISOString()
    });

    saveData(STORAGE.inquiries, inquiries);

    const response = document.getElementById("contactResponse");
    response.textContent =
        "Thank you, " + name +
        ". Your inquiry has been saved in this browser demonstration.";

    response.classList.remove("hidden");
    document.getElementById("contactForm").reset();
}

/* ADMIN: USERS */

function getUsers() {
    return loadData(STORAGE.users, [
        {
            id: "USR-01",
            name: "Prithika Gunalan",
            role: "Admin",
            department: "Port Systems Control"
        },
        {
            id: "USR-02",
            name: "Durgeswary Mahendra Moorthi",
            role: "Staff",
            department: "Maritime Scheduling"
        },
        {
            id: "USR-03",
            name: "Keshvintharan Bala Naidu",
            role: "Staff",
            department: "Cargo Operations"
        }
    ]);
}

function addAdminUser(event) {
    event.preventDefault();

    const id = document.getElementById("newUserId").value.trim();
    const name = document.getElementById("newUserName").value.trim();
    const role = document.getElementById("newUserRole").value;
    const dept = document.getElementById("newUserDept").value.trim();

    const users = getUsers();

    if (users.some(user => user.id.toLowerCase() === id.toLowerCase())) {
        alert("This User ID already exists.");
        return;
    }

    users.push({ id, name, role, department: dept });
    saveData(STORAGE.users, users);

    document.getElementById("adminUserForm").reset();
    renderAdminTables();
}

/* ADMIN: SHIPMENTS */

function addAdminShipment(event) {
    event.preventDefault();

    const id = document.getElementById("newTrackId").value.trim().toUpperCase();
    const vessel = document.getElementById("newShipVessel").value.trim();
    const destination = document.getElementById("newShipDest").value.trim();
    const status = document.getElementById("newShipStatus").value;

    const shipments = getShipments();

    if (shipments.some(s => s.id.toUpperCase() === id)) {
        alert("This Tracking ID already exists.");
        return;
    }

    shipments.push({
        id,
        vessel,
        destination,
        route: "Route information not provided",
        status,
        eta: "Not available"
    });

    saveData(STORAGE.shipments, shipments);

    document.getElementById("adminShipmentForm").reset();
    renderAdminTables();
}

/* RENDER ADMIN TABLES */

function addCell(row, value) {
    const cell = row.insertCell();
    cell.textContent = value;
    return cell;
}

function renderAdminTables() {
    const userBody = document.getElementById("adminUserTableBody");
    const shipmentBody = document.getElementById("adminShipmentTableBody");

    if (userBody) {
        userBody.replaceChildren();

        getUsers().forEach(user => {
            const row = userBody.insertRow();
            addCell(row, user.id);
            addCell(row, user.name);
            addCell(row, user.role);
            addCell(row, user.department);

            const cell = row.insertCell();
            const button = document.createElement("button");
            button.className = "btn btn-danger";
            button.textContent = "Remove";
            button.onclick = () => deleteRow(button);
            cell.appendChild(button);
        });
    }

    if (shipmentBody) {
        shipmentBody.replaceChildren();

        getShipments().forEach(shipment => {
            const row = shipmentBody.insertRow();
            addCell(row, shipment.id);
            addCell(row, shipment.vessel);
            addCell(row, shipment.destination);

            const statusCell = row.insertCell();
            const badge = document.createElement("span");
            badge.className = "badge " + getBadgeClass(shipment.status);
            badge.textContent = shipment.status;
            statusCell.appendChild(badge);

            const actionCell = row.insertCell();
            const button = document.createElement("button");
            button.className = "btn btn-danger";
            button.textContent = "Delete";
            button.onclick = () => deleteRow(button);
            actionCell.appendChild(button);
        });
    }

    updateMetrics();
}

function getBadgeClass(status) {
    if (status === "Delivered") return "badge-delivered";
    if (status === "Arrived at Port") return "badge-arrived";
    return "badge-transit";
}

/* DASHBOARD METRICS */

function updateMetrics() {
    const cards = document.querySelectorAll(".metric-card");

    if (cards.length >= 4) {
        cards[0].querySelector("span").textContent = getCargoRecords().length;
        cards[1].querySelector("span").textContent = 4;
        cards[2].querySelector("span").textContent = getShipments().length;
        cards[3].querySelector("span").textContent = getUsers().length;
    }
}

/* INITIALISE PAGE */

document.addEventListener("DOMContentLoaded", function () {
    updateLoginDisplay();

    const cargoBody = document.getElementById("cargoTableBody");

    if (cargoBody) {
        const saved = getCargoRecords();

        cargoBody.replaceChildren();

        saved.forEach(record => {
            const row = cargoBody.insertRow();

            [
                record.id,
                record.name,
                record.weight,
                record.origin,
                record.destination
            ].forEach(value => addCell(row, value));

            const actions = row.insertCell();

            [
                ["View", "btn btn-secondary btn-small", viewCargo],
                ["Edit", "btn btn-small", editCargo],
                ["Delete", "btn btn-danger", deleteRow]
            ].forEach(([label, className, action]) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = className;
                button.textContent = label;
                button.onclick = () => action(button);
                actions.appendChild(button);
            });
        });
    }

    renderAdminTables();
});

