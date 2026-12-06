import type { ReactNode } from "react";
import s from "./Modal.module.css";

type TModalOverlayLayout = {
  children: ReactNode;
};

export const ModalLayout = (props: TModalOverlayLayout) => {
  const { children } = props;

  return (
    <div className={s.back}>
      <div className={s.shadow} />
      {children}
    </div>
  );
};
