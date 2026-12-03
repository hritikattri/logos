import type { ReadingStep } from '../lesson/GuidedReading';
export const standaloneNarratives: Record<string, ReadingStep[]> = {
  microscope: [
    {
      title: 'Choose the point whose slope you want',
      paragraph:
        'The left panel shows a whole function f and a selected input a. The amber patch extends radius r to each side of a. Our question is how the function changes inside this shrinking neighborhood, not whether the whole curve is straight.',
      tex: String.raw`a-r\le x\le a+r`,
    },
    {
      title: 'Move the selected point to a local origin',
      paragraph:
        'Subtract a from horizontal coordinates and f(a) from heights. This centers the same patch at (0,0). To keep it visible while it shrinks, divide both coordinate changes by the same positive radius r. Call the new coordinates u and v.',
      tex: String.raw`u=\frac{x-a}{r},\qquad v=\frac{f(x)-f(a)}{r}`,
    },
    {
      title: 'Compare the curve with its local line',
      paragraph:
        'Because x=a+ru, the right panel plots [f(a+ru)−f(a)]/r. A differentiable function differs from f(a)+f′(a)ru by an error small compared with r. Its rescaled plot therefore approaches v=f′(a)u. The slope stays visible because both axes were rescaled equally.',
      tex: String.raw`\frac{f(a+ru)-f(a)}r\longrightarrow f'(a)u`,
    },
    {
      title: 'Check the parabola without trusting a picture',
      paragraph:
        'Choose the parabola. Expanding (a+ru)²−a² gives 2aru+r²u²; division by r leaves 2au+ru². On the displayed offsets |u|≤1 the departure from the line 2au is at most r, so more zoom truly makes the normalized error small.',
      tex: String.raw`\frac{(a+ru)^2-a^2}{r}=2au+ru^2,\qquad |ru^2|\le r\ (|u|\le1)`,
    },
    {
      title: 'Try a corner that zoom cannot remove',
      paragraph:
        'Choose absolute value, centered at zero. Since r>0, |ru|/r=|u| at every scale. Its left slope stays −1 and right slope +1. No single line can match both, so continuity at the point does not supply a derivative there.',
      tex: String.raw`\frac{|ru|-|0|}{r}=|u|`,
    },
    {
      title: 'Interpret the error readout precisely',
      paragraph:
        '“Max departure” estimates the largest gap by comparing the amber curve with the displayed candidate line at sampled positions over |u|≤1, in rescaled units. For smooth examples that error falls as r shrinks. At the corner, a horizontal candidate is only a comparison line; the persistent error is not an inaccurate estimate of an existing tangent.',
      tex: String.raw`\text{normalized error}=\max_{|u|\le1}\left|\frac{f(a+ru)-f(a)}r-mu\right|`,
    },
  ],
  surface: [
    {
      title: 'Name the surface coordinates and height',
      paragraph:
        'x and y are two input coordinates on the horizontal plane. The function f(x,y)=0.28(x²−y²) gives height. P is the selected point. A height value alone does not tell the surface’s slope; first choose which input may change.',
      tex: String.raw`f(x,y)=0.28(x^2-y^2)`,
    },
    {
      title: 'Fix one input to obtain an ordinary curve',
      paragraph:
        'The orange cutting plane holds y at the selected value y₀. Its intersection with the surface is the curve g(x)=0.28x²−0.28y₀². In this one-variable view, the y term is a constant height shift. Move x to inspect different points along that same cut.',
      tex: String.raw`g(x)=f(x,y_0)=0.28x^2-0.28y_0^2`,
    },
    {
      title: 'Calculate the tangent slope on that cut',
      paragraph:
        'Differentiate g with respect to x: 0.28x² contributes 0.56x and the fixed y₀ term contributes zero. The partial-derivative symbol ∂ records which input changes while the other stays fixed. The rose tangent shows this x slope at P.',
      tex: String.raw`\frac{\partial f}{\partial x}=0.56x`,
    },
    {
      title: 'Change the fixed coordinate and test the result',
      paragraph:
        'Hold x=1 and move the cutting plane through different y values. Height changes, but the x slope remains 0.56 because changing y only shifts this family of parabolas vertically. This independence is a property of this particular f, not every surface.',
      tex: String.raw`f(1,y)=0.28(1-y^2),\qquad f_x(1,y)=0.56`,
    },
    {
      title: 'Explain why another direction can have another slope',
      paragraph:
        'If we instead fixed x and varied y, the −0.28y² term would differentiate to −0.56y. Thus a surface can curve upward in one direction and downward in another. A partial derivative answers a chosen-direction question; it is not one universal slope for the entire surface.',
      tex: String.raw`\frac{\partial f}{\partial y}=-0.56y`,
    },
  ],
  pendulum: [
    {
      title: 'Define the motion and the period',
      paragraph:
        'θ is angle from the downward vertical, L rod length, and g gravitational acceleration, here 9.81 m/s². Period means the time for one full swing back to the same phase and direction. This model uses a rigid, massless rod, a point bob, and no damping.',
      tex: String.raw`\theta=0\quad\text{at the bottom of the swing}`,
    },
    {
      title: 'Use the restoring acceleration',
      paragraph:
        'Gravity’s tangential component is −g sin θ, toward the bottom. Tangential acceleration is L times angular acceleration, giving the displayed differential equation. Two dots mean two time derivatives; trigonometric calculations use radians even though the release control is labeled in degrees.',
      tex: String.raw`L\ddot\theta=-g\sin\theta\quad\Longrightarrow\quad\ddot\theta=-\frac gL\sin\theta`,
    },
    {
      title: 'Make the small-angle approximation explicitly',
      paragraph:
        'For small angles in radians, sin θ is close to θ. Replacing it gives a linear oscillator. Try θ(t)=θ₀cos(ωt); differentiating twice gives −ω²θ. Matching the equation requires ω²=g/L. The release amplitude θ₀ does not enter this approximate angular frequency.',
      tex: String.raw`\ddot\theta\approx-\frac gL\theta,\qquad\omega=\sqrt{g/L}`,
    },
    {
      title: 'Turn angular frequency into a full-swing time',
      paragraph:
        'Cosine repeats when its phase ωt advances by 2π. Thus one period is 2π/ω=2π√(L/g). At L=1 m it predicts about 2.006 s. Doubling length multiplies this predicted period by √2, not by two.',
      tex: String.raw`T_{\rm small}=2\pi\sqrt{\frac Lg}`,
    },
    {
      title: 'Compare with the nonlinear simulation',
      paragraph:
        'Increase the release angle. The solid nonlinear model takes longer to complete a cycle than the small-angle approximation. Its period is measured from repeated downward crossings, while the dashed motion uses the derived cosine. “Prediction shortfall” is the fraction by which the small-angle period is lower than the simulated one.',
      tex: String.raw`\text{shortfall}=\frac{T_{\rm simulated}-T_{\rm small}}{T_{\rm simulated}}`,
    },
    {
      title: 'Distinguish a model curve from observed data',
      paragraph:
        'The lower panel can analyze angle observations. Two downward zero crossings delimit one full cycle; neighboring samples estimate where each crossing happened. A sample exported from this simulation checks that procedure, but only independent measurements test whether this pendulum model fits a real apparatus.',
      tex: String.raw`T_{\rm observed}=t_{\rm next\ downward\ crossing}-t_{\rm previous\ downward\ crossing}`,
    },
  ],
  harmonics: [
    {
      title: 'Start with one oscillating contribution',
      paragraph:
        'The three available components have frequency multiples 1,3,5 and amplitudes a₁,a₃,a₅. Switch off the 3× and 5× contributions to inspect the first alone. Phase t is an angle in radians; its sine gives the vertical coordinate of a rotating arrow of radius a₁.',
      tex: String.raw`s_1(t)=a_1\sin t`,
    },
    {
      title: 'Make frequency a count of turns',
      paragraph:
        'Restore the 3× contribution. As the common phase t goes from zero to 2π, this arrow turns three times while the first turns once. Its vertical contribution is a₃sin(3t). The subscript labels frequency, not a third power of the amplitude.',
      tex: String.raw`s_3(t)=a_3\sin(3t)`,
    },
    {
      title: 'Add vertical components by adding arrows',
      paragraph:
        'Put each rotating arrow’s tail at the previous arrow’s head. Their horizontal and vertical components add separately. Therefore the final endpoint’s height equals the sum of the three sine contributions, exactly the black waveform’s value at the selected phase.',
      tex: String.raw`s(t)=a_1\sin t+a_3\sin(3t)+a_5\sin(5t)`,
    },
    {
      title: 'Keep amplitude separate from instantaneous height',
      paragraph:
        'A component’s amplitude is its arrow length, or maximum possible sine height. Its height at one phase can be smaller, zero, or negative. The amplitude bars remain fixed while phase advances, because they describe the ingredients rather than the current waveform value.',
      tex: String.raw`|a_k\sin(kt)|\le a_k\quad(a_k\ge0)`,
    },
    {
      title: 'Change one ingredient and predict both views',
      paragraph:
        'Increase only the 5× amplitude or switch it off. The corresponding arrow length and spectrum bar change together, and its fast wiggles are added to or removed from the waveform. The signal is not found by adding arrow lengths; phases determine which vertical contributions reinforce or cancel.',
      tex: String.raw`s(t)-a_5\sin(5t)=a_1\sin t+a_3\sin(3t)`,
    },
    {
      title: 'State what has actually been represented',
      paragraph:
        'This is a signal deliberately constructed from three sine harmonics. Its amplitude table records those chosen coefficients; it is not a Fourier analysis of an arbitrary recording. The three views agree because they evaluate the same sum, not because their graphs have identical shapes.',
      tex: String.raw`\text{waveform value}=\text{sum of vertical arrow components}`,
    },
  ],
};
