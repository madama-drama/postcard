import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ProgressScale } from "../progressScale/ProgressScale";
import { WishBlock } from "../wishBlock/WishBlock";
import { texts } from "../../lib/mock";
import { useThanosDust } from "../../lib/dust/useThanosDust";

import { Modal } from "../modalInvite/ModalInvite";
import { useBodyScrollLock } from "../../lib/useScrollBodyLock";
import mortyAudio from '../../assets/audio/morty.mp3'
import s from "./App.module.css";

export const App = () => {
  const thanosDustFrontRef = useRef<HTMLDivElement>(null);
  const [resetDust] = useThanosDust(thanosDustFrontRef);
  const [scrollY, setScrollY] = useState(0);
  const [minCountDestroy, setMinCountDestroy] = useState(100);
  const [showModal, setShowModal] = useState(true);

  useBodyScrollLock({enabled: showModal})
  const updateDestroy = (count: number) => {
    setMinCountDestroy(count);
  };

  const restart = () => {
    const audio = new Audio(mortyAudio);

    audio.play();
    window.scrollTo(0, 0);
    updateDestroy(100);
    setScrollY(0);
    resetDust();
  };

  const wishBlocks = texts.map((elem, index) => (
    <WishBlock
      key={index}
      textRef={index === 0 ? thanosDustFrontRef : undefined}
      header={elem.header}
      headerMobileSize={elem.headerMobileSize}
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
    <div className={s.content}>
      {/* <div className={s.FRONT} style={{ "--FRONT": `${FRONT * 100}vh` }} /> */}

      <div className={s.content__blocks}>{wishBlocks}</div>

      <div className={s.progressScaleLayout}>
        <ProgressScale
          scrollY={scrollY}
          minCountDestroy={minCountDestroy}
          updateMinCountDestroy={updateDestroy}
        />
      </div>

      {showModal &&
        createPortal(
          <Modal onClose={() => setShowModal(false)} />,
          document.body,
        )}
    </div>
  );
};
