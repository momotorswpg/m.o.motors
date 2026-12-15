const test = require("node:test");
const assert = require("node:assert/strict");
const { facebookFeed } = require("../facebook-feed");
const handler = require("../api/inventory-pages");
const v = {
  id: 42, Make: "Ford", Model: "Escape", Year: 2016, Mileage: 0, Price: 8900,
  Status: "Available", VIN: "1ABCDE23456789012", BodyStyle: "SUV", ExteriorColor: "Gray",
  vehicle_images: [{image_url:"https://example.org/a.jpg"}, {image_url:"https://example.org/b.jpg"}]
};
const feed = (...cars) => facebookFeed(cars, "https://www.momotors.ca");

test("only available vehicles, including when the last one sells", () => {
  for (const Status of ["Sold","Pending","Coming Soon","Draft","",null]) {
    assert.equal(feed({...v, Status}).csv.trim().split("\n").length, 1);
  }
  assert.match(feed(v).csv, /vehicle.html\?id=42/);
});
test("changes in price and photo order flow through, CSV escapes dealer text", () => {
  const {csv} = feed({...v, Price: 999.5, Trim:'X, "A"\nB', vehicle_images:v.vehicle_images.slice().reverse()});
  assert.match(csv, /999.50 CAD/);
  assert.match(csv, /X, ""A"" B/);
  assert.ok(csv.indexOf("b.jpg") < csv.indexOf("a.jpg"));
  assert.equal(csv.trim().split("\n").length, 2);
});
test("excludes incomplete records and ignores non-public fields", () => {
  for (const key of ["Price","Mileage","VIN","ExteriorColor","BodyStyle","vehicle_images","Year","Model","Make"]) {
    assert.equal(feed({...v,[key]:null}).skipped.length, 1);
  }
  assert.doesNotMatch(feed({...v,Notes:"private",Cost:"private"}).csv,/private/);
});
test("Meta CSV uses KM with the original odometer value", () => {
  assert.match(feed({...v, Mileage: 156115}).csv, /"156115","KM"/);
});
test("Meta CSV includes an abbreviated mileage display label", () => {
  assert.match(feed({...v, Mileage: 156115}).csv, /156,115 KM/);
});
test("Meta CSV includes a currency-symbol-only display price label", () => {
  assert.match(feed({...v, Price: 13980}).csv, /\$13,980/);
});
test("verified colour applies only when missing", () => {
  const car = {...v,VIN:"1FMCU03789KC08649",ExteriorColor:null};
  assert.match(feed(car).csv, /Gray/);
  assert.doesNotMatch(feed({...car,ExteriorColor:"Silver"}).csv,/Gray/);
});
test("database errors after a partial page never publish a truncated feed", async t => {
  t.mock.method(console,"error",()=>{});
  t.mock.method(global,"fetch",async url => url.searchParams.has("id") ?
    new Response("unavailable",{status:500}) : Response.json([v]));
  const res = { setHeader(){},status(n){this.code=n;return this},send(body){this.body=body} };
  await handler({query:{view:"facebook"}},res);
  assert.equal(res.code,503);
  assert.doesNotMatch(res.body,/vehicle_id/);
});
