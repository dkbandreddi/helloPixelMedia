export default function TunePanel({ panelRef, tuneRef }) {
  return (
    <>
      <button id="tune" type="button" aria-expanded="false" aria-controls="panel" ref={tuneRef}>Tune animation</button>
      <div id="panel" ref={panelRef}></div>
    </>
  );
}
