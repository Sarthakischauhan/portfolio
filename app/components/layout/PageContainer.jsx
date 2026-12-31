/** The column every page and the navigation sit in. The gap under the navigation is set here too. */
const PageContainer = ({ as: Component = "main", className = "", children, ...props }) => (
  <Component
    className={`page-column mx-auto px-6 ${Component === "main" ? "pb-16 pt-8" : ""} ${className}`}
    {...props}
  >
    {children}
  </Component>
);

export default PageContainer;
