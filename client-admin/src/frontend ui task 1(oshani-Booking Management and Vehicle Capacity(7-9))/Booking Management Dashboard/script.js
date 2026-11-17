// Used for the "Filters +" button
var filterIndex = 0;
var filterList = ["all", "Confirmed", "Pending", "In transit", "Needs vehicle"];

// Used to give an ID to new bookings
var nextBookingNumber = 1049;


// ---------- Show / hide pages ----------

// Show one page and hide the other two
function showPage(pageName) {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("statusPage").style.display = "none";
    document.getElementById("detailsPage").style.display = "none";

    if (pageName === "dashboard") {
        document.getElementById("dashboardPage").style.display = "block";
    } else if (pageName === "status") {
        document.getElementById("statusPage").style.display = "block";
    } else if (pageName === "details") {
        document.getElementById("detailsPage").style.display = "block";
    }
}

// Open the Booking Details page and fill it with the clicked booking
function openBooking(id, origin, dest, requestedBy, pickup, vehicle, status) {
    showPage("details");

    document.getElementById("bIdTop").innerText = id;
    document.getElementById("bIdCard").innerText = id;
    document.getElementById("detailRoute").innerText = origin + " → " + dest;
    document.getElementById("detailDest").innerText = dest;
    document.getElementById("detailReqTop").innerText = requestedBy;
    document.getElementById("detailReqBy").innerText = requestedBy;
    document.getElementById("detailStore").innerText = origin;
    document.getElementById("detailPickup").innerText = pickup;
    document.getElementById("detailVehicle").innerText = vehicle;

    // Show only the first word of the store names on the map
    document.getElementById("mapOrigin").innerText = origin.split(" ")[0];
    document.getElementById("mapDest").innerText = dest.split(" ")[0];

    // Change the status badge text and colour
    var badge = document.getElementById("detailStatus");
    badge.innerText = "● " + status;

    if (status === "Confirmed") {
        badge.className = "status confirmed";
    } else if (status === "Pending") {
        badge.className = "status pending";
    } else if (status === "In transit") {
        badge.className = "status transit";
    } else {
        badge.className = "status needed";
    }
}


// ---------- Search and filter ----------

// Show only the table rows that match the search text
function searchRows(tableId, searchText) {
    var rows = document.querySelectorAll("#" + tableId + " tbody tr");
    searchText = searchText.toLowerCase();

    for (var i = 0; i < rows.length; i++) {
        var rowText = rows[i].innerText.toLowerCase();

        if (rowText.indexOf(searchText) > -1) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

// Search box on page 1
function searchDashboardTable() {
    searchRows("bookingTable", document.getElementById("searchBox").value);
}

// Search box on page 2
function searchStatusTable() {
    searchRows("statusBookingTable", document.getElementById("statusSearchBox").value);
}

// Show only the rows with the chosen status ("all" shows every row)
function filterRows(tableId, status) {
    var rows = document.querySelectorAll("#" + tableId + " tbody tr");

    for (var i = 0; i < rows.length; i++) {
        if (status === "all" || rows[i].innerText.indexOf(status) > -1) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

// Clicking a summary card on page 1
function filterDashboardTable(status, cardId) {
    filterRows("bookingTable", status);

    // Move the dark border to the clicked card
    var cards = document.querySelectorAll("#dashboardPage .card");
    for (var i = 0; i < cards.length; i++) {
        cards[i].classList.remove("active-card");
    }
    document.getElementById(cardId).classList.add("active-card");
}

// Clicking a summary card on page 2
function filterStatusTable(status) {
    filterRows("statusBookingTable", status);
}

// "Filters +" button: go to the next status filter each click
function cycleDashboardFilter() {
    filterIndex = filterIndex + 1;
    if (filterIndex >= filterList.length) {
        filterIndex = 0;
    }

    var status = filterList[filterIndex];
    filterRows("bookingTable", status);

    var button = document.getElementById("filterBtn");
    if (status === "all") {
        button.innerText = "Filters +";
    } else {
        button.innerText = status + " ×";
    }
}


// ---------- Popup boxes ----------

function openNewBookingModal() {
    document.getElementById("newBookingModal").style.display = "flex";
}

function openAssignModal() {
    document.getElementById("assignModal").style.display = "flex";
}

// Fill the edit form with the current booking details, then show it
function openEditModal() {
    document.getElementById("editPickupInput").value = document.getElementById("detailPickup").innerText;
    document.getElementById("editReqInput").value = document.getElementById("detailReqBy").innerText;
    document.getElementById("editCargoInput").value = document.getElementById("detailCargoBox").innerText;
    document.getElementById("editBookingModal").style.display = "flex";
}

function closeModals() {
    document.getElementById("newBookingModal").style.display = "none";
    document.getElementById("assignModal").style.display = "none";
    document.getElementById("editBookingModal").style.display = "none";
}


// ---------- Save buttons inside the popups ----------

// Add a new booking row to the top of the table on page 1
function saveNewBooking() {
    var origin = document.getElementById("newOrigin").value;
    var dest = document.getElementById("newDest").value;
    var requestedBy = document.getElementById("newReqBy").value;
    var pickup = document.getElementById("newPickup").value;

    // Use default values if the fields are empty
    if (requestedBy === "") {
        requestedBy = "N. Perera";
    }
    if (pickup === "") {
        pickup = "Today, 09:30";
    }

    var newId = "BK-" + nextBookingNumber;
    nextBookingNumber = nextBookingNumber + 1;

    var route = origin.split(" ")[0] + " - " + dest.split(" ")[0];

    var newRow = "<tr onclick=\"openBooking('" + newId + "', '" + origin + "', '" + dest + "', '" + requestedBy + "', '" + pickup + "', 'Not assigned', 'Pending')\">" +
        "<td><b class='b-id'>" + newId + "</b><br><span class='route-text'>" + route + "</span></td>" +
        "<td>" + origin + "</td>" +
        "<td>" + requestedBy + "</td>" +
        "<td>" + pickup + "</td>" +
        "<td>Not assigned</td>" +
        "<td><span class='status pending'>● Pending</span></td>" +
        "</tr>";

    document.getElementById("dashboardTableBody").insertAdjacentHTML("afterbegin", newRow);

    // Increase the "Total bookings" number by 1
    var total = document.getElementById("totalCount");
    total.innerText = parseInt(total.innerText) + 1;

    closeModals();
}

// Show the chosen vehicle and driver on the Booking Details page
function saveAssignedVehicle() {
    document.getElementById("detailVehicle").innerText = document.getElementById("selectVehicle").value;
    document.getElementById("detailDriver").innerText = document.getElementById("selectDriver").value;

    var badge = document.getElementById("detailStatus");
    badge.innerText = "● Confirmed";
    badge.className = "status confirmed";

    closeModals();
}

// Save the changes from the edit form
function saveEditedBooking() {
    var origin = document.getElementById("detailStore").innerText;
    var dest = document.getElementById("editDest").value;

    document.getElementById("detailDest").innerText = dest;
    document.getElementById("detailRoute").innerText = origin + " → " + dest;
    document.getElementById("mapDest").innerText = dest.split(" ")[0];
    document.getElementById("detailPickup").innerText = document.getElementById("editPickupInput").value;
    document.getElementById("detailReqTop").innerText = document.getElementById("editReqInput").value;
    document.getElementById("detailReqBy").innerText = document.getElementById("editReqInput").value;
    document.getElementById("detailCargoBox").innerText = document.getElementById("editCargoInput").value;

    closeModals();
}

// Replace the dispatcher note with a new one
function addNote() {
    var text = prompt("Enter dispatcher note:");

    if (text) {
        document.getElementById("noteText").innerText = text;
    }
}
