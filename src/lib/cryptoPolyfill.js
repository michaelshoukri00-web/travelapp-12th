import * as ExpoCrypto from "expo-crypto";

function normalizeAlgorithm(algorithm) {
  if (typeof algorithm === "string") {
    return algorithm;
  }

  return algorithm?.name;
}

if (!globalThis.crypto) {
  globalThis.crypto = {};
}

if (!globalThis.crypto.getRandomValues) {
  globalThis.crypto.getRandomValues = (typedArray) => ExpoCrypto.getRandomValues(typedArray);
}

if (!globalThis.crypto.randomUUID && ExpoCrypto.randomUUID) {
  globalThis.crypto.randomUUID = () => ExpoCrypto.randomUUID();
}

if (!globalThis.crypto.subtle) {
  globalThis.crypto.subtle = {
    async digest(algorithm, data) {
      const algorithmName = normalizeAlgorithm(algorithm);

      if (algorithmName !== ExpoCrypto.CryptoDigestAlgorithm.SHA256) {
        throw new Error(`Unsupported crypto digest algorithm: ${algorithmName}`);
      }

      return ExpoCrypto.digest(ExpoCrypto.CryptoDigestAlgorithm.SHA256, data);
    }
  };
}
