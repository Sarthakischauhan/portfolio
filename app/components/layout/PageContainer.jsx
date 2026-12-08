const baseClass = "mx-auto w-full max-w-xl px-8 sm:px-6";

const PageContainer = ({
  as: Component = "div",
  className = "",
  children,
  ...props
}) => (
  <Component className={`${baseClass} ${className}`} {...props}>
    {children}
  </Component>
);

export default PageContainer;
