import type { FC, RefObject } from "react";
import s from './WishBlock.module.css';

type TWishBlockProps = {
  header: string;
  message: string;
  hasButton: boolean;
  /** Turn the text into dust while scrolling. */
  dissolvable?: boolean;
  onButtonClick?: () => void;
  textRef?: RefObject<HTMLDivElement | null>
};

export const WishBlock: FC<TWishBlockProps> = (props) => {
  const {
    header,
    message,
    hasButton = false,
    dissolvable = true,
    onButtonClick,
    textRef,
  } = props;
  const dust = dissolvable ? { "data-dust": "" } : {};

  return (
      <div className={s.content}>
        <h1
          className={s.header}
          {...dust}
          ref={textRef}
          dangerouslySetInnerHTML={{ __html: header }}
        ></h1>
        <p
          className={s.message}
          {...dust}
          dangerouslySetInnerHTML={{ __html: message }}
        ></p>
        {hasButton ? (
          <button onClick={onButtonClick} className={s.restartButton}>
            Рассыпать еще раз
          </button>
        ) : null}
      </div>
  );
};
