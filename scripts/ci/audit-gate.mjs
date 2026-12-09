// Fail on high/critical production advisories unless an exact, reviewed exception exists.
import { readFileSync } from "node:fs";

const input = process.argv[2];
if (!input) { console.error("Usage: node scripts/ci/audit-gate.mjs <npm-audit.json>"); process.exit(2); }
const audit = JSON.parse(readFileSync(input, "utf8"));
const exceptions = JSON.parse(readFileSync(new URL("../../.github/audit-exceptions.json", import.meta.url), "utf8")).exceptions ?? [];
const today = new Date().toISOString().slice(0, 10);
const exceptionMap = new Map(exceptions.map(item => [`${item.package}|${item.advisory}`, item]));
const findings = [];
for (const [name, vulnerability] of Object.entries(audit.vulnerabilities ?? {})) {
  for (const advisory of vulnerability.via ?? []) {
    if (typeof advisory !== "object" || !["high", "critical"].includes(advisory.severity)) continue;
    const id = String(advisory.url ?? "").split("/").pop() || String(advisory.source);
    findings.push({ name, id, severity: advisory.severity, title: advisory.title });
  }
}
const blocked = findings.filter(item => {
  const exception = exceptionMap.get(`${item.name}|${item.id}`);
  return !exception || !exception.reason?.trim() || !exception.reviewBy || exception.reviewBy < today;
});
const expired = exceptions.filter(item => !item.reviewBy || item.reviewBy < today);
if (expired.length) console.error("Expired or undated audit exceptions:", expired);
if (blocked.length) { console.error("Unreviewed high/critical production advisories:", blocked); process.exit(1); }
console.log(`Audit gate passed: ${findings.length} high/critical finding(s), all explicitly reviewed.`);
