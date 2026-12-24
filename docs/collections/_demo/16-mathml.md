---
title: MathML formulas
subtitle: Mathematics that the browser draws without a script
excerpt: Inline and display formulas in MathML, a light alternative to MathJax.
categories: [rich-content]
tags: [layout-default, header-base, mathml]
header_type: base
show_toc: true
---

[MathML](https://developer.mozilla.org/en-US/docs/Web/MathML) is the part of
HTML that describes formulas. Browsers draw it themselves, so this page needs
no setting in its front matter and loads no math script. The
[math guide]({{ '/docs/rich-content' | relative_url }}#math) helps you choose
between MathML and MathJax.

## Inline and display formulas

These are the formulas of the
[MathJax demo]({{ '/demo/04-hero-project' | relative_url }}#mathematics), so you
can compare both.

{% capture formulas_source %}
Euler's identity <math><msup><mi>e</mi><mrow><mi>i</mi><mi>π</mi></mrow></msup><mo>+</mo><mn>1</mn><mo>=</mo><mn>0</mn></math> is an inline formula.

<math display="block">
  <munderover>
    <mo>∑</mo>
    <mrow><mi>n</mi><mo>=</mo><mn>1</mn></mrow>
    <mi>∞</mi>
  </munderover>
  <mfrac>
    <mn>1</mn>
    <msup><mi>n</mi><mn>2</mn></msup>
  </mfrac>
  <mo>=</mo>
  <mfrac>
    <msup><mi>π</mi><mn>2</mn></msup>
    <mn>6</mn>
  </mfrac>
</math>
{% endcapture %}

{{ formulas_source | strip }}

{% include demo-source.html code=formulas_source label="View formula source" %}

## Matrix

A matrix is a table between two parentheses. The `overflow-x-auto` class lets
a wide formula scroll on small screens.

{% capture matrix_source %}
<div class="overflow-x-auto py-1">
  <math display="block">
    <mi>R</mi>
    <mo>=</mo>
    <mrow>
      <mo>(</mo>
      <mtable>
        <mtr>
          <mtd><mi>cos</mi><mspace width="0.2em"></mspace><mi>θ</mi></mtd>
          <mtd><mo form="prefix">−</mo><mi>sin</mi><mspace width="0.2em"></mspace><mi>θ</mi></mtd>
        </mtr>
        <mtr>
          <mtd><mi>sin</mi><mspace width="0.2em"></mspace><mi>θ</mi></mtd>
          <mtd><mi>cos</mi><mspace width="0.2em"></mspace><mi>θ</mi></mtd>
        </mtr>
      </mtable>
      <mo>)</mo>
    </mrow>
  </math>
</div>
{% endcapture %}

{{ matrix_source | strip }}

{% include demo-source.html code=matrix_source label="View matrix source" %}
