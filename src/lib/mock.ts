export interface WishBlockText {
  header: string
  message: string
  /** @default 45rem */
  headerMobileSize?: `${string}rem`
  hasButton: boolean
}

export const texts: WishBlockText[] = [
  {
    header: "Славентий,<br />тебе<br />тридцать",
    message: "Листай аккуратно: этот сайт, как<br />и&nbsp;молодость, сделан не&nbsp;на&nbsp;века.",
    hasButton: false,
  },
  {
    header: "947 миллионов секунд",
    message:
      "Примерно столько уже позади.<br />Миллиардная наступит где-то в&nbsp;31&nbsp;год<br />и&nbsp;8&nbsp;месяцев, так что праздник<br />придётся устроить ещё&nbsp;раз.",
    hasButton: false,
  },
  {
    header: "Рассыпаться не страшно",
    headerMobileSize: "39rem",
    message:
      "Рассыпается всё: планы на&nbsp;выходные, колени<br />после футбола, даже этот сайт!<br />Зато&nbsp;из&nbsp;такой&nbsp;же пыли когда-то собрались<br />звёзды. И&nbsp;ты, кстати, тоже.",
    hasButton: false,
  },
  {
    header: "С днём рождения, Славентий",
    message:
      "Вторая тридцатка та&nbsp;же, что и&nbsp;первая,&nbsp;&mdash;<br />новой жизни не&nbsp;будет, зато теперь у&nbsp;тебя есть<br />много опыта и&nbsp;сформированные лобные доли!)",
    hasButton: true,
  },
];
