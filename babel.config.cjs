module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" } }],
    ["@babel/preset-react", { runtime: "automatic" }],
  ],
  plugins: [
    function adaptarBaseUrl({ types: t }) {
      return {
        visitor: {
          MemberExpression(path) {
            const nodo = path.node;
            const entorno = nodo.object;

            if (
              t.isIdentifier(nodo.property, { name: "BASE_URL" }) &&
              t.isMemberExpression(entorno) &&
              t.isIdentifier(entorno.property, { name: "env" }) &&
              t.isMetaProperty(entorno.object) &&
              t.isIdentifier(entorno.object.meta, { name: "import" }) &&
              t.isIdentifier(entorno.object.property, { name: "meta" })
            ) {
              path.replaceWith(t.stringLiteral("/"));
            }
          },
        },
      };
    },
  ],
};
