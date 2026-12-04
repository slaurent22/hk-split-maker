async function fetchAsArrayBuffer(imageUrl: string): Promise<ArrayBuffer> {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`ERROR ${response.status}: ${response.statusText}`);
  }
  return response.arrayBuffer();
}

const LIVESPLIT_FORMAT_HEADER =
  "AAEAAAD/////AQAAAAAAAAAMAgAAAFFTeXN0ZW0uRHJhd2luZywgVmVyc2lvbj00LjAuMC4wLCBDdWx0dXJlPW5ldXRyYWwsIFB1YmxpY0tleVRva2VuPWIwM2Y1ZjdmMTFkNTBhM2EFAQAAABVTeXN0ZW0uRHJhd2luZy5CaXRtYXABAAAABERhdGEHAgIAAAAJAwAAAA8DAAAAOw8A";

function prependByteSeparator(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length + 2);
  out[0] = 0;
  out[1] = 2;
  out.set(bytes, 2);
  return out;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function createLiveSplitIconData(
  imageUrl: string,
): Promise<string> {
  const imageBuffer = await fetchAsArrayBuffer(imageUrl);
  const imageBytes = prependByteSeparator(new Uint8Array(imageBuffer));
  const imageBase64 = toBase64(imageBytes);
  return `${LIVESPLIT_FORMAT_HEADER}${imageBase64}`;
}
