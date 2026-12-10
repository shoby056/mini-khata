// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
test("T9 (R7) getData and createKhata round trip keeps the balance", () => {
  const first = shop();
  first.addUdhaar("0300-1", 1500, "2026-12-01");
  first.addPayment("0300-1", 500, "2026-12-02");
  const second = createKhata(JSON.parse(JSON.stringify(first.getData())));
  equal(second.getBalance("0300-1"), 1000, "Restored balance");
});

test("T10 (R7) Corrupt saved data gives an empty khata without crashing", () => {
  const bad = [
    null,
    "not a list",
    [{ name: "Ahmed", phone: "", limit: 5000, entries: [] }],
    [{ name: "Ahmed", phone: "0300-1", limit: 5000, entries: [{ type: "loan", amount: 100, date: "2026-12-01" }] }]
  ];
  bad.forEach((saved) => {
    const k = createKhata(saved);
    equal(k.getBalance("0300-1"), 0, "Balance");
    equal(k.getData().length, 0, "Customers");
  });
});

test("T11 (R5) A payment equal to the balance leaves 0", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1200, "2026-12-01");
  accepted(k.addPayment("0300-1", 1200, "2026-12-02"));
  equal(k.getBalance("0300-1"), 0, "Balance");
});

test("T12 (R8) Missing, badly shaped and impossible dates are refused", () => {
  const k = shop();
  const badDates = [undefined, "", "09-12-2026", "2026-2-9", "2026-02-30", "2026-13-01"];
  badDates.forEach((date) => {
    refused(k.addUdhaar("0300-1", 100, date), "Udhaar date " + date);
    refused(k.addPayment("0300-1", 100, date), "Payment date " + date);
  });
  equal(k.getBalance("0300-1"), 0, "Balance after refusals");
  accepted(k.addUdhaar("0300-1", 100, "2028-02-29"));
  equal(k.getBalance("0300-1"), 100, "Balance after leap-day udhaar");
});

