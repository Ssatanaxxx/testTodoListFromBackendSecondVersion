const markdownit = require("markdown-it");

// Конвертировать в HTML
const convertMarkdownToHtml = (text) => {
  const md = markdownit();
  const htmlContent = md.render(text);

  return htmlContent;
};

module.exports = convertMarkdownToHtml;
