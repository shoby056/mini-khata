# plan.md: HOW we will build it

## Files
(What does each file do?)
- index.html: the page. Three small forms (add customer, add udhaar, receive
  payment), a message area, and a table of customers with their balances.
  Loads the scripts with normal script tags in this order: logic.js, ui.js.
- logic.js: the rules only (R1 to R6) and the data shape. No document, no
  window, no localStorage. Exposes createKhata(savedData).
- ui.js: reads the form inputs, calls logic.js, shows ok/error messages,
  draws the customer table, and saves/loads with localStorage (R6, R7).
- tests.html, tests.js, test-tool.js: the given tests T1 to T8. Not changed.
  My own tests are added at the bottom of tests.js only.

## Data
(What do we save, and what does it look like?)
- In memory, createKhata keeps a list of customers:
  { name: "Ahmed", phone: "0300-1", limit: 5000,
    entries: [ { type: "udhaar", amount: 1500, date: "2026-12-01" },
               { type: "payment", amount: 500, date: "2026-12-02" } ] }
- Balance is never stored; it is calculated from entries (R3), so it can
  never drift out of step with the entries.
- getData() returns that list. ui.js saves it as JSON in localStorage under
  the key "mini-khata".
- On load, ui.js reads the key, parses the JSON and passes the result to
  createKhata(savedData). Missing or corrupt data means an empty khata (R7).

## Functions
(Which function follows which rule?)
- createKhata(savedData): builds the khata; restores saved customers when
  savedData is valid (including real dates), otherwise starts empty. R7, R8.
- addCustomer({ name, phone, limit }): checks name, limit and duplicate phone.
  R1, R6.
- addUdhaar(phone, amount, date): checks the customer exists, the amount is a
  whole rupee above 0, the date is a real "YYYY-MM-DD" date, and the balance
  would stay at or under the limit. R2, R4, R6, R8.
- addPayment(phone, amount, date): checks the customer exists, the amount is
  a whole rupee above 0, the date is a real "YYYY-MM-DD" date, and the amount
  is not more than the balance. R2, R5, R6, R8.
- getBalance(phone): returns all udhaar minus all payments for that phone, as
  a number (0 if the phone is unknown). R3.
- getData(): returns the customers and entries to be saved. R7.
- The three add functions return { ok: true } or
  { ok: false, error: "clear message" }, and only change data when ok is true.
  R6.

## How we will test
- Open tests.html in the browser after every task; T1 to T8 must all pass
  before the next task starts.
- Add my own tests at the bottom of tests.js for the rules T1 to T8 do not
  cover: bad name/limit, unknown phone, corrupt saved data, the
  getData/createKhata round trip for R7, and the R8 date checks (missing,
  wrong shape, impossible date).
- Check the page by hand: add a customer, add udhaar, take a payment, refresh
  and confirm the balance is unchanged (R7); try an over-limit udhaar and an
  over-balance payment and confirm the message appears and nothing changes
  (R6).
