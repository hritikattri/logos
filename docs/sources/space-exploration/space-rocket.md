# 5. What makes a rocket work?

Research collection: 2026-12-03.

## References and scope

- [NASA · Newton and the rocket equation](https://science.nasa.gov/learn/basics-of-space-flight/chapter3-2/): Newton’s laws; the rocket equation. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Basics of Space Flight](https://science.nasa.gov/learn/basics-of-space-flight/): Mission inception, trajectories, operations and spacecraft systems. Reviewed public source material; original explanations and models use simplified assumptions.

## Working notes

- **Exchange momentum**: A rocket ejects mass backward. The rest of the isolated system moves forward so total momentum stays constant. The expelled material is part of the momentum balance.
- **Account for a small mass loss**: Let m be current vehicle mass, dm its signed change (negative), u the positive effective exhaust speed, and dv the increase in forward velocity. To first order momentum conservation yields:
- **Sum through the burn**: Divide by current mass and integrate from initial mass m₀ to final mass m₁. The force-free ideal equation for constant u is:
- **Read the mass ledger**: Dry mass is everything left after the modeled propellant is removed. Start with 300 kg dry and 300 kg propellant. Mass ratio is 600/300=2; at u=3 km/s the ideal increment is 3 ln 2≈2.08 km/s.
- **See the diminishing increment**: Doubling the mass ratio adds another u ln 2. It does not double the speed increment. Try adding the same amount of propellant to a small and a large starting mass.
- **Separate engineering quantities**: Thrust is force; specific impulse in seconds is effective exhaust speed divided by standard gravity. The ideal speed increment ignores gravity, drag and staging. It is not a prediction of launch performance.

## Model and limitations

Thrust is force; specific impulse in seconds is effective exhaust speed divided by standard gravity. The ideal speed increment ignores gravity, drag and staging. It is not a prediction of launch performance.

All diagrams are original. No third-party images or article copies are distributed.

- **Reconstruct one impulse**: In the instantaneous rest frame before ejection, total momentum is zero. Let δm be positive expelled mass; the remaining body gains a small speed δv. To first order the forward momentum mδv balances the backward momentum δm u. The signed vehicle mass change dm equals −δm.

- **Why the logarithm appears**: The integral of 1/m with respect to m is ln m. With u fixed, evaluating the negative integral from m₀ down to m₁ gives −u(ln m₁−ln m₀). That is u times the logarithm of a dimensionless ratio.
