# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
A small shop in Karachi keeps udhaar in a paper khata and makes mistakes.
We build one simple page that shows who owes how much, and that refuses
entries which would break the shop's money rules, so the shopkeeper can
trust the balance instead of re-checking the paper book.

## Features
- Add a customer (name, phone, udhaar limit)
- Add udhaar for a customer
- Receive a payment from a customer
- Show every customer with their balance

## Rules
(Use the same numbers as client-brief.md.)
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8: Every udhaar and payment needs a real calendar date written as "YYYY-MM-DD" (for example "2026-12-09"). A missing, badly shaped or impossible date is refused.

## Edge cases
(What can go wrong? What should the app do then?)
- R1: Name is empty or only spaces: refused. Name is saved trimmed.
- R1: Limit is 0, negative, a decimal (e.g. 500.5) or not a number: refused.
- R1: Phone is empty: refused. Phone is saved trimmed and matched exactly
  (e.g. "0300-1" and "0300 1" are two different customers).
- R1: Phone already used by another customer: refused (T3).
- R2: Amount is 0, negative, a decimal (e.g. 500.5), text, NaN or missing:
  refused, for both udhaar and payment (T4).
- R4: Udhaar that would take the balance above the limit is refused and the
  balance stays the same (T6). Exactly at the limit is accepted (T5).
- R4: A payment lowers the balance, so the customer can borrow again up to
  the limit. The limit is measured against the current balance, not against
  the total udhaar ever given.
- R5: A payment bigger than the balance is refused (T7). A payment equal to
  the balance is accepted and leaves a balance of 0.
- R8: Date is missing, not text, or not shaped "YYYY-MM-DD" (e.g.
  "09-12-2026" or "2026-2-9"): refused for both udhaar and payment (T12).
- R8: Date looks right but does not exist (e.g. "2026-02-30" or
  "2026-13-01"): refused. A real date such as "2028-02-29" (leap year) is
  accepted.
- R8: A refused date changes nothing and the balance stays the same.
- R3/R6: Phone with no customer: addUdhaar and addPayment are refused with a
  clear message; getBalance returns 0 and does not crash.
- R7: savedData is missing, empty or corrupt (bad JSON shape): the khata
  starts with no customers instead of crashing.
- R7: After every accepted change the page saves; after a refresh the same
  customers, entries and balances come back.
- R6: A refused action never saves and never changes any balance.

## Not included
(What are we NOT building?)
- Login, online payment, SMS.
- Editing or deleting a customer.
- Editing or deleting an udhaar or payment entry.
- Export, printing, reports, search, sorting or filtering.
- Any currency other than rupees; no paisa (whole rupees only).
- No server, no database, no build step, no installed libraries.

## Change log
- Version 1: first version
- Version 2: added R8 (the date must be a real "YYYY-MM-DD" date).
