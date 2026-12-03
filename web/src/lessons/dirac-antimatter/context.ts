/** Keep units and model notation available while the reading changes frames. */
export const chapterContext: Record<string, string> = {
  energy:
    'E is total energy, p momentum, m rest mass, and c light speed. The graph divides energies by the rest energy mc² and momentum by mc. Thus a displayed energy of 1 means the rest energy, not one joule.',
  waves:
    'ψ (“psi”) is a complex wave amplitude; |ψ|² is its squared magnitude. k sets spatial oscillation and ω its time rate. ℏ (“h bar”) is Planck’s constant divided by 2π; this model sets ℏ=1 to simplify the numbers.',
  'initial-data':
    'An initial position does not fix an oscillator’s motion without its initial velocity. For the separate mixed-wave model, b is the negative-frequency amplitude. |ψ|² is nonnegative, but the conserved signed density can be negative; those are different quantities.',
  linearize:
    'p is momentum in units where m=c=1. α (“alpha”) and β (“beta”) are proposed coefficients in a linear energy expression αp+β. Squaring should give p²+1. The cross term is the extra mixed contribution that must cancel.',
  reflections:
    'The starting arrow has coordinates (x,y). S swaps them: (x,y) becomes (y,x). Z changes the vertical sign: (x,y) becomes (x,−y). ZS means S first, then Z. I denotes the identity, which leaves the arrow unchanged.',
  uncertainty:
    'x is position and p momentum. Δx and Δp here mean standard deviations, measures of spread, rather than small changes. σ is the adjustable position spread. The model sets ℏ=1, so its minimum uncertainty product is 1/2.',
  matrices:
    'A and B name a selected pair of matrix coefficients. I is the identity matrix. A²=I means applying A twice undoes it. AB+BA=0 means reversing the action order changes the sign; this cancellation removes a mixed term when the energy operator is squared.',
  spin: 'Ψ (“capital psi”) has four complex components. Squared component magnitudes are the displayed weights. The sign of the energy branch and the spin label are separate choices; neither is a claim that a detected positron has negative measured energy.',
  sea: 'e is the positive magnitude of the electron’s charge, so an electron has charge −e. Δ means new total minus the filled reference total. Removing a negative-charge electron therefore changes the total charge by +e in this historical model.',
  tracks:
    'p is momentum, q charge, B magnetic-field strength, and r track radius. For transverse motion, r=p/(|q|B). The plate reduces momentum and tightens the curve; deciding which way the particle traveled lets curvature identify the sign of its charge.',
  time: 't is time and ε a positive energy magnitude. i is the imaginary unit and ℏ converts energy times time into a phase angle. A negative-frequency phase can be rewritten with reversed time; that algebra is distinct from an observed particle traveling backward on a laboratory clock.',
  universe:
    'm is electron mass, c light speed, and p the magnitude of the two opposite incoming momenta. The annihilation panel balances energy and momentum for one pair. The count panel separately removes matched matter–antimatter pairs; it cannot generate an initial excess.',
};
