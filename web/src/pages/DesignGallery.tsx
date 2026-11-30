import { useState } from 'react';
import { Button, Field, Notice, Panel } from '../components/ui';
import { Scene, Arrow, Axes, Labels } from '../components/diagram/Scene';
import { MathText } from '../components/Math';
export function DesignGallery() {
  const [value, setValue] = useState('1');
  return (
    <div className="platform-page design-gallery">
      <h1>Interface components</h1>
      <p>A reference page for readable controls, explanations, and mathematical diagrams.</p>
      <Panel>
        <h2>Read, then try</h2>
        <p>
          A derivative describes a local rate of change. The controls and diagram should remain
          readable while the page adapts to your screen.
        </p>
        <Field
          id="gallery-input"
          label="Starting value"
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <div className="ui-actions">
          <Button>Apply change</Button>
          <Button variant="secondary" onClick={() => setValue('1')}>
            Reset value
          </Button>
          <Button variant="quiet" disabled>
            Unavailable action
          </Button>
        </div>
        <Notice>Changes are saved in this workspace.</Notice>
        <p>
          <MathText tex="\frac{d}{dx}x^2=2x" />
        </p>
      </Panel>
      <Panel>
        <h2>Attached diagram labels</h2>
        <Scene
          title="A vector with its coordinates"
          description="A vector from the origin to (1,2), with equal axis scales."
          camera={{ x: [-3, 3], y: [-3, 3] }}
          height={300}
        >
          <Axes />
          <Arrow to={[1, 2]} color="#167b79" />
          <Labels
            items={[{ id: 'result', anchor: [1, 2], lines: ['Vector (1, 2)'], color: '#167b79' }]}
          />
        </Scene>
      </Panel>
    </div>
  );
}
