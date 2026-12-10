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

  return {
    addCustomer: addCustomer
  };
}
