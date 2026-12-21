// display:contents keeps the scene's canvas positioned against the hero, as before.
import MaskedHeading from './reactbits/MaskedHeading.jsx';

export default function Hero({ heroRef, copyRef, hostRef }) {
  return (
    <header className="hero" id="hero" ref={heroRef}>
      <div ref={hostRef} style={{ display: 'contents' }}></div>
      <div className="copy" id="copy" ref={copyRef}>
        <p className="hero-brand">Hello Pixel Media <span>Creative Digital Marketing Agency</span></p>
        <MaskedHeading tag="h1" text={"Your Brand,\nOur Digital Universe."} accent="Our Digital Universe." trigger="load" still />
        <p className="lede">Every great brand begins with a vision. We bring it to life through bold creativity, powerful digital strategies and technology-driven experiences that help businesses stand out, connect and grow.</p>
        <p className="statement">Strategy. Creativity. Branding. Growth.</p>
        <div className="ctas"><a className="btn ghost" href="#services">Explore Our Services</a></div>
      </div>
    </header>
  );
}
