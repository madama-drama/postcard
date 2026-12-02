import { useEffect, useState } from "react";
import "./App.css";
import { ProgressScale } from "./components/ProgressScale";
import { WishBlock } from "./components/WishBlock";
import { texts } from "./components/mock";

export const App = () => {
  const content = texts.map((elem) => (
    <WishBlock
      header={elem.header}
      message={elem.message}
      hasButton={elem.hasButton}
    />
  ));

  const [scrollY, setScrollY] = useState(
    document.documentElement.scrollHeight,
  );

  useEffect(() => {
    document.addEventListener("scroll", () => {
      setScrollY(window.scrollY);
    });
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
