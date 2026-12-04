import { useEffect, useRef } from "react";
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

  const countDestroy = percentcentDestroy(props);

  useEffect(() => {
    const scrollEvent = () => {
      progressRef.current!.style.transform = `scaleX(${countDestroy / 100})`;
    };

    window.addEventListener("scroll", scrollEvent);

    return () => {
      window.removeEventListener("scroll", scrollEvent);
    };
  }, [countDestroy]);

  return (
    <div className={s.content}>
      <div className={s.progressBar}>
        <div className={s.progressBarValue} ref={progressRef}></div>
      </div>
      <p
        className={s.text}
        dangerouslySetInnerHTML={{
          __html: `Сайт цел на ${countDestroy}%`,
        }}
      ></p>
    </div>
  );
};
