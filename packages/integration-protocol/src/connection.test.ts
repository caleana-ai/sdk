import assert from "node:assert/strict";
import { test } from "node:test";
import {
  externalAccountIdentitySchema,
  externalConnectionAccountPinSchema,
  externalConnectionReferenceSchema,
} from "./connection.js";

const connection = { id: "10000000-0000-4000-8000-000000000001", generation: "1" };
const account = { providerKey: "mail-adapter", issuer: "https://identity.example/tenant", subject: "opaque-account-42" };

test("connection generations preserve positive int64 values without numeric rounding", () => {
  const maximum = { ...connection, generation: "9223372036854775807" };
  assert.deepEqual(externalConnectionReferenceSchema.parse(maximum), maximum);
  for (const generation of [0, 1, "0", "-1", "01", "1.0", "1e3", "1\n", "9223372036854775808"]) {
    assert.equal(externalConnectionReferenceSchema.safeParse({ ...connection, generation }).success, false, String(generation));
  }
  assert.equal(externalConnectionReferenceSchema.safeParse({ ...connection, id: "mailbox-name" }).success, false);
});

test("provider account identity is opaque and preserved across validation", () => {
  const pin = { connection, account };
  assert.deepEqual(externalConnectionAccountPinSchema.parse(pin), pin);
  const differentAuthority = { ...account, issuer: "https://identity.example/other-tenant" };
  const differentProvider = { ...account, providerKey: "another-mail-adapter" };
  assert.notDeepEqual(externalAccountIdentitySchema.parse(differentAuthority), account);
  assert.notDeepEqual(externalAccountIdentitySchema.parse(differentProvider), account);
  assert.deepEqual(externalAccountIdentitySchema.parse({ ...account, subject: "CaseSensitive-ID" }).subject, "CaseSensitive-ID");
});

test("account pins reject password and token-bearing projections", () => {
  for (const key of ["accessToken", "refreshToken", "password", "email", "metadata"]) {
    assert.equal(externalAccountIdentitySchema.safeParse({ ...account, [key]: "forbidden" }).success, false, key);
    assert.equal(externalConnectionReferenceSchema.safeParse({ ...connection, [key]: "forbidden" }).success, false, key);
    assert.equal(externalConnectionAccountPinSchema.safeParse({ connection, account, [key]: "forbidden" }).success, false, key);
  }
});

test("issuer identity rejects insecure, credential-bearing and ambiguous URLs", () => {
  for (const issuer of [
    "http://identity.example", "javascript:alert(1)", "identity.example",
    "https:identity.example", "https:/identity.example", "https:///identity.example",
    "https://user:secret@identity.example", "https://identity.example?token=secret",
    "https://identity.example#fragment", "https://identity.example?", "https://identity.example#",
    "https://identity.example\\tenant", "https://identity.example/\npath",
    " https://identity.example", "https://identity.example/" + "x".repeat(2_048),
  ]) {
    assert.equal(externalAccountIdentitySchema.safeParse({ ...account, issuer }).success, false, issuer);
  }
});

test("provider and subject identifiers reject malformed and unbounded input", () => {
  for (const subject of ["", "with space", "line\nbreak", "nul\0value", "\ud800", "a".repeat(513)]) {
    assert.equal(externalAccountIdentitySchema.safeParse({ ...account, subject }).success, false);
  }
  for (const providerKey of ["", "not a key", "x".repeat(65)]) {
    assert.equal(externalAccountIdentitySchema.safeParse({ ...account, providerKey }).success, false);
  }
});
