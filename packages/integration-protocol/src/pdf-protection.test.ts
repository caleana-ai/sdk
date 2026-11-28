import { test } from "node:test";
import assert from "node:assert/strict";
import { recipientPdfPassword, pdfRecipientProtectionSchema } from "./pdf-protection.js";
test("recipient password convention is deterministic and handles short and Unicode names", () => {
  assert.equal(recipientPdfPassword({ lastName: " O’Connor ", dateOfBirth: "1980-03-07" }), "oconnor07031980");
  assert.equal(recipientPdfPassword({ lastName: "Li", dateOfBirth: "2000-02-29" }), "li29022000");
  assert.equal(recipientPdfPassword({ lastName: "García-López", dateOfBirth: "1980-02-04" }), "garcíalópez04021980");
  assert.equal(recipientPdfPassword({ lastName: "कुमार", dateOfBirth: "1980-02-04" }), "कुमार04021980");
  assert.equal(pdfRecipientProtectionSchema.safeParse({ lastName: "李".repeat(50), dateOfBirth: "1980-02-04" }).success, false);
  assert.equal(recipientPdfPassword({ lastName: "李", dateOfBirth: "1980-02-04" }), "李04021980");
});
test("invalid dates and empty normalized names cannot protect a PDF", () => {
  for (const dateOfBirth of ["1980-02-30", "1900-02-29", "04/02/1980", "9999-01-01"])
    assert.equal(pdfRecipientProtectionSchema.safeParse({ lastName: "Smith", dateOfBirth }).success, false);
  assert.equal(pdfRecipientProtectionSchema.safeParse({ lastName: "---", dateOfBirth: "1980-02-04" }).success, false);
});
