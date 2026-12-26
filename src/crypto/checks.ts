import { sha256 } from '@noble/hashes/sha2.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { bech32, bech32m, createBase58check } from '@scure/base';

export function decodeChecked(address: string) {
  try {
    return createBase58check(sha256).decode(address);
  } catch {
    return null;
  }
}

export function verifyEip55Checksum(address: string) {
  const body = address.slice(2);
  const hash = bytesToHex(keccak_256(utf8ToBytes(body.toLowerCase())));
  return [...body].every(
    (char, i) =>
      char === (parseInt(hash.charAt(i), 16) >= 8 ? char.toUpperCase() : char.toLowerCase()),
  );
}

export function verifyBtcSegwit(address: string) {
  if (!/^bc1/i.test(address) || address.length > 90) return false;
  try {
    const codec = address[3]?.toLowerCase() === 'q' ? bech32 : bech32m;
    const decoded = codec.decodeUnsafe(address);
    if (!decoded) return false;
    const { prefix, words } = decoded;
    const [version, ...data] = words;
    if (prefix !== 'bc' || version === undefined) return false;
    const length = codec.fromWords(data).length;
    return version === 0
      ? length === 20 || length === 32
      : version <= 16 && length >= 2 && length <= 40;
  } catch {
    return false;
  }
}
