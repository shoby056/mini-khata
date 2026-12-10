// ui.js: buttons, messages and saving. All money rules live in logic.js.

var STORAGE_KEY = "mini-khata";

// R7: read the saved JSON. Missing, unreadable or corrupt data means the
// khata starts empty; createKhata also checks the shape.
function loadSavedData() {
  var raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return null;
  }
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

var khata = createKhata(loadSavedData());

// Elements are looked up once, after the page has loaded its scripts at the
// end of the body.
var messageBox = document.getElementById("message");
var customerRows = document.getElementById("customer-rows");
var customerForm = document.getElementById("customer-form");
var udhaarForm = document.getElementById("udhaar-form");
var paymentForm = document.getElementById("payment-form");

function showMessage(text, ok) {
  messageBox.textContent = text;
  messageBox.className = ok ? "ok" : "error";
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "";
}

// An empty amount box means "missing", so it is refused with the amount
// message rather than being read as 0. Text becomes NaN and is refused too.
function readNumber(input) {
  var text = input.value.trim();
  if (text === "") {
    return undefined;
  }
  return Number(text);
}

// R6, R7: only an accepted change is saved and drawn; a refused one only
// shows its message.
function handleResult(result, successText, onAccepted) {
  if (!result.ok) {
    showMessage(result.error, false);
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
  } catch (e) {
    showMessage(
      successText + " But the browser could not save it, so it will be lost on refresh.",
      false
    );
    renderCustomers();
    return;
  }

  renderCustomers();
  showMessage(successText, true);
  if (onAccepted) {
    onAccepted();
  }
}

function addCell(row, text, isNumber) {
  var cell = document.createElement("td");
  cell.textContent = text;
  if (isNumber) {
    cell.className = "num";
  }
  row.appendChild(cell);
}

// R3: the table shows every customer with the balance logic.js calculates.
function renderCustomers() {
  customerRows.textContent = "";

  var customers = khata.getData();
  if (customers.length === 0) {
    var emptyRow = document.createElement("tr");
    var emptyCell = document.createElement("td");
    emptyCell.colSpan = 4;
    emptyCell.className = "empty";
    emptyCell.textContent = "No customers yet.";
    emptyRow.appendChild(emptyCell);
    customerRows.appendChild(emptyRow);
    return;
  }

  for (var i = 0; i < customers.length; i++) {
    var customer = customers[i];
    var row = document.createElement("tr");
    addCell(row, customer.name, false);
    addCell(row, customer.phone, false);
    addCell(row, String(customer.limit), true);
    addCell(row, String(khata.getBalance(customer.phone)), true);
    customerRows.appendChild(row);
  }
}

customerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var result = khata.addCustomer({
    name: document.getElementById("customer-name").value,
    phone: document.getElementById("customer-phone").value,
    limit: readNumber(document.getElementById("customer-limit"))
  });

  handleResult(result, "Customer added.", function () {
    customerForm.reset();
  });
});

udhaarForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var result = khata.addUdhaar(
    document.getElementById("udhaar-phone").value,
    readNumber(document.getElementById("udhaar-amount")),
    document.getElementById("udhaar-date").value
  );

  handleResult(result, "Udhaar added.", function () {
    udhaarForm.reset();
    setToday(document.getElementById("udhaar-date"));
  });
});

paymentForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var result = khata.addPayment(
    document.getElementById("payment-phone").value,
    readNumber(document.getElementById("payment-amount")),
    document.getElementById("payment-date").value
  );

  handleResult(result, "Payment received.", function () {
    paymentForm.reset();
    setToday(document.getElementById("payment-date"));
  });
});

// A date box should start on today, in the "2026-12-09" shape.
function setToday(input) {
  var now = new Date();
  var month = String(now.getMonth() + 1).padStart(2, "0");
  var day = String(now.getDate()).padStart(2, "0");
  input.value = now.getFullYear() + "-" + month + "-" + day;
}

setToday(document.getElementById("udhaar-date"));
setToday(document.getElementById("payment-date"));
clearMessage();
renderCustomers();
