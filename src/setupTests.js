import "@testing-library/jest-dom";

jest.mock("react-router", () => {
  const React = require("react");

  return {
    MemoryRouter: ({ children }) =>
      React.createElement(React.Fragment, null, children),

    Link: ({ to, children, ...props }) =>
      React.createElement(
        "a",
        { ...props, href: to },
        children
      ),
  };
});
