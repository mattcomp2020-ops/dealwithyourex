// Checks the redaction rules with synthetic values only. Run: node scripts/test-redact.mts
import assert from "node:assert/strict";
import { redactValue } from "../src/lib/redact.ts";

const cases: [string, string, (r: ReturnType<typeof redactValue>) => void][] = [
  ["Policy number", "PAC-4471-90321", (r) => assert.equal(r.value, "•••• 0321")],
  ["VIN", "1HGCM82633A004352", (r) => assert.equal(r.value, "•••• 4352")],
  ["Vehicle", "2019 Honda Accord 1HGCM82633A004352", (r) => assert.equal(r.value, "2019 Honda Accord •••• 4352")],
  ["Notes", "SSN 078-05-1120 on file", (r) => { assert.match(r.value, /SSN not stored/); assert.deepEqual(r.withheld, ["ssn"]); }],
  ["SSN", "078-05-1120", (r) => assert.equal(r.value, "[not stored]")],
  ["Paid with", "Visa 4111 1111 1111 1111", (r) => { assert.match(r.value, /card number not stored/); assert.ok(r.withheld.includes("payment_card_number")); }],
  ["Card number", "4111111111111111", (r) => assert.equal(r.value, "[not stored]")],
  ["Insurer", "Example Mutual Insurance", (r) => { assert.equal(r.value, "Example Mutual Insurance"); assert.equal(r.masked, false); }],
  ["Effective date", "01/15/2026", (r) => assert.equal(r.value, "01/15/2026")],
  ["Amount due", "$142.18", (r) => assert.equal(r.value, "$142.18")],
  ["Customer service", "1-800-555-0199", (r) => assert.equal(r.value, "1-800-555-0199")],
  ["Reference", "Order 5551234567890", (r) => assert.equal(r.value, "Order •••• 7890")],
  ["Account number", "88213", (r) => assert.equal(r.value, "•••• 8213")],
];
for (const [label, value, check] of cases) {
  const r = redactValue(label, value);
  check(r);
  console.log(`ok  ${label.padEnd(17)} ${JSON.stringify(value).padEnd(40)} → ${r.value}`);
}
console.log(`${cases.length} redaction checks passed`);
