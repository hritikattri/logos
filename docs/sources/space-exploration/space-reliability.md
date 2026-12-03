# 22. Reliability, logistics, and mission cost

Research collection: 2026-12-03.

## References and scope

- [NASA · Architecture white papers](https://www.nasa.gov/architecture-white-papers/): Human mission logistics and architecture considerations. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · ISS as a testbed for life support](https://ntrs.nasa.gov/citations/20190027253): Abstract: endurance, logistics and deep-space environment. Reviewed public source material; original explanations and models use simplified assumptions.
- [NASA · Basics of Space Flight](https://science.nasa.gov/learn/basics-of-space-flight/): Mission inception, trajectories, operations and spacecraft systems. Reviewed public source material; original explanations and models use simplified assumptions.

## Working notes

- **A journey has many required functions**: A mission may need navigation, power, communication, and thermal regulation. If each is essential, failure of any one can halt the intended science.
- **Introduce independent probabilities**: Let p be each required function’s probability of surviving the full modeled mission. If n such functions fail independently, all survive with probability p multiplied n times.
- **Add a redundant unit**: For two independent units, both fail with probability (1−p)². A function succeeds if at least one unit survives. For n independent duplicated functions:
- **Work a numerical comparison**: With p=0.95 and four required functions, the primary arrangement gives 0.95⁴≈81.45%. The duplicated independent arrangement gives 0.9975⁴≈99.00%.
- **Identify the hidden assumption**: The calculation assumes failures are independent. A common power supply, shared heat exposure, or common manufacturing fault can disable both units at once.
- **Include logistics and cost**: Redundancy adds equipment and maintenance needs. Spare parts, launch mass, mission time and uncertain costs affect the decision. Use the probability model to understand one trade-off, not to certify reliability.

## Model and limitations

Redundancy adds equipment and maintenance needs. Spare parts, launch mass, mission time and uncertain costs affect the decision. Use the probability model to understand one trade-off, not to certify reliability.

All diagrams are original. No third-party images or article copies are distributed.
