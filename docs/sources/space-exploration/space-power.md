# 17. Power and heat

Research collection: 2026-12-03.

## References and scope

- [NASA · Onboard power systems](https://science.nasa.gov/learn/basics-of-space-flight/chapter11-3/): Solar power and spacecraft power subsystems. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Small spacecraft thermal systems survey](https://www.nasa.gov/wp-content/uploads/2025/02/7-soa-thermal-2024.pdf): Energy balance and radiative heat rejection, p. 4. Reviewed public source material; original explanations and models use simplified assumptions.

## Working notes

- **Spread sunlight across a sphere**: A source radiating a fixed amount per second distributes that energy over a sphere whose area grows with the square of radius. That is why solar flux decreases like 1/r².
- **Define the reference**: Call P₁ the array’s output at 1 AU and r its distance in AU. Keeping orientation and conversion efficiency fixed gives:
- **Add the electrical loads**: Housekeeping runs continuously. An instrument drawing I watts during a fraction f of a day adds average load fI. Check available supply against their sum.
- **Work a power budget**: With 700 W at 1 AU, 2 AU leaves 175 W. A 100 W bus plus a 300 W instrument running half the time needs 250 W. The average deficit is 75 W.
- **Reject heat**: In an ideal cold environment an emitting surface of area A and absolute temperature T radiates εσAT⁴, where ε describes surface emissivity and σ is the Stefan–Boltzmann constant. Solve for area using the modeled heat load.
- **Respect model limitations**: Many actual loads turn into heat, but a full thermal calculation also includes external heating, conduction, geometry and intermittent operation. The tool gives an illustrative steady balance, not an engineered radiator.

## Model and limitations

Many actual loads turn into heat, but a full thermal calculation also includes external heating, conduction, geometry and intermittent operation. The tool gives an illustrative steady balance, not an engineered radiator.

All diagrams are original. No third-party images or article copies are distributed.

- **Distinguish power from energy**: A watt measures one joule per second. An energy store rated in watt-hours can supply a certain power for a limited duration. Even if the average daily generation matches demand, the spacecraft must manage peaks and times with no sunlight.
