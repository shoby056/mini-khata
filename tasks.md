# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1, R6): In logic.js, create createKhata with an empty customer
      list and addCustomer, checking name, phone, whole-rupee limit above 0 and
      a duplicate phone. Check: T3 passes; addCustomer with a bad name, bad
      limit or empty phone returns ok:false with a message and adds nobody.
- [x] Task 2 (R3): Add addUdhaar (customer must exist) and getBalance, adding
      udhaar to the entries and summing them. Check: T1 passes; getBalance for
      an unknown phone returns 0.
- [x] Task 3 (R2, R6): Refuse amounts of 0, negative, decimal, text or missing
      in addUdhaar and addPayment. Check: T4 passes and the balance stays 0.
- [x] Task 4 (R4): Refuse udhaar that would take the balance above the limit,
      allow exactly at the limit. Check: T5 and T6 pass, balance unchanged after
      the refusal.
- [x] Task 5 (R2, R5): Finish addPayment refusal of amounts bigger than the
      balance and acceptance of a payment equal to it. Check: T2 and T7 pass;
      a payment equal to the balance leaves 0.
- [x] Task 6 (R3): Make sure each customer has a separate balance and entries
      never mix. Check: T8 passes.
- [x] Task 7 (R7): Add getData and make createKhata(savedData) restore saved
      customers and entries. Check: a new test at the bottom of tests.js saves
      with getData, builds a new khata from it and gets the same balance; a
      corrupt savedData gives an empty khata without crashing.
- [x] Task 8 (R6, R7): Build index.html and ui.js: the three forms, the message
      area and the customer table, saving to localStorage after each accepted
      change and loading on start. Check: by hand, add a customer and udhaar,
      refresh and see the same balance; an over-limit udhaar shows a message and
      changes nothing; all T1 to T8 still pass in tests.html.
- [x] Task 9 (R8): Refuse udhaar and payment with a missing, badly shaped or
      impossible date. Check: new T12 in tests.js refuses a missing date,
      "09-12-2026" and "2026-02-30", accepts "2028-02-29", and the balance is
      unchanged after each refusal.
- [ ] Task 10 (R6, R7): Restyle index.html only: header, three form cards, a
      clearer message area and a bordered customer table. Same three forms,
      same input ids, same table columns; logic.js and ui.js are not touched.
      Check: open index.html, add a customer, add udhaar, receive a payment,
      refresh and see the same balance; an over-limit udhaar shows a red
      message and changes nothing; test.html still passes T1 to T12.
