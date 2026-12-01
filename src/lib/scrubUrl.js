// Share links, invites and password resets put a bearer token in the URL.
// Anything that leaves the server (error reports) gets them masked first.
const TOKEN_PATH =
  /\/(assistant-invite|fees-session|group-invite|session-invite|player|queue|invites)\/[^/?#]+/g;
const TOKEN_QUERY = /([?&]token=)[^&#]*/gi;

export function scrubUrl(url) {
  if (typeof url !== "string") return url;
  return url.replace(TOKEN_PATH, "/$1/:token").replace(TOKEN_QUERY, "$1[redacted]");
}
