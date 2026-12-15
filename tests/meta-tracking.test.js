const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const assert = require("node:assert/strict");
const test = require("node:test");

const script = readFileSync(require.resolve("../meta-tracking"), "utf8");

function visit({ choice, vehicle, query = "", gpc = false, hostname = "www.momotors.ca" } = {}) {
  const network = [];
  const window = {};
  const body = { append() {} };
  let setChoice;
  const document = {
    head: { append(element) { if (element.src) network.push(element.src); } },
    body,
    querySelector(selector) {
      return selector.startsWith("meta") && vehicle ? { content: vehicle } : null;
    },
    createElement() {
      return { setAttribute() {}, contains: () => false, addEventListener(_, action) { setChoice = action; } };
    },
  };
  runInNewContext(script, {
    window, document, URLSearchParams,
    navigator: { globalPrivacyControl: gpc },
    location: { hostname, search: query, hash: "" },
    localStorage: {
      getItem: () => JSON.stringify({ choice, expires: Date.now() + 10000 }),
      setItem() {},
    },
  });
  return {
    window, network,
    choose: value => setChoice({ target: { dataset: { metaChoice: value } } }),
    events: () => JSON.parse(JSON.stringify(window.fbq?.queue || [])).filter(args => args[0] === "trackSingle"),
  };
}

test("vehicle view waits for consent and uses the catalog ID once", () => {
  const visitResult = visit({ vehicle: "27", query: "?id=27" });
  assert.deepEqual(visitResult.network, []);
  visitResult.window.moMetaTestDriveSaved();
  assert.deepEqual(visitResult.events(), []);
  visitResult.choose("allow");
  visitResult.choose("allow");
  assert.deepEqual(visitResult.events(), [
    ["trackSingle", "2080625555971934", "ViewContent", {
      content_ids: ["27"], content_type: "vehicle", currency: "CAD",
    }],
  ]);
});

test("successful bookings only send the fixed event name, even if given personal data", () => {
  const visitResult = visit({ choice: "allow", query: "?booking=1&vehicle=27" });
  visitResult.window.moMetaTestDriveSaved({ phone: "private", email: "private" });
  assert.deepEqual(visitResult.events(), [
    ["trackSingle", "2080625555971934", "Lead", { content_name: "Test drive request" }],
  ]);
  visitResult.choose("deny");
  visitResult.window.moMetaTestDriveSaved();
  assert.equal(visitResult.events().length, 1);
});

test("test hosts, unknown query values and Global Privacy Control block the Pixel", () => {
  for (const blocked of [{ hostname: "localhost" }, { query: "?email=private" }, { gpc: true }]) {
    const visitResult = visit({ choice: "allow", vehicle: "27", ...blocked });
    visitResult.window.moMetaTestDriveSaved?.();
    assert.deepEqual(visitResult.network, []);
  }
});

test("campaign links support consented vehicle views and saved requests", () => {
  const query = "?utm_source=facebook&utm_medium=paid_social&utm_campaign=Winter+Sale&utm_id=42&utm_content=ad-1&utm_term=feed";
  const page = visit({ choice: "allow", vehicle: "27", query });
  page.window.moMetaTestDriveSaved();
  assert.deepEqual(page.events().map(event => event[2]), ["ViewContent", "Lead"]);
  for (const suffix of ["&utm_term=private@example.com", "&email=private"]) {
    assert.deepEqual(visit({ choice: "allow", vehicle: "27", query: query + suffix }).network, []);
  }
});
