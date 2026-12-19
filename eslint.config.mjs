import defaults from "eslint-config-next/core-web-vitals";
const config = [
  ...defaults,
  { ignores: [".next/**", ".local/**", "node_modules/**"] },
];

export default config;
