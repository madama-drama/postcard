import type { ReactNode } from "react";
import s from "./Modal.module.css";

type TModalOverlayLayout = {
  onClose: () => void;
  children: ReactNode;
};

export const ModalLayout = (props: TModalOverlayLayout) => {
  const { onClose, children } = props;

  return (
    <div className={s.back}>
      <div className={s.shadow} onClick={onClose} />
      {children}
    </div>
  );
};