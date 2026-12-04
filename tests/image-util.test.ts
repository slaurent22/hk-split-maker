import type { Mock } from "vitest";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createLiveSplitIconData } from "../src/lib/image-util";

const LIVESPLIT_FORMAT_HEADER =
  "AAEAAAD/////AQAAAAAAAAAMAgAAAFFTeXN0ZW0uRHJhd2luZywgVmVyc2lvbj00LjAuMC4wLCBDdWx0dXJlPW5ldXRyYWwsIFB1YmxpY0tleVRva2VuPWIwM2Y1ZjdmMTFkNTBhM2EFAQAAABVTeXN0ZW0uRHJhd2luZy5CaXRtYXABAAAABERhdGEHAgIAAAAJAwAAAA8DAAAAOw8A";

function mockFetchWith(response: Response): Mock {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function expectedBase64(bytes: Array<number> | Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

describe("createLiveSplitIconData", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  test("returns the format header followed by base64 of [0, 2, ...imageBytes]", async () => {
    mockFetchWith(new Response(new Uint8Array([1, 2, 3])));

    const result = await createLiveSplitIconData(
      "https://example.com/icon.png",
    );

    // [0, 2, 1, 2, 3] -> "AAIBAgM="
    expect(result).toStrictEqual(`${LIVESPLIT_FORMAT_HEADER}AAIBAgM=`);
  });

  test("prepends bytes 0 then 2 (in that order) to the image data", async () => {
    const imageBytes = new Uint8Array([10, 20, 30, 40]);
    mockFetchWith(new Response(imageBytes));

    const result = await createLiveSplitIconData(
      "https://example.com/icon.png",
    );

    const payload = result.slice(LIVESPLIT_FORMAT_HEADER.length);
    expect(payload).toStrictEqual(expectedBase64([0, 2, 10, 20, 30, 40]));
  });

  test("handles an empty image body", async () => {
    mockFetchWith(new Response(new Uint8Array([])));

    const result = await createLiveSplitIconData(
      "https://example.com/empty.png",
    );

    // [0, 2] -> "AAI="
    expect(result).toStrictEqual(`${LIVESPLIT_FORMAT_HEADER}AAI=`);
  });

  test("preserves all byte values from 0 to 255", async () => {
    const allBytes = Uint8Array.from({ length: 256 }, (_, i) => i);
    mockFetchWith(new Response(allBytes));

    const result = await createLiveSplitIconData(
      "https://example.com/icon.png",
    );

    const payload = result.slice(LIVESPLIT_FORMAT_HEADER.length);
    expect(payload).toStrictEqual(expectedBase64([0, 2, ...allBytes]));
  });

  test("handles a moderately sized image (50,000 bytes)", async () => {
    const bytes = Uint8Array.from({ length: 50_000 }, (_, i) => i % 256);
    mockFetchWith(new Response(bytes));

    const result = await createLiveSplitIconData(
      "https://example.com/icon.png",
    );

    const payload = result.slice(LIVESPLIT_FORMAT_HEADER.length);
    expect(payload).toStrictEqual(
      expectedBase64(new Uint8Array([0, 2, ...bytes])),
    );
  });

  test("fetches the provided URL", async () => {
    const fetchSpy = mockFetchWith(new Response(new Uint8Array([1])));

    await createLiveSplitIconData("https://example.com/some/icon.png");

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toStrictEqual(
      "https://example.com/some/icon.png",
    );
  });

  test("sends a Content-Type: text/xml request header (current behavior)", async () => {
    const fetchSpy = mockFetchWith(new Response(new Uint8Array([1])));

    await createLiveSplitIconData("https://example.com/icon.png");

    const init = fetchSpy.mock.calls[0][1] as RequestInit;
    const headers = init.headers as Headers;
    expect(headers.get("Content-Type")).toStrictEqual("text/xml");
  });

  test("throws with status and statusText when the response is not ok", async () => {
    mockFetchWith(new Response(null, { status: 404, statusText: "Not Found" }));

    await expect(
      createLiveSplitIconData("https://example.com/missing.png"),
    ).rejects.toStrictEqual(new Error("ERROR 404: Not Found"));
  });

  test("throws on a 500 response", async () => {
    mockFetchWith(
      new Response(null, { status: 500, statusText: "Internal Server Error" }),
    );

    await expect(
      createLiveSplitIconData("https://example.com/icon.png"),
    ).rejects.toStrictEqual(new Error("ERROR 500: Internal Server Error"));
  });

  test("propagates network errors from fetch", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await expect(
      createLiveSplitIconData("https://example.com/icon.png"),
    ).rejects.toStrictEqual(new TypeError("Failed to fetch"));
  });

  test("does not validate that the response is actually an image (current behavior)", async () => {
    const html = new TextEncoder().encode("<html>oops</html>");
    mockFetchWith(
      new Response(html, { headers: { "Content-Type": "text/html" } }),
    );

    const result = await createLiveSplitIconData(
      "https://example.com/icon.png",
    );

    const payload = result.slice(LIVESPLIT_FORMAT_HEADER.length);
    expect(payload).toStrictEqual(expectedBase64([0, 2, ...html]));
  });

  // KNOWN BUG: toBase64 spreads the whole array into String.fromCharCode, which
  // overflows the engine's max argument count on large inputs. Once you fix it,
  // this test will fail; replace it with an assertion that the large image
  // encodes correctly (same pattern as the 50,000-byte test above).
  test("throws RangeError on very large images (current behavior, known bug)", async () => {
    const bytes = new Uint8Array(2_000_000).fill(7);
    mockFetchWith(new Response(bytes));

    await expect(
      createLiveSplitIconData("https://example.com/huge.png"),
    ).rejects.toBeInstanceOf(RangeError);
  });
});
