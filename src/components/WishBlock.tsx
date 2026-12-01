import type { FC } from "react";
import s from './WishBlock.module.css';

type TWishBlockProps = {
  header: string;
  message: string;
  hasButton: boolean;
};

export const WishBlock: FC<TWishBlockProps> = (props) => {
  const { header, message, hasButton = false } = props;

  return (
    <div className={s.content}>
      <div className={s.textBlock}>
        <h1 className={s.header} dangerouslySetInnerHTML={{__html: header}}></h1>
        <p className={s.message} dangerouslySetInnerHTML={{__html: message}}></p>
      </div>
      {hasButton ? <button>Рассыпать еще раз</button> : null}
    </div>
  );
};
