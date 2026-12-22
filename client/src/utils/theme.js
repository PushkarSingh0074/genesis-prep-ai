export const getTheme = () => localStorage.getItem("theme") || "dark";
export const applyTheme = (t) => {
  document.documentElement.dataset.theme = t;
  localStorage.setItem("theme", t);
};
