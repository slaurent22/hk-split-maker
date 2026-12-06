import type { ReactNode } from "react";
import Footer from "./Footer";
import Instructions from "./Instructions";
import SplitMaker from "./SplitMaker";

export default function GamePanel(): ReactNode {
  return (
    <>
      <Instructions />
      <SplitMaker />
      <Footer />
    </>
  );
}
