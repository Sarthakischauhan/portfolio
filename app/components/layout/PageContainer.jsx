const widths = {
  text: "max-w-xl px-6",
  wide: "page-wide px-6 sm:px-0",
};

/** The column every page and the navigation sit in. The gap under the navigation is set here too. */
const PageContainer = ({ as: Component = "main", width = "text", className = "", children, ...props }) => (
  <Component
    className={`mx-auto w-full ${widths[width]} ${Component === "main" ? "pb-16 pt-8" : ""} ${className}`}
    {...props}
  >
    {children}
  </Component>
);

export default PageContainer;
