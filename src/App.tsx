import "./App.css";
import { WishBlock } from "./components/WishBlock";
import { texts } from "./components/mock";

export const App = () => {
  const content = texts.map((elem)=><WishBlock header={elem.header} message={elem.message} hasButton={elem.hasButton}/>)
  return (
    <div className="content">
      {content}

    </div>
  )
};
