# 19. Communication, navigation, and autonomy

Research collection: 2026-12-03.

## References and scope

- [NASA · Telecommunications](https://science.nasa.gov/learn/basics-of-space-flight/chapter10-1/): Telemetry, tracking and Deep Space Network. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Basics of Space Flight](https://science.nasa.gov/learn/basics-of-space-flight/): Mission inception, trajectories, operations and spacecraft systems. Reviewed public source material; original explanations and models use simplified assumptions.
- [NIST · 2022 CODATA constants](https://physics.nist.gov/cuu/pdf/JPCRD2022CODATA.pdf): Table XXXV: eV, atomic mass unit, c and electron rest energy. Reviewed public source material; original explanations and models use simplified assumptions.

## Working notes

- **Two distinct constraints**: A spacecraft needs time for a signal to reach Earth, and time to send all its bits. Delay measures travel time; data rate measures information sent per second.
- **Compute light delay**: For distance d and light speed c, the one-way delay is d/c. A reply to a command cannot return sooner than twice that delay, ignoring processing.
- **Budget daily contact**: A nominal rate R in kilobits per second and contact time H hours per day yield a daily capacity of R×3600×H/8000 decimal megabytes.
- **Work an example**: At 10 kb/s for four hours, capacity is 18 MB per day. Generating 120 MB per day leaves at least 102 MB each day awaiting later transmission or selection.
- **Use navigation measurements**: Radio tracking can constrain range and motion. A computation combines observations and a trajectory model. Far from Earth, delayed commands motivate onboard decision-making.
- **Keep the assumptions visible**: The tool treats rate and contact time as supplied values. It does not predict radio signal strength, antenna performance, or a real spacecraft operating schedule.

## Model and limitations

The tool treats rate and contact time as supplied values. It does not predict radio signal strength, antenna performance, or a real spacecraft operating schedule.

All diagrams are original. No third-party images or article copies are distributed.
