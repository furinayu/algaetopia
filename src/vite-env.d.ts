/// <reference types="vite/client" />
declare module "*.png" {
  const src: string;
  export default src;
}
declare module "/figma/*" {
  const src: string;
  export default src;
}
