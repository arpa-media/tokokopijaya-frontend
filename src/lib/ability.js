export function can(permissions, ability) {
  if (!ability) return true;
  if (!Array.isArray(permissions)) return false;

  // wildcard support (optional, in case admin token uses '*')
  if (permissions.includes("*")) return true;

  return permissions.includes(ability);
}
