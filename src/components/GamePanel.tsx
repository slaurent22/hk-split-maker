import type { ReactNode } from "react";
import { lazy, Suspense } from "react";
import Footer from "./Footer";
import Instructions from "./Instructions";
import Loader from "./Loader";

const SplitMaker = lazy(() => import("./SplitMaker"));

export default function GamePanel(): ReactNode {
  return (
    <>
      <Instructions />
      <Suspense fallback={<Loader />}>
        <SplitMaker />
        <Footer />
      </Suspense>
    </>
  );
}
