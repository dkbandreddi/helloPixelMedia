export const pad = n => String(n + 1).padStart(2, '0');

export const Arrow = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>;

// One card layout, shared by the Card Swap cards and the expanded preview so both look identical.
// `mediaExtra` and `cta` (static span in the stack, real link in the preview) are the only differences.
export default function ServiceCardFace({ service, index, total, frame, mediaExtra, cta, eager, ctaLabel = 'Discuss this service' }) {
  return (
    <>
      <div className="svc-media">
        <img src={service.image} srcSet={service.imageSet} sizes={service.imageSet ? '(min-width:900px) 480px, 80vw' : undefined} alt="" width="960" height="686" loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} draggable={false}
          style={{ objectPosition: `${frame.x}% ${frame.y}%`, '--z': frame.zoom }}
          onError={e => { e.currentTarget.hidden = true; }} />
        {mediaExtra}
      </div>
      <div className="svc-card-body">
        <div className="svc-card-top"><span>{service.category}</span><span>{pad(index)} / {total}</span></div>
        <h3>{service.title}</h3>
        {service.client && <p className="svc-card-client">{service.client}</p>}
        <p>{service.blurb}</p>
        {cta ?? <span className="svc-card-go">{ctaLabel} <Arrow /></span>}
      </div>
    </>
  );
}
