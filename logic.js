// logic.js: the rules only. No document, no window, no localStorage.

function createKhata(savedData) {
  var customers = [];

  // R1: name and phone are trimmed and must not be empty.
  // limit must be a whole number of rupees above 0.
  function addCustomer(input) {
    var data = input || {};

    var name = typeof data.name === "string" ? data.name.trim() : "";
    if (!name) {
      return { ok: false, error: "Please enter the customer's name." };
    }

    var phone = typeof data.phone === "string" ? data.phone.trim() : "";
    if (!phone) {
      return { ok: false, error: "Please enter the customer's phone number." };
    }

    var limit = data.limit;
    if (typeof limit !== "number" || !Number.isInteger(limit) || limit <= 0) {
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

  // R2, R3, R6: the customer must exist and the amount must be valid;
  // otherwise nothing changes.
  function addUdhaar(phone, amount, date) {
    var customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "No customer found with phone number " + phone + "." };
    }

    var problem = amountError(amount);
    if (problem) {
      return { ok: false, error: problem };
    }

    customer.entries.push({ type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  // R2, R6: same amount rule for payments. The balance rule comes later.
  function addPayment(phone, amount, date) {
    var customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "No customer found with phone number " + phone + "." };
    }

    var problem = amountError(amount);
    if (problem) {
      return { ok: false, error: problem };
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

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance
  };
}
