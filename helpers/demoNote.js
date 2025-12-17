const markdownConverter = require("../helpers/markdown");

// Создать текст для примера
const createMarkingDemoNote = () => {
  const textExample = `
  # Добро пожаловать!

  А тут обычный текст.

  ## Это второй уровень

  Хорошо быть заголовком.

  ### А это — третий
  #### Любимый четвертый уровень
  ##### Жалкий пятый уровень
  ###### Смешной шестой уровень

  Выделение текста
  *Этот текст будет наклонным (курсив)*

  **Этот текст будет жирным**

  ![Логотип Google](https://gstatic.com/images/branding/googlelogo/svg/googlelogo_clr_74x24px.svg)

  [Это ссылка на Google](https://www.google.com)

  > Это мудрая цитата
  > Мудрого человека.

  * Пункт
  * Еще один пункт
    * Подпункт
    * Еще один подпункт
  `;

  const html = markdownConverter(textExample);

  return {
    textExample,
    html,
  };
};

module.exports = createMarkingDemoNote;
