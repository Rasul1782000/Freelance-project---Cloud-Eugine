module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          extensions: [".tsx", ".ts", ".js", ".json"],
          alias: {
            "@": "./src",
            "@theme": "./src/theme",
            "@shared": "./src/shared",
            "@components": "./src/components",
            "@components/*": "./src/components/*",
          },
        },
      ],
    ],
  };
};
