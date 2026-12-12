import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import hollowKnight from "../asset/image/hollowknight.png";
import silksong from "../asset/image/silksong.png";
import { useCurrentGame } from "../hooks";
import type { Game } from "../lib/game-param.ts";
import Footer from "./Footer";
import RadioCardGroup from "./RadioCardGroup.tsx";
import SplitMaker from "./SplitMaker";

const GAMES: Array<{ value: Game; label: string; imageSrc: string }> = [
  {
    imageSrc: hollowKnight,
    label: "Hollow Knight",
    value: "hollowknight",
  },
  {
    imageSrc: silksong,
    label: "Silksong",
    value: "silksong",
  },
];

export default function GamePanel(): ReactNode {
  const currentGame = useCurrentGame();

  const [searchParams, setSearchParams] = useSearchParams();

  const switchGame = (game: string): void => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("game", game);
    newParams.delete("builtin");
    newParams.delete("config");
    setSearchParams(newParams, { replace: true });
  };

  return (
    <>
      <RadioCardGroup
        legend="Select game"
        name="game"
        onChange={switchGame}
        options={GAMES}
        value={currentGame}
      />
      <SplitMaker />
      <Footer />
    </>
  );
}
