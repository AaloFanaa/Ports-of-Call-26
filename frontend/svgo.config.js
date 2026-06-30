module.exports = {
  plugins: [
    {
      name: "cleanupIds",
      params: {
        remove: false,
        minify: false,
      },
    },
    {
      name: "removeUselessDefs",
    },
    {
      name: "removeAttributesBySelector",
      params: {
        selectors: [
          {
            selector: "svg",
            attributes: "xmlns:bx",
          },
          {
            selector: "*",
            attributes: "title",
          },
        ],
      },
    },
  ],
};
