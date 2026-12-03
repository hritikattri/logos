# 3. Gravity and orbital mechanics

Research collection: 2026-12-03.

## References and scope

- [NASA · Gravity & Mechanics](https://science.nasa.gov/learn/basics-of-space-flight/chapter3-4/): How orbits work; free fall. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Newton and the rocket equation](https://science.nasa.gov/learn/basics-of-space-flight/chapter3-2/): Newton’s laws; the rocket equation. Reviewed public source material; original explanations and models use simplified assumptions.

## Working notes

- **Start with a sideways motion**: Gravity pulls a body toward a central mass. A body moving sideways continually changes direction under that pull. An orbit is sustained free fall.
- **Write the acceleration**: Let r be distance from a spherical central mass M. G is the gravitational constant. The gravitational acceleration has magnitude GM/r² and points inward.
- **Balance a circular path**: A circular path needs inward acceleration v²/r at speed v. Equate the two expressions and solve for speed.
- **Add speed or tilt the direction**: Use normalized units with GM=1 and starting radius 1. The model samples the ensuing path. A different direction changes angular momentum; a different speed changes energy.
- **Use an independent check**: Energy per unit spacecraft mass is the kinetic term minus the gravitational potential term. In these units at the start, it is v²/2−1. At v=1 it equals −1/2.
- **Classify the orbit**: Negative energy describes a bound orbit in an ideal point-mass field; zero is the parabolic boundary and positive energy is unbound. Finite samples illustrate the path; the energy relation supplies the classification.

## Model and limitations

Negative energy describes a bound orbit in an ideal point-mass field; zero is the parabolic boundary and positive energy is unbound. Finite samples illustrate the path; the energy relation supplies the classification.

All diagrams are original. No third-party images or article copies are distributed.

- **Name the shape parameter**: Eccentricity e measures departure from circular shape. In the ideal two-body model, e=0 is circular, 0<e<1 is elliptical, e=1 parabolic, and e>1 hyperbolic. The diagram samples the orbit numerically while these classifications follow from conserved energy and angular momentum.
