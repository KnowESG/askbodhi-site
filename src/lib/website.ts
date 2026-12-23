/** Accepts "uwbedrijf.nl", "www.uwbedrijf.nl/pagina" and full http(s) addresses. */
const WEBSITE_PATTERN = /^(https?:\/\/)?([^\s/.@:]+\.)+[^\s/.@:\d]{2,}(:\d+)?([/?#]\S*)?$/i;

export function isWebsite(value: string): boolean {
  return value.length <= 200 && WEBSITE_PATTERN.test(value.trim());
}

const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

/** Same rule as the server, so nobody reaches the end with an address we would refuse. */
export function isEmailAddress(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value.trim());
}

/** "https://www.uwbedrijf.nl/pagina" becomes "uwbedrijf.nl". */
export function displayDomain(value: string): string {
  return value.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#]/)[0];
}
