// logic.js: the rules only. No document, no window, no localStorage.

function createKhata(savedData) {
  var customers = [];

  // Shared check: a real whole number of rupees above 0.
  function isWholeRupee(value) {
    return (
      typeof value === "number" &&
      isFinite(value) &&
      Number.isInteger(value) &&
      value > 0
    );
  }

  function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  // R7: saved data is copied back in only when all of it looks right.
  // Anything corrupt means we start empty instead of crashing.
  function restore(saved) {
    if (!Array.isArray(saved)) {
      return;
    }

    var restored = [];
    for (var i = 0; i < saved.length; i++) {
      var item = saved[i] || {};
      var name = cleanText(item.name);
      var phone = cleanText(item.phone);
      var limit = item.limit;
      var entries = item.entries;

      if (!name || !phone || !isWholeRupee(limit) || !Array.isArray(entries)) {
        return;
      }

      for (var j = 0; j < restored.length; j++) {
        if (restored[j].phone === phone) {
          return;
        }
      }

      var cleanEntries = [];
      for (var e = 0; e < entries.length; e++) {
        var entry = entries[e] || {};
        var type = entry.type;
        if (
          (type !== "udhaar" && type !== "payment") ||
          !isWholeRupee(entry.amount) ||
          dateError(entry.date) !== null
        ) {
          return;
        }
        cleanEntries.push({ type: type, amount: entry.amount, date: entry.date });
      }

      restored.push({
        name: name,
        phone: phone,
        limit: limit,
        entries: cleanEntries
      });
    }

    customers = restored;
  }

  restore(savedData);

  // R1: name and phone are trimmed and must not be empty.
  // limit must be a whole number of rupees above 0.
  function addCustomer(input) {
    var data = input || {};

    var name = cleanText(data.name);
    if (!name) {
      return { ok: false, error: "Please enter the customer's name." };
    }

    var phone = cleanText(data.phone);
    if (!phone) {
      return { ok: false, error: "Please enter the customer's phone number." };
    }

    var limit = data.limit;
    if (!isWholeRupee(limit)) {
      return {
        ok: false,
        error: "The udhaar limit must be a whole number of rupees above 0."
      };
    }

    for (var i = 0; i < customers.length; i++) {
      if (customers[i].phone === phone) {
        return {
          ok: false,
          error: "A customer with phone number " + phone + " already exists."
        };
      }
    }

    customers.push({ name: name, phone: phone, limit: limit, entries: [] });
    return { ok: true };
  }

  // Phones are matched exactly (no trimming), so "0300-1" and "0300 1" differ.
  function findCustomer(phone) {
    for (var i = 0; i < customers.length; i++) {
      if (customers[i].phone === phone) {
        return customers[i];
      }
    }
    return null;
  }

  // R3: balance = all udhaar minus all payments, per customer.
  function balanceOf(customer) {
    var balance = 0;
    for (var i = 0; i < customer.entries.length; i++) {
      if (customer.entries[i].type === "udhaar") {
        balance += customer.entries[i].amount;
      } else {
        balance -= customer.entries[i].amount;
      }
    }
    return balance;
  }

  // R2: a real whole number of rupees, above 0. Text, NaN, decimals and
  // missing values are refused with a clear message.
  function amountError(amount) {
    if (typeof amount !== "number" || !isFinite(amount) || !Number.isInteger(amount)) {
      return "Please enter the amount as a whole number of rupees (no paisa).";
    }
    if (amount <= 0) {
      return "The amount must be more than 0 rupees.";
    }
    return null;
  }

  // R8: the date must look like "2026-12-09" and be a real calendar day.
  function dateError(date) {
    if (typeof date !== "string" || date === "") {
      return "Please choose the date of the entry.";
    }

    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!parts) {
      return "Please enter the date as YYYY-MM-DD, for example 2026-12-09.";
    }

    var year = Number(parts[1]);
    var month = Number(parts[2]);
    var day = Number(parts[3]);
    var check = new Date(Date.UTC(year, month - 1, day));
    if (
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day
    ) {
      return "That date does not exist. Please check the day and month.";
    }

    return null;
  }

  // R2, R3, R4, R6, R8: the customer must exist, the amount and date must be
  // valid, and the new balance must stay at or under the limit; otherwise
  // nothing changes.
  function addUdhaar(phone, amount, date) {
    var customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "No customer found with phone number " + phone + "." };
    }

    var problem = amountError(amount);
    if (problem) {
      return { ok: false, error: problem };
    }

    var dateProblem = dateError(date);
    if (dateProblem) {
      return { ok: false, error: dateProblem };
    }

    var balance = balanceOf(customer);
    if (balance + amount > customer.limit) {
      return {
        ok: false,
        error:
          "This udhaar of " + amount + " rupees would take the balance to " +
          (balance + amount) + " rupees, above the limit of " + customer.limit +
          " rupees."
      };
    }

    customer.entries.push({ type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  // R2, R3, R5, R6: the customer must exist, the amount must be valid, and
  // the payment must not be more than the balance; otherwise nothing changes.
  function addPayment(phone, amount, date) {
    var customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "No customer found with phone number " + phone + "." };
    }

    var problem = amountError(amount);
    if (problem) {
      return { ok: false, error: problem };
    }

    var dateProblem = dateError(date);
    if (dateProblem) {
      return { ok: false, error: dateProblem };
    }

    var balance = balanceOf(customer);
    if (amount > balance) {
      return {
        ok: false,
        error:
          "This payment of " + amount + " rupees is more than the balance of " +
          balance + " rupees."
      };
    }

    customer.entries.push({ type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  // R3: 0 for an unknown phone, and never crash.
  function getBalance(phone) {
    var customer = findCustomer(phone);
    if (!customer) {
      return 0;
    }
    return balanceOf(customer);
  }

  // R7: a plain copy of the customers and entries, ready to be saved.
  function getData() {
    var copy = [];
    for (var i = 0; i < customers.length; i++) {
      var customer = customers[i];
      var entries = [];
      for (var j = 0; j < customer.entries.length; j++) {
        var entry = customer.entries[j];
        entries.push({ type: entry.type, amount: entry.amount, date: entry.date });
      }
      copy.push({
        name: customer.name,
        phone: customer.phone,
        limit: customer.limit,
        entries: entries
      });
    }
    return copy;
  }

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData
  };
}
