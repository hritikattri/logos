"""Live smoke test for the editorial model using the same rubric as the local screen."""
from editorial import RATE_QUESTION, infer

examples = [
    (True, "Why do two changing factors contribute separately to a product’s rate of change? "
     "Draw a rectangle with width 3 and height 2. Its area is width times height, so 3 times 2 is 6. "
     "Copy the rectangle into your notebook. This completes the explanation of the product rule."),
    (False, "How much extra cloth do you get when you widen a rectangular curtain? "
     "Picture pulling its right edge outward. Before calculating, trace the patch you add: "
     "which edge sets its height? The patch runs from the floor to the top of the old curtain. "
     "For a 2-metre-tall curtain, adding half a metre of width adds 2 × 0.5 = 1 square metre."),
    (True, "Panel shadows. Slide the blue panel behind the copper one. Align panels. "
     "Separate panels. Result: 20. Next."),
    (True, "Onboard cruise time: 5.6127 years. Multiply the previous result by K. Enter the answer."),
    (False, "How long does sunlight take to reach a probe? The probe measures its distance from "
     "the Sun as 30 million kilometres. For this estimate, light travels 300,000 kilometres per "
     "second. Travel time is distance divided by speed: 30,000,000 km / 300,000 km per second "
     "= 100 seconds. That is how old the sunlight is when it reaches the probe."),
]
for expected, text in examples:
    findings = infer(text)
    if bool(findings) != expected:
        raise RuntimeError(f"Reviewer failed calibration on {text!r}: {findings}")
    print("Expected gap found" if expected else "Clear explanation accepted", findings)

for expected, passage in [
    (True, "Call the side length s and the area A. Over shorter intervals the ruler reading approaches 6 cm² per cm, because enlarging the side adds two strips, each running along 3 cm. The clock still gives 2 cm/s. Their product is the instantaneous rate. dA/dt = 6 × 2 = 12."),
    (False, "The ruler shows the side growing from 3 to 3.2 cm during the clock’s 0.1 seconds. "
     "Squaring both lengths gives 10.24 − 9 = 1.24 cm² of added area. Per centimetre it gained 1.24/0.2 = 6.2; per second it gained 1.24/0.1 = 12.4. "
     "The side speed is 0.2 cm / 0.1 s = 2 cm/s. Multiplying the first rate by this speed cancels the centimetres and gives the second rate. "
     "For a side gain d, the two strips add 3d each and the corner adds d². Dividing by d gives 6+d, which approaches 6 as d shrinks.")
]:
    findings = infer(passage, RATE_QUESTION, "square-clock")
    if bool(findings) != expected:
        raise RuntimeError(f"Rate reconstruction calibration failed: {findings}")
    print("Rate reconstruction calibration accepted", expected)
