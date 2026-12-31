import type { AsyncZippable } from "fflate";
import { zip } from "fflate";

export default function zipAsync(
  zippable: AsyncZippable,
): Promise<Uint8Array<ArrayBuffer>> {
  return new Promise((resolve, reject) => {
    zip(zippable, (error, data) => {
      if (error) {
        reject(error);
      } else {
        resolve(data);
      }
    });
  });
}
