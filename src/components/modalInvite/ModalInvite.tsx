import { ModalLayout } from "./ModalLayout";

import s from "./modal.module.css";

type TModalInvite = {
  onClose: () => void;
};
export const Modal = (props: TModalInvite) => {
  const { onClose } = props;

  return (
    <ModalLayout>
      <div className={s.content}>
        <h1 className={s.title}>Помоги Славе-путешествинику найти правильную дорогу</h1>

        <div className={s.buttons}>
            <button className={s.button}>В клуб</button>
            <button onClick={onClose} className={s.button}>В поликлинику</button>
        </div>
      </div>
    </ModalLayout>
  );
};
