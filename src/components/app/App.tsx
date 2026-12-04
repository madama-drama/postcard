import { useEffect, useRef, useState } from "react";
import "./App.css";
import { ProgressScale } from "../progressScale/ProgressScale";
import { WishBlock } from "../wishBlock/WishBlock";
import { texts } from "../mock";
import { useThanosDust } from "../dust/useThanosDust";


export const App = () => {
  const thanosDustFrontRef = useRef<HTMLDivElement>(null)
  const [resetDust, FRONT] = useThanosDust(thanosDustFrontRef);
  const [scrollY, setScrollY] = useState(0);
  const [minCountDestroy, setMinCountDestroy] = useState(100);

  const updateDestroy = (count: number)=>{
    setMinCountDestroy(count)
  }

  const restart = () => {
    const audio = new Audio('src/assets/audio/morty.mp3')

    audio.play()
    window.scrollTo(0, 0);
    updateDestroy(100);
    setScrollY(0);
    resetDust();
  };

  const content = texts.map((elem, index) => (
    <WishBlock
      key={index}
      textRef={index === 0 ? thanosDustFrontRef : undefined}
      header={elem.header}
      message={elem.message}
      hasButton={elem.hasButton}
      // The last block (with the button) stays whole as the finale.
      dissolvable={index < texts.length - 1}
      onButtonClick={restart}
    />
  ));

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    document.addEventListener("scroll", onScroll);
    return () => document.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="content">
      {/* @ts-expect-error сколько лет прошло */}
      <div className="FRONT" style={{ "--FRONT": `${FRONT * 100}vh` }}></div>
      {content}

      <div className="progressScaleLayout">
        <ProgressScale
          scrollY={scrollY}
          minCountDestroy={minCountDestroy}
          updateMinCountDestroy={updateDestroy}
        />
      </div>
    </div>
  );
};
