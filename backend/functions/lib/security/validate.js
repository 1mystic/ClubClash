export function requireString(v, field, minLen = 1) {
    if (typeof v !== 'string')
        throw new Error(`${field}_MUST_BE_STRING`);
    const s = v.trim();
    if (s.length < minLen)
        throw new Error(`${field}_TOO_SHORT`);
    return s;
}
export function requireInt(v, field, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER) {
    if (typeof v !== 'number' || !Number.isInteger(v))
        throw new Error(`${field}_MUST_BE_INT`);
    if (v < min)
        throw new Error(`${field}_TOO_SMALL`);
    if (v > max)
        throw new Error(`${field}_TOO_LARGE`);
    return v;
}
