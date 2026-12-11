// display:contents keeps the scene's canvas positioned against the hero, as before.
import MaskedHeading from './reactbits/MaskedHeading.jsx';

export default function Hero({ heroRef, copyRef, hostRef }) {
  return (
    <header className="hero" id="hero" ref={heroRef}>
      <div ref={hostRef} style={{ display: 'contents' }}></div>
      <div className="copy" id="copy" ref={copyRef}>
        <p className="hero-brand">Hello Pixel Media <span>Creative Digital Marketing Agency</span></p>
        <MaskedHeading tag="h1" text={"Where dreams\nbecome brands."} accent="brands." trigger="load" still />
        <p className="lede">We transform ideas into powerful digital experiences through strategy, creativity, technology and production &mdash; helping brands stand out, connect and grow.</p>
        <p className="statement">Strategy. Creativity. Production. Growth.</p>
        <div className="ctas"><a className="btn pri" href="#contact">Let&rsquo;s Build Something</a><a className="btn ghost" href="#services">Explore Our Services</a></div>
      </div>
    </header>
  );
}
