import { useEffect, type ReactNode } from "react";
import { ModalLayout } from "./ModalLayout";

import s from "./modal.module.css";

type TModalInvite = {
  children: ReactNode;
  onClose: () => void;
};
export const Modal = (props: TModalInvite) => {
  const { children, onClose } = props;

  return (
    <ModalLayout onClose={onClose}>
      <div className={s.content}>
        <h1>Помоги Славе-путешествинику найти правильную дорогу</h1>

        <div className={s.buttons}>
            <button>В клуб</button>
            <button onClick={onClose}>В поликлинику</button>
        </div>
      </div>
    </ModalLayout>
  );
};
