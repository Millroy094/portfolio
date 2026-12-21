"use client";

import { useSyncExternalStore } from "react";

const SIGNED_IN_COOKIE = "pf_signed_in";

function readSignedIn(): boolean {
  return document.cookie.split("; ").some((cookie) => cookie === `${SIGNED_IN_COOKIE}=1`);
}

const noopSubscribe = () => () => {};

export function useSignedIn(): boolean {
  return useSyncExternalStore(noopSubscribe, readSignedIn, () => false);
}
