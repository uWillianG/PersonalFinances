import assert from "node:assert/strict";
import { test } from "node:test";
import { isAllowedEmail, isAllowedGoogleProfile } from "../lib/access-policy.ts";

const settings = { CLARA_OWNER_EMAIL: "Owner@example.com", CLARA_GUEST_EMAIL: "guest@example.com" };

test("somente titular e segundo email autorizado podem entrar", () => {
  assert.equal(isAllowedEmail(" OWNER@example.com ", settings), true);
  assert.equal(isAllowedEmail("guest@example.com", settings), true);
  for (const email of ["stranger@example.com", "owner@example.com.evil", "", null, undefined]) {
    assert.equal(isAllowedEmail(email, settings), false);
  }
});

test("segunda vaga vazia e configuração ausente/ inválida não liberam cadastro", () => {
  assert.equal(isAllowedEmail("guest@example.com", { CLARA_OWNER_EMAIL: settings.CLARA_OWNER_EMAIL }), false);
  assert.equal(isAllowedEmail("guest@example.com", { CLARA_GUEST_EMAIL: settings.CLARA_GUEST_EMAIL }), false);
  assert.equal(isAllowedEmail("owner@example.com", {}), false);
  assert.equal(isAllowedEmail("owner@example.com", { CLARA_OWNER_EMAIL: "owner@example.com,third@example.com" }), false);
  assert.equal(isAllowedEmail("third@example.com", { ...settings, CLARA_GUEST_EMAIL: "guest@example.com;third@example.com" }), false);
});

test("autorização exige provedor Google, identidade estável e email verificado", () => {
  const profile = { sub: "synthetic-google-id", email: "owner@example.com", email_verified: true };
  assert.equal(isAllowedGoogleProfile("google", profile, settings), true);
  assert.equal(isAllowedGoogleProfile("other", profile, settings), false);
  assert.equal(isAllowedGoogleProfile("google", { ...profile, sub: "" }, settings), false);
  assert.equal(isAllowedGoogleProfile("google", { ...profile, email_verified: "true" }, settings), false);
  assert.equal(isAllowedGoogleProfile("google", { ...profile, email_verified: false }, settings), false);
  assert.equal(isAllowedGoogleProfile("google", { ...profile, email: "stranger@example.com" }, settings), false);
  assert.equal(isAllowedGoogleProfile("google", undefined, settings), false);
});

test("remover o convidado revoga a autorização em verificações seguintes", () => {
  assert.equal(isAllowedEmail("guest@example.com", settings), true);
  assert.equal(isAllowedEmail("guest@example.com", { ...settings, CLARA_GUEST_EMAIL: "replacement@example.com" }), false);
});
