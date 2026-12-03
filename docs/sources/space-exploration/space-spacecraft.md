# 16. The complete spacecraft

Research collection: 2026-12-03.

## References and scope

- [NASA · Basics of Space Flight](https://science.nasa.gov/learn/basics-of-space-flight/): Mission inception, trajectories, operations and spacecraft systems. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Onboard power systems](https://science.nasa.gov/learn/basics-of-space-flight/chapter11-3/): Solar power and spacecraft power subsystems. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Telecommunications](https://science.nasa.gov/learn/basics-of-space-flight/chapter10-1/): Telemetry, tracking and Deep Space Network. Reviewed public source material; original explanations and models use simplified assumptions.

## Working notes

- **Start with the payload**: A camera, spectrometer or sample collection system performs the science. Its rated performance says little about whether the spacecraft can deliver its observations.
- **Support the instrument**: A power system supplies electricity, the structure maintains alignment, thermal control maintains its usable environment, and data handling stores readings.
- **Move the whole assembly**: Propulsion changes vehicle motion. Navigation estimates its state; attitude control points the instrument and communications equipment. These tasks are related but distinct.
- **Trace failure propagation**: Choose a subsystem. Follow its downstream dependencies in the diagram. Loss of electrical power can stop observations even while the spacecraft follows its expected orbit.
- **Account for mass**: If a 100 kg illustrative vehicle carries 25 kg instruments and 75 kg support equipment, an additional 10 kg support raises total dry mass to 110 kg. Payload fraction falls from 25% to about 22.7%.
- **Evaluate as a system**: A spacecraft architecture should connect every required observation to the power, pointing, storage, and availability needed for it. Mass and energy budgets are shared constraints.

## Model and limitations

A spacecraft architecture should connect every required observation to the power, pointing, storage, and availability needed for it. Mass and energy budgets are shared constraints.

All diagrams are original. No third-party images or article copies are distributed.
