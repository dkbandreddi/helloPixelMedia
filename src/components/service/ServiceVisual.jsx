// The service image (always rendered, fixed aspect ratio, so nothing shifts) with an optional animation layered on top.
// Animations are files in src/service-animations/<animationId>.jsx. import.meta.glob turns each into its own lazy chunk, and only the module for
// the service being viewed is ever requested. No file, a slow download or a crash all leave the static image as the visual.
import { Component, lazy, Suspense } from 'react';

const loaders = import.meta.glob('../../service-animations/*.jsx');
const cache = new Map();
const animationFor = (id) => {
  const key = `../../service-animations/${id}.jsx`;
  if (!loaders[key]) return null;
  if (!cache.has(key)) cache.set(key, lazy(loaders[key]));
  return cache.get(key);
};

class Boundary extends Component {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? this.props.fallback ?? null : this.props.children; }
}

export default function ServiceVisual({ service }) {
  const Animation = animationFor(service.animation);
  const still = <img src={service.image} alt={service.imageAlt} width="960" height="720" decoding="async" />;
  // A service with a dedicated hero scene: the scene IS the visual (transparent, over the page background). The still image appears only if the
  // module fails to load or crashes; the figure's aspect ratio is fixed in CSS, so nothing shifts while the chunk downloads.
  if (service.hero && Animation) {
    return (
      <figure className="sv-visual sv-visual--scene" data-scene={service.id} role="img" aria-label={service.hero.sceneAlt}>
        <Boundary key={service.id} fallback={still}>
          <Suspense fallback={null}><Animation service={service} /></Suspense>
        </Boundary>
      </figure>
    );
  }
  return (
    <figure className="sv-visual">
      <img src={service.image} alt={service.imageAlt} width="960" height="720" decoding="async" fetchPriority="high" />
      {Animation && (
        <Boundary key={service.id}>
          <Suspense fallback={null}><div className="sv-anim" aria-hidden="true"><Animation service={service} /></div></Suspense>
        </Boundary>
      )}
    </figure>
  );
}
