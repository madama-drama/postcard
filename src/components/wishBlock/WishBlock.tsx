import type { FC, RefObject } from "react";
import s from './WishBlock.module.css';
import { useMedia } from "../../lib/useMedia";
import type { WishBlockText } from "../../lib/mock";

type TWishBlockProps = WishBlockText & {  
  /** Turn the text into dust while scrolling. */
  dissolvable?: boolean;
  onButtonClick?: () => void;
  textRef?: RefObject<HTMLDivElement | null>
};

export const WishBlock: FC<TWishBlockProps> = (props) => {
  const {
    header,
    headerMobileSize,
    message,
    hasButton = false,
    dissolvable,
    onButtonClick,
    textRef,
  } = props;
  const isMobile = useMedia('(max-width: 700px)');
  const dust = dissolvable ? { "data-dust": "" } : {};

  const messageFormatted = isMobile
    ? message.replaceAll("<br />", " ")
    : message;

  return (
      <div 
        style={{ "--header-mobile-size": headerMobileSize }}
        className={s.content}
      >
        <h1
          className={s.header}
          {...dust}
          ref={textRef}
          dangerouslySetInnerHTML={{ __html: header }}
        ></h1>
        <p
          className={s.message}
          {...dust}
          dangerouslySetInnerHTML={{ __html: messageFormatted }}
        ></p>
        {hasButton ? (
          <button onClick={onButtonClick} className={s.restartButton}>
            Рассыпать еще раз
          </button>
        ) : null}
      </div>
  );
};
