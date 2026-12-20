import assert from "node:assert/strict";
import test from "node:test";
import { buildClaim, isShelfCode, makeClaimCode, normalizeHandle, seedSocialState, shortShelf } from "./storage.ts";

test("isShelfCode validates exact k+32hex keeper format", () => {
  assert.equal(isShelfCode("k0123456789abcdef0123456789abcdef"), true);
  assert.equal(isShelfCode("K0123456789ABCDEF0123456789ABCDEF"), true);
  assert.equal(isShelfCode("k1234"), false);
  assert.equal(isShelfCode("x0123456789abcdef0123456789abcdef"), false);
});

test("normalizeHandle enforces @ prefix and safe slug characters", () => {
  assert.equal(normalizeHandle("  Kieran! "), "@kieran");
  assert.equal(normalizeHandle("@@rva_guru.2"), "@rva_guru.2");
  assert.equal(normalizeHandle("   "), "@homie");
});

test("makeClaimCode is deterministic per keeperId and homieId", () => {
  const k = "k0123456789abcdef0123456789abcdef";
  const c1 = makeClaimCode(k, "tony");
  const c2 = makeClaimCode(k.toUpperCase(), "TONY");
  const c3 = makeClaimCode(k, "betty");
  assert.match(c1, /^CLAIM-[0-9A-F]{8}$/);
  assert.equal(c1, c2);
  assert.notEqual(c1, c3);
});

test("seedSocialState scopes profile and wall to keeperId", () => {
  const k = "kabcdef0123456789abcdef0123456789";
  const snap = seedSocialState(k);
  assert.equal(snap.keeperId, k);
  assert.equal(snap.profile.keeperId, k);
  assert.equal(snap.friends.length >= 2, true);
  assert.equal(snap.threads.some((t) => t.id === "th-block"), true);
  assert.equal(shortShelf(k), "kabcde…6789");
});

test("buildClaim binds shelf Homie to keeperId with claim code", () => {
  const k = "kabcdef0123456789abcdef0123456789";
  const claim = buildClaim({
    keeperId: k,
    homieId: "c9x1ab",
    homieName: "Carytown Cat",
    stage: "adult",
    portrait: "data:image/jpeg;base64,abc",
  });
  assert.equal(claim.keeperId, k);
  assert.equal(claim.homieId, "c9x1ab");
  assert.match(claim.claimCode, /^CLAIM-[0-9A-F]{8}$/);
});
