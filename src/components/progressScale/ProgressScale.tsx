import { useEffect, useRef } from "react";

import kneeMp3 from '../../assets/audio/knee.mp3'
import s from "./ProgressScale.module.css";

type TProgressScaleProps = {
  scrollY: number;
  minCountDestroy: number;
  updateMinCountDestroy: (count: number) => void;
};

const percentcentDestroy = (args: TProgressScaleProps) => {
  const { scrollY, minCountDestroy: minCount, updateMinCountDestroy } = args;
  if (scrollY === 0) {
    return minCount;
  }

  const count = Math.max(
    0,
    Math.floor(
      100 *
        (1 -
          scrollY /
            (document.documentElement.scrollHeight -
              document.documentElement.clientHeight)),
    ),
  );

  updateMinCountDestroy(Math.min(count, minCount));

  return minCount;
};

export const ProgressScale = (props: TProgressScaleProps) => {
  const progressRef = useRef<HTMLDivElement>(null);
  const countDestroy = useRef<number>(0);
  // eslint-disable-next-line react-hooks/refs
  countDestroy.current = percentcentDestroy(props);

  useEffect(() => {
    const audio = new Audio(kneeMp3);
    let timer: number | null = null;

    const scrollEvent = () => {
      if (timer) {
        clearTimeout(timer);
      }

      audio.play();
      progressRef.current!.style.transform = `scaleX(${countDestroy.current / 100})`;

      timer = setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
      }, 700);
    };

    window.addEventListener("scroll", scrollEvent);

    return () => {
      window.removeEventListener("scroll", scrollEvent);
    };
  }, []);

  return (
    <div className={s.content}>
      <div className={s.progressBar}>
        <div className={s.progressBarValue} ref={progressRef}></div>
      </div>
      <p
        className={s.text}
        dangerouslySetInnerHTML={{
          // eslint-disable-next-line react-hooks/refs
          __html: `Сайт цел на ${countDestroy.current}%`,
        }}
      ></p>
    </div>
  );
};
