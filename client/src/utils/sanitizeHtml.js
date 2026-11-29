const allowedTags = new Set([
  "A", "B", "BLOCKQUOTE", "BR", "CODE", "DIV", "EM", "H1", "H2", "H3", "H4",
  "HR", "I", "IMG", "LI", "OL", "P", "PRE", "S", "SPAN", "STRONG", "SUB",
  "SUP", "TABLE", "TBODY", "TD", "TH", "THEAD", "TR", "U", "UL",
]);
const blockedTags = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "FORM", "INPUT", "BUTTON", "SVG", "MATH", "VIDEO", "AUDIO"]);

export const sanitizeHtml = (html = "") => {
  const document = new DOMParser().parseFromString(String(html), "text/html");
  const elements = [...document.body.querySelectorAll("*")];
  for (const element of elements) {
    if (blockedTags.has(element.tagName)) {
      element.remove();
      continue;
    }
    if (!allowedTags.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      continue;
    }
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();
      if (name.startsWith("on") || name === "srcdoc" || name === "style" || name === "formaction") {
        element.removeAttribute(attribute.name);
      } else if (["href", "src"].includes(name)) {
        const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(value) && !/^\/\//.test(value);
        if (!safe) element.removeAttribute(attribute.name);
      } else if (!["alt", "title", "width", "height", "colspan", "rowspan", "target", "rel"].includes(name)) {
        element.removeAttribute(attribute.name);
      }
    }
    if (element.tagName === "A" && element.getAttribute("target") === "_blank") {
      element.setAttribute("rel", "noopener noreferrer");
    }
  }
  return document.body.innerHTML;
};
