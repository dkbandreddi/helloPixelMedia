import { memo } from 'react';
import { ICONS, IconPhone, IconBack, IconClose, IconSmile, IconClip, IconSend, IconDots, IconGrid } from './ContactIcons.jsx';
import { handle, portfolio, site } from '../data/contact.js';

const LOGO = '/brand/hpm-logo.webp';
const APP_ORDER = ['call', 'whatsapp', 'email', 'instagram'];
const slabs = Array.from({ length: 10 }, (_, i) => i);
// Phone status bar (time left, signal / wifi / battery right), drawn small enough to sit either side of the camera island.
const StatusBar = () => (
  <div className="st-bar"><span>10:24</span>
    <span className="st-ico"><svg viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" y="0" width="3" height="12" rx=".8" /></svg>
      <svg viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x=".6" y=".6" width="21" height="10.8" rx="3.2" /><rect x="2.4" y="2.4" width="14" height="7.2" rx="1.6" fill="currentColor" stroke="none" /><path d="M24 4.2v3.6" strokeLinecap="round" /></svg></span>
  </div>
);
const Ticks = () => <svg className="wa-ticks" viewBox="0 0 18 11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m1 6 3 3 6.5-7.5M7 8.6l1 .9L15 2" /></svg>;

// The device is purely decorative (the four cards are the real controls), so the whole thing is aria-hidden.
// Layers, outside in, each owning different transform properties so they never fight: enter (intro) > float (idle) > vib (call buzz) > tilt (cursor / card) > body.
export default memo(function ContactPhone() {
  const [n1, n2] = site.phones;
  return (
    <div className="ct-phone" aria-hidden="true">
      <div className="ct-plat"><i /><i /><i /><i /><b /></div>
      <div className="ct-enter"><div className="ct-float"><div className="ct-vib"><div className="ct-tilt"><div className="ct-body">
        {slabs.map((i) => <i key={i} className="ct-slab" style={{ '--i': i }} />)}
        <i className="ct-hw ct-hw--ant1" /><i className="ct-hw ct-hw--ant2" />
        <i className="ct-hw ct-hw--vol1" /><i className="ct-hw ct-hw--vol2" /><i className="ct-hw ct-hw--act" /><i className="ct-hw ct-hw--pwr" />
        <div className="ct-front">
          <div className="ct-bezel"><div className="ct-display">
            <div className="scr-home">
              <img className="hm-logo" src={LOGO} loading="lazy" alt="" width="1687" height="607" />
              <div className="hm-apps">{APP_ORDER.map((id) => { const I = ICONS[id]; return <span key={id} className={`ct-app ct-app--${id}`}><I /></span>; })}</div>
            </div>
            <div className="scr-app" data-id="call">
              <div className="cl-ring"><i /><i /><i /></div>
              <span className="cl-ico"><IconPhone /></span>
              <b className="cl-id">Hello Pixel Media</b><span className="cl-sub">Call us</span>
              <span className="cl-num">{n1.label}</span><span className="cl-num">{n2.label}</span>
            </div>
            <div className="scr-app" data-id="whatsapp">
              <StatusBar />
              <div className="wa-head"><IconBack /><span className="wa-av"><img src={LOGO} loading="lazy" alt="" width="1687" height="607" /></span><b>Hello Pixel Media</b><IconDots className="wa-more" /></div>
              <div className="wa-chat">
                <p className="wa-b wa-b--out wa-m1">Hey! I&rsquo;m looking to grow my business online.<span className="wa-meta">10:24 <Ticks /></span></p>
                <div className="wa-slot"><span className="wa-b wa-b--in wa-typing wa-t1"><i /><i /><i /></span>
                  <p className="wa-b wa-b--in wa-m2">Hey there! 👋 We&rsquo;d love to help you bring your ideas to life.<span className="wa-meta">10:24</span></p></div>
                <div className="wa-slot"><span className="wa-b wa-b--in wa-typing wa-t2"><i /><i /><i /></span>
                  <p className="wa-b wa-b--in wa-m3">Tell us a little about your business!<span className="wa-meta">10:25</span></p></div>
              </div>
              <div className="wa-input"><span className="wa-field"><IconSmile /><em>Message</em><IconClip /></span><span className="wa-send"><IconSend /></span></div>
            </div>
            <div className="scr-app" data-id="email">
              <StatusBar />
              <div className="env"><i className="env-back" />
                <div className="env-letter"><b>Hello Pixel Media</b><span>marketing.hellopixelmedia<wbr />@gmail.com</span></div>
                <i className="env-pocket" /><i className="env-flap" /></div>
              <div className="em-bar"><IconClose /><b>New message</b><span><IconClip /><IconSend className="em-send" /></span></div>
              <div className="em-row"><em>To</em><span className="em-chip">{site.email.split("@")[0]}<wbr />@{site.email.split("@")[1]}</span></div>
              <div className="em-row"><em>Subject</em><span>Let&rsquo;s work together</span></div>
              <p className="em-body">Hi Hello Pixel Media team,<br /><br />We&rsquo;d like to talk about a project. Could we set up a quick call this week?</p>
            </div>
            <div className="scr-app" data-id="instagram">
              <StatusBar />
              <div className="ig-top"><IconBack /><b>{handle.slice(1)}</b><IconDots className="ig-more" /></div>
              <div className="ig-prof"><span className="ig-av"><img src={LOGO} loading="lazy" alt="" width="1687" height="607" /></span>
                <span className="ig-name"><b>Hello Pixel Media</b><em>{handle}</em></span>
                <span className="ig-acts"><span>Follow</span><span>Message</span></span></div>
              <div className="ig-tabs"><IconGrid /></div>
              <div className="ig-grid">{portfolio.map((s) => <img key={s} className="ig-tile" src={s} alt="" width="736" height="920" loading="lazy" decoding="async" />)}</div>
            </div>
            <div className="scr-boot"><img src={LOGO} loading="lazy" alt="" width="1687" height="607" /></div>
            <div className="scr-lock"><span className="lk-time">10:24</span><b className="lk-hello">Hello.</b><i className="lk-bar" /></div>
            <i className="scr-dark" />
            <i className="ct-sheen" />
          </div><i className="ct-island"><b /></i></div>
          <div className="ct-glare-clip"><i className="ct-glare" /></div>
        </div>
        {['call', 'email', 'whatsapp', 'instagram'].map((id) => <i key={id} className={`ct-arrive ct-arrive--${id}`} data-id={id} />)}
      </div></div></div></div></div>
    </div>
  );
});
