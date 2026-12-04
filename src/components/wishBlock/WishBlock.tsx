import type { FC } from "react";
import s from './WishBlock.module.css';

type TWishBlockProps = {
  header: string;
  message: string;
  hasButton: boolean;
  /** Turn the text into dust while scrolling. */
  dissolvable?: boolean;
  onButtonClick?: () => void;
};

export const WishBlock: FC<TWishBlockProps> = (props) => {
  const {
    header,
    message,
    hasButton = false,
    dissolvable = true,
    onButtonClick,
  } = props;
  const dust = dissolvable ? { "data-dust": "" } : {};

  return (
    <div className={s.content}>
      <div className={s.textBlock}>
        <h1 className={s.header} {...dust} dangerouslySetInnerHTML={{__html: header}}></h1>
        <p className={s.message} {...dust} dangerouslySetInnerHTML={{__html: message}}></p>
      </div>
      {hasButton ? <button onClick={onButtonClick}>Рассыпать еще раз</button> : null}
    </div>
  );
};
