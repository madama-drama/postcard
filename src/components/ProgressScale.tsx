import { useRef } from "react";
import s from "./ProgressScale.module.css";

type TProgressScaleProps = {
  scrollY: number;
};

export const ProgressScale = (props: TProgressScaleProps) => {
  const { scrollY } = props;
  const progressRef = useRef<HTMLDivElement>(null);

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

  return (
    <div className={s.content}>
      <div className={s.progressBar} ref={progressRef}>
        <div className={s.progressBarValue}></div>
      </div>
      <p
        className={s.text}
        dangerouslySetInnerHTML={{ __html: `Сайт цел на ${count}%` }}
      ></p>
    </div>
  );
};
