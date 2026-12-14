const sites = [
  ["CONCORD AI", "https://dvoltty.github.io/concord-ai-by-dima/"],
  ["DIMA ONE", "https://dvoltty.github.io/dimaone/"],
  ["ATLAS", "https://dvoltty.github.io/Atlas/"],
  ["De Immaculate Model Academy", "https://dvoltty.github.io/-DE-Immaculate-Model-Academy/"],
  ["DIMA TREES", "https://dvoltty.github.io/dimatr.ee/"],
  ["DIMA CAMPUS", "https://dvoltty.github.io/DIMA-CAMPUS-/"],
  ["RIPPLE", "https://dvoltty.github.io/ripple-by-dima/"],
  ["DIMA REGISTER", "https://dvoltty.github.io/dima-register/"],
  ["DIMA GROOM", "https://dvoltty.github.io/dima-groom/"],
  ["DIMA PAY", "https://dvoltty.github.io/dimapay/"],
  ["DIMA MAIL", "https://dvoltty.github.io/dimamail/"]
];
let failed = 0;
for (const [name, url] of sites) {
  try {
    const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(25000) });
    const html = await response.text();
    const branded = /DE IMMACULATE MODEL ACADEMY/i.test(html);
    const ok = response.ok && branded;
    console.log((ok ? "PASS" : "FAIL") + " " + name + " HTTP " + response.status + " DIMA expansion: " + (branded ? "present" : "missing") + " — " + url);
    if (!ok) failed++;
  } catch (error) {
    console.log("FAIL " + name + " — " + String(error));
    failed++;
  }
}
if (failed) process.exit(1);
console.log("PASS: all DIMA platform homepages display the official expansion.");
