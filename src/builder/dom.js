// Root-scoped DOM helpers so the builder can live inside any container.
let root = document;
export const setRoot = (r) => { root = r || document; };
export const getRoot = () => root;
export const byId = (id) => root.querySelector(`#${id}`);
export const qs = (sel) => root.querySelector(sel);
export const qsa = (sel) => Array.from(root.querySelectorAll(sel));
