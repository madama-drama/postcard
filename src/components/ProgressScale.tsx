import { useState } from "react";
import s from "./ProgressScale.module.css";

export const ProgressScale = () => {
  const [count, setCount] = useState(100);
  return (
    <div>
      <div className={s.progressBar}></div>
      <p className={s.text}>Сайт цел на {count}%</p>
    </div>
  );
};
