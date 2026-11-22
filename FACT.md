# Fact for checking

Claim (README "What stands out"): Since 1966, only one in five Atlantic named storms became a major hurricane (Category 3 or higher): 160 of 793, or 20.2%. Yet those 160 storms produced 58.8% of all the accumulated cyclone energy of 1966-2025.

Definitions: named storm = `peak_status` in HU, TS, SS; major = `peak_category` 3 or more; ACE = sum of `storms.ace`; years 1966-2025 inclusive by `year`.

Numbers: named storms 793; major hurricanes 160; 160/793 = 20.2%; ACE of major hurricanes / ACE of all named storms = 58.8%.

Recompute from the CSV:

```sh
node -e 'const r=require("fs").readFileSync("data/storms.csv","utf8").trim().split("\n").slice(1).map(l=>l.split(",")).filter(r=>+r[2]>=1966&&+r[2]<=2025&&["HU","TS","SS"].includes(r[7]));const m=r.filter(r=>+r[8]>=3);const s=a=>a.reduce((t,r)=>t+ +r[9],0);console.log(r.length,m.length,(100*m.length/r.length).toFixed(1),(100*s(m)/s(r)).toFixed(1))'
```

Expected output: `793 160 20.2 58.8`

Other README numbers (records, averages, ACE comparison) can be checked the same way against `data/seasons.csv`.
