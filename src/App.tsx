import { useEffect, useState } from "react";
import "./App.css";
import { ProgressScale } from "./components/ProgressScale";
import { WishBlock } from "./components/WishBlock";
import { texts } from "./components/mock";
import { useThanosDust } from "./components/dust/useThanosDust";
import { useOneWayScroll } from "./components/dust/useOneWayScroll";

export const App = () => {
  const resetDust = useThanosDust();
  const resetScroll = useOneWayScroll();

  const restart = () => {
    resetScroll();
    resetDust();
  };

  const content = texts.map((elem, index) => (
    <WishBlock
      key={index}
      header={elem.header}
      message={elem.message}
      hasButton={elem.hasButton}
      // The last block (with the button) stays whole as the finale.
      dissolvable={index < texts.length - 1}
      onButtonClick={restart}
    />
  ));

  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    document.addEventListener("scroll", onScroll);
    return () => document.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="content">
      {content}

      <div className="progressScaleLayout">
        <ProgressScale scrollY={scrollY} />
      </div>
    </div>
  );
};
