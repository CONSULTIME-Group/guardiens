import { Suspense } from "react";
import { useShellMode } from "@/components/layout/useShellMode";
import VisitorSitterSearch from "@/components/search/VisitorSitterSearch";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

const SearchOwner = lazyWithRetry(() => import("@/components/search/SearchOwner"), "SearchOwner");

/** Lot RCH14 : la recherche complète est réservée aux membres, un visiteur voit six profils. */
const SitterSearch = () => (useShellMode() === "app" ? <Suspense fallback={null}><SearchOwner /></Suspense> : <VisitorSitterSearch />);

export default SitterSearch;
