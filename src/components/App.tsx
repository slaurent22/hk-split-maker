import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import { useCurrentGame } from "../hooks";
import type { Game } from "../lib/game-param";
import AlertBanner from "./AlertBanner";
import GamePanel from "./GamePanel";
import Header from "./Header";

const GAMES: Array<{ id: Game; label: string }> = [
  { id: "hollowknight", label: "Hollow Knight" },
  { id: "silksong", label: "Silksong" },
];

export default function App(): ReactNode {
  const currentGame = useCurrentGame();
  const selectedIndex = Math.max(
    0,
    GAMES.findIndex((g) => g.id === currentGame),
  );

  const [searchParams, setSearchParams] = useSearchParams();

  const switchGame = (game: Game): void => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("game", game);
    newParams.delete("builtin");
    newParams.delete("config");
    setSearchParams(newParams, { replace: true });
  };

  const onTabSelect = (index: number): void => {
    switchGame(GAMES[index].id);
  };

  return (
    <div id="app">
      <AlertBanner />
      <Header />
      <Tabs
        focusTabOnClick={false}
        onSelect={onTabSelect}
        selectedIndex={selectedIndex}
      >
        <TabList>
          {GAMES.map((g) => (
            <Tab key={g.id}>{g.label}</Tab>
          ))}
        </TabList>
        {GAMES.map((g) => (
          <TabPanel key={g.id}>
            <GamePanel />
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}
