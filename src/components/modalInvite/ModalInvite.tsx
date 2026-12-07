import { ModalLayout } from "./ModalLayout";

import s from "./Modal.module.css";
import { useEffect, useRef } from "react";

type TModalInvite = {
  onClose: () => void;
};

const RADIUS = 120;

export const Modal = (props: TModalInvite) => {
  const { onClose } = props;
  const forbiddenRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = forbiddenRef.current;
      if (!el) return;
      const a = el.getBoundingClientRect();
      const cx = a.left + a.width / 2;
      const cy = a.top + a.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < RADIUS) {
        const angle = Math.atan2(dy, dx);
        const push = (RADIUS - dist) * 1.2;
        el.style.transform = `translate(${-Math.cos(angle) * push}px, ${-Math.sin(angle) * push}px) scale(${1 + (RADIUS - dist) / 500})`;
        el.style.transition = "transform 120ms ease-out";
      } else {
        el.style.transform = "";
      }
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <ModalLayout>
      <div className={s.content}>
        <h1 className={s.title}>
          Помоги Славе-путешествинику найти правильную дорогу
        </h1>

        <div className={s.buttons}>
          <button
            className={s.button}
            ref={forbiddenRef}
            style={{ cursor: "none" }}
          >
            В клуб
          </button>
          <button onClick={onClose} className={s.button}>
            В поликлинику
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};
