"use client";

import { SystemLoader } from "@/components/ui/SystemLoader";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ReactNode,
  Suspense,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const LoadingContext = createContext({
  isLoading: false,
  startLoading: () => {},
  stopLoading: () => {},
});

export const useGlobalLoading = () => useContext(LoadingContext);

function LoadingProviderContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");

      if (
        anchor &&
        anchor.href &&
        anchor.href.startsWith(window.location.origin) &&
        !anchor.hasAttribute("download") &&
        anchor.target !== "_blank" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey
      ) {
        const url = new URL(anchor.href);
        if (
          url.pathname !== window.location.pathname ||
          url.search !== window.location.search
        ) {
          setIsLoading(true);
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        startLoading: () => setIsLoading(true),
        stopLoading: () => setIsLoading(false),
      }}
    >
      <SystemLoader isLoading={isLoading} />
      {children}
    </LoadingContext.Provider>
  );
}

export default function GlobalLoadingProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense>
      <LoadingProviderContent>{children}</LoadingProviderContent>
    </Suspense>
  );
}
