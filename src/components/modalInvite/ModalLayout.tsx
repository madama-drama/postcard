import type { ReactNode } from "react";
import s from "./Modal.module.css";

type TModalOverlayLayout = {
  children: ReactNode;
};

export const ModalLayout = (props: TModalOverlayLayout) => {
  const { children } = props;

  return (
    <div className={s.modal}>
      <div className={s.shadow} />
      <div className={s.layout}>{children}</div>
    </div>
  );
};
