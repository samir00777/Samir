"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

import { setRecruiterView, useRecruiterView } from "./recruiter-view";

/** The Recruiter view lives on the home page, so switching it on from elsewhere goes there. */
export function useToggleRecruiterView(): [on: boolean, toggle: () => void] {
  const on = useRecruiterView();
  const pathname = usePathname();
  const router = useRouter();

  const toggle = useCallback(() => {
    const isHome = pathname === "/";
    setRecruiterView(!on || !isHome);
    if (!isHome) router.push("/");
  }, [on, pathname, router]);

  return [on && pathname === "/", toggle];
}
