from pathlib import Path
import re
root=Path('web/e2e')
# Replace navigation actions by their equivalent user actions in the shared menu.
named={'Sketch the derivative':'activity/sketch','Five derivative rules':'activity/reading','Derive the square rule':'activity/derivation','Adding and composing':'activity/reading','Continuity is not enough':'activity/counterexamples','Construct a vector from its normal':'activity/inverse'}
for p in root.glob('*.ts'):
 if p.name in ['lesson-navigation.ts','fixtures.ts','accessibility.ts']:continue
 s=p.read_text();old=s
 for name,value in named.items():
  pat=r"await page\s*\.getByRole\('button', \{ name: '"+re.escape(name)+r"', exact: true \}\)\s*\.click\(\);"
  s=re.sub(pat,f"await selectSection(page, '{value}');",s)
 if s!=old:p.write_text(s)
# Existing shipped activity journeys.
p=root/'rollout.spec.ts';s=p.read_text().replace("await page.getByRole('button', { name: 'Highlight q delta p', exact: true }).click();", "await page.getByLabel('How is width strip calculated?',{exact:true}).click();")
s=s.replace("  await slider(page, 'Lift the second vector · t', 1.3);", "  await selectFrame(page,11);\n  await slider(page, 'Lift the second vector · t', 1.3);")
s=s.replace("await page.getByRole('button', { name: 'Select normal equation' }).click();", "await page.getByRole('button', { name: 'Select u × v',exact:true }).click();")
p.write_text(s)
# Shared calculus template.
p=root/'calculus.ts';s=p.read_text();s=re.sub(r"      const tabs = page.getByRole\('navigation', \{ name: 'Lesson experiments' \}\),\n        steps = page.getByRole\('navigation', \{ name: 'Explanation stages' \}\);\n",'',s)
s=s.replace("await tabs.getByRole('button').nth(lab).click();",'await selectExample(page,lab);').replace("await steps.getByRole('button').nth(stage).click();",'await selectFrame(page,stage);')
s=s.replace("  const choose = async (region: string, index: number) => {", "  const choose = async (region: string, index: number) => {\n    await openPractice(page);")
s=s.replace("await page.locator('.ck-practice-details>summary').click();", 'await openPractice(page);');p.write_text(s)
# Original sum/product/chain lesson, preserving all mathematical assertions.
p=root/'combining.ts';s=p.read_text();s=re.sub(r"  const (tabs|steps) = page.getByRole\('navigation', \{ name: '[^']+' \}\);\n",'',s)
s=s.replace("await steps.getByRole('button', { name: '4 Limit', exact: true }).click();",'await selectFrame(page,3);')
s=s.replace("await tabs.getByRole('button', { name: /Multiplying/ }).click();", "await selectSection(page,'section/product');").replace("await tabs.getByRole('button', { name: /Composing/ }).click();", "await selectSection(page,'section/chain');")
s=s.replace("  await intuition.getByRole('button'", "  await openPractice(page);\n  await intuition.getByRole('button'")
s=s.replace("await page.locator('.cf-practice-details>summary').click();",'await openPractice(page);')
s=re.sub(r"await expect\(tabs.getByRole\('button', \{ name: /Composing/ \}\)\).toHaveAttribute\(\s*'aria-current',\s*'step',\s*\);", "await expect(page.getByRole('combobox',{name:'Lesson section',exact:true})).toHaveValue('section/chain');",s);p.write_text(s)
# Original exponential lesson.
p=root/'euler.ts';s=p.read_text();s=re.sub(r"  const (tabs|steps) = page.getByRole\('navigation', \{ name: '[^']+' \}\);\n",'',s)
s=s.replace("await steps.getByRole('button', { name: '3 Take the limit', exact: true }).click();",'await selectFrame(page,2);').replace("await steps.getByRole('button', { name: '4 Connect', exact: true }).click();",'await selectFrame(page,3);')
s=s.replace("await tabs.getByRole('button', { name: /Find the base/ }).click();", "await selectSection(page,'section/calibrate');").replace("await tabs.getByRole('button', { name: /Change the clock/ }).click();", "await selectSection(page,'section/clock');")
s=s.replace("  await prediction.getByRole('button'", "  await openPractice(page);\n  await prediction.getByRole('button'")
s=s.replace("await page.locator('.eu-practice-details>summary').click();", 'await openPractice(page);')
s=re.sub(r"await expect\(tabs.getByRole\('button', \{ name: /Change the clock/ \}\)\).toHaveAttribute\(\s*'aria-current',\s*'step',\s*\);", "await expect(page.getByRole('combobox',{name:'Lesson section',exact:true})).toHaveValue('section/clock');",s);p.write_text(s)
# Diagram tests still exercise their original figure-specific interactions.
p=root/'diagrams.ts';s=p.read_text()
for label,id in [('Multiplying','product'),('Adding','sum')]:
 s=re.sub(r"await page\s*\.getByRole\('navigation', \{ name: 'Ways to combine functions' \}\)\s*\.getByRole\('button', \{ name: /"+label+r"/ \}\)\s*\.click\(\);",f"await selectSection(page,'section/{id}');",s)
p.write_text(s)
# Library-wide document lessons.
p=root/'learning-library.spec.ts';s=p.read_text()
for label,id in [('Build the mathematics','derive'),('Use it yourself','check')]:
 s=re.sub(r"await page\s*\.getByRole\('navigation', \{ name: 'Reading sections' \}\)\s*\.getByRole\('button', \{ name: '"+label+r"', exact: true \}\)\s*\.click\(\);",f"await selectSection(page,'section/{id}');",s)
s=s.replace("      await expect(\n        page.locator('.document-section .katex,", "      await page.getByRole('combobox',{name:'Explanation',exact:true}).selectOption({index:await page.getByRole('combobox',{name:'Explanation',exact:true}).locator('option').count()-1});\n      await expect(\n        page.locator('.document-section .katex,")
s=s.replace("      const check = doc.sections", "      await openPractice(page);\n      const check = doc.sections")
s=re.sub(r"await page\s*\.getByRole\('navigation', \{ name: 'Reading sections' \}\)\s*\.getByRole\('button', \{ name: section.title, exact: true \}\)\s*\.click\(\);", "await selectSection(page,'section/'+section.id);",s)
s=s.replace(".document-section .document-prose > p", ".document-section .lesson-reading-frame p");p.write_text(s)
# Research chapter navigation and optional questions.
p=root/'research.ts';s=p.read_text()
s=s.replace("await page.getByRole('button', { name: /Chapters ·/ }).click();",'')
s=re.sub(r"await page\s*\.getByRole\('navigation', \{ name: 'Exploration chapters' \}\)\s*\.getByRole\('button'\)\s*\.nth\((i|6)\)\s*\.click\(\);",r"await selectExample(page,\1);",s)
s=s.replace('      const choices = page', '      await openPractice(page);\n      const choices = page')
a=s.index("  const route = page.getByRole('button', { name: /Chapters ·/ });");b=s.index("  await expect(page.locator('#research-p'))",a)
s=s[:a]+"  await selectExample(page,0);\n"+s[b:];p.write_text(s)
# Original five-derivative journey.
p=root/'product.spec.ts';s=p.read_text().replace("await page.getByRole('button', { name: '4 Take the limit', exact: true }).click();",'await selectFrame(page,3);')
s=s.replace("await page.getByRole('button', { name: /A growing cube/ }).click();", "await selectSection(page,'section/cube');").replace("await page.getByRole('button', { name: /Around the circle/ }).click();", "await selectSection(page,'section/sine');")
s=s.replace("await page.getByRole('button', { name: /Two strips and a corner/ }).click();", "await page.getByRole('button', { name: /Two strips and a corner/ }).click();")
s=re.sub(r"await expect\(page.getByRole\('button', \{ name: '4 Take the limit', exact: true \}\)\).toHaveAttribute\(\s*'aria-current',\s*'step',\s*\);", "await expect(page.getByRole('combobox',{name:'Explanation',exact:true})).toHaveValue('3');",s)
s=re.sub(r"await expect\(page.getByRole\('button', \{ name: /Around the circle/ \}\)\).toHaveAttribute\(\s*'aria-current',\s*'step',\s*\);", "await expect(page.getByRole('combobox',{name:'Lesson section',exact:true})).toHaveValue('section/sine');",s);p.write_text(s)
# Import only the helpers actually used by each test file.
for p in root.glob('*.ts'):
 if p.name=='lesson-navigation.ts':continue
 s=p.read_text();used=[name for name in ['selectSection','selectExample','selectFrame','openPractice'] if re.search(r'\b'+name+r'\(',s)]
 if used:s="import {"+','.join(used)+"} from './lesson-navigation';\n"+s
 p.write_text(s)
