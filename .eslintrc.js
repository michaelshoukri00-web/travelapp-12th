module.exports = {
  extends: ["expo"],
  env: {
    es2021: true,
    browser: true,
    node: true
  },
  globals: {
    fetch: "readonly"
  },
  ignorePatterns: ["node_modules/", ".expo/", "dist/", "web-build/"]
};
