/** "0 flowers left", "1 flower left", "12 flowers left". */
export function flowerLabel(count: number): string {
  return `${count} ${count === 1 ? "flower" : "flowers"} left`;
}

/** One counter per grave: the user and repo combination, case-insensitive.
 *  "|" is always percent-encoded inside the parts, so it can't be confused. */
export function flowerKey(login: string, repo: string): string {
  return `${encodeURIComponent(login.toLowerCase())}|${encodeURIComponent(repo.toLowerCase())}`;
}
