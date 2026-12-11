// Shared page shell. Pass `background` (e.g. a React Bits animation) to keep it mounted behind every page.
export default function AppLayout({ background = null, children }) {
  return (
    <>
      {background}
      {children}
    </>
  );
}
