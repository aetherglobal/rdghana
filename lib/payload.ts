import "server-only";

import config from "@payload-config";
import { getPayload, type Payload } from "payload";

/** `getPayload` caches the instance itself and retries after a failed connection. */
export function getPayloadClient(): Promise<Payload> {
  return getPayload({ config });
}
