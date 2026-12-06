// Lets TypeScript understand static image imports (resolved by Metro).
declare module "*.png" {
  const value: number;
  export default value;
}

declare module "*.jpg" {
  const value: number;
  export default value;
}
