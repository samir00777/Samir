/** UK postcode rules and coverage list from PassDrive (src/lib/postcode.ts, src/data/areas.ts). */
const POSTCODE = /^(GIR\s?0AA|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2})$/i;
const OUTWARD = /^[A-Z]{1,2}\d[A-Z\d]?$/;

export interface Region {
  name: string;
  codes: string[];
  testCentres: string;
}

const REGIONS: Region[] = [
  {
    name: "Central & West London",
    codes: ["SW1A", "SW1Y", "SW1E", "SW1H", "W1K", "W1J", "W2", "NW1"],
    testCentres: "Hendon, Mill Hill, Acton",
  },
  {
    name: "South West London & Surrey",
    codes: ["KT1", "KT2", "KT3", "TW9", "TW10", "SW15", "SW14", "SM1"],
    testCentres: "Tolworth, Isleworth, Morden",
  },
  {
    name: "South East London & Kent Borders",
    codes: ["SE10", "SE3", "SE13", "BR1", "BR2", "DA1"],
    testCentres: "Hither Green, Sidcup, Bromley",
  },
  {
    name: "East & North London",
    codes: ["E14", "E1", "E2", "N1", "N4", "EC1", "EC2"],
    testCentres: "Goodmayes, Wanstead, Wood Green",
  },
];

const byCode = new Map(
  REGIONS.flatMap((region) => region.codes.map((code) => [code, region] as const)),
);

export const isPostcode = (text: string) => POSTCODE.test(text.trim());

/** The first half of a postcode names the area: "SW1A 1AA" is in SW1A. */
function outwardCode(text: string): string {
  const joined = text.toUpperCase().replace(/\s+/g, "");
  return POSTCODE.test(joined) ? joined.slice(0, -3) : joined;
}

/** Takes a whole postcode or its first half. Null means that it is neither. */
export function checkCoverage(text: string): { code: string; region?: Region } | null {
  const code = outwardCode(text);
  return OUTWARD.test(code) ? { code, region: byCode.get(code) } : null;
}
