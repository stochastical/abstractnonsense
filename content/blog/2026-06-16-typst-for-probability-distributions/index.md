---
title: A Typst package for probability distributions
tags:
- mathematics
- typst
date: 2026-06-16
description: |
  Learning the Typst programming language by building a package for probability distribution sampling.
---

I've been a big fan of [Typst](https://typst.app) for a while now. It's a sane typesetting engine that aims to replace LaTeX, but it's also equipped with a powerful scripting language that enables literate programming. The killer feature is a single, small binary with an incremental compiler that enables real-time previews. No more horrifically sized LaTeX distribution installs and long compilation passes!

Of course, having a powerful scripting language means you can do fun things: like bake in random variate sampling and probability distributions. To that end, I've written a Typst package called [`distro`](https://typst.app/universe/package/distro) ([GitHub](https://github.com/stochastical/distro)) that uses pure Typst to define and sample from some common probability distributions.

This library is still in early development so please exercise caution. Whilst it is written in Rust, Typst is not designed for robust statistical use, and built-in functions like [`calc.binom`](https://github.com/typst/typst/blob/d101c2f507acd2e680a187735c5c201094e00077/crates/typst-library/src/foundations/calc.rs#L623) overflow quickly. For any missing pieces, or feature requests, please open a GitHub Issue!

Using `distro` is pretty straightforward in Typst:

```typst
#import "@preview/distro:0.2.0": normal
#import calc: sqrt, pi

#{
  let Z = normal.new(mean: 0, std: 1)
  assert((Z.mean, Z.variance) == (0, 1))
  assert(normal.pdf(Z)(0) == 1 / sqrt(2 * pi))
}
```

The inspiration behind `distro` was to explore literate programming in Typst. There's a lot more to be said about literate programming, especially in a world full of incomprehensible AI-generated code, but I'll leave that discussion for another day.

## Plotting distributions

Since Typst has first-class data structures, it's also pretty easy to pipe a sample of the PMF/PDF and CDF functions into a plotting engine (e.g. [`simple-plot`](https://typst.app/universe/package/simple-plot/) built on top of [`cetz`](https://github.com/cetz-package/cetz)).

You can click on an image in the panel below to see the corresponding source code.

### Discrete distributions

<div class="image-gallery">
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/bernoulli.typ"><img src="gallery/bernoulli.svg" width="458" height="256" alt="Bernoulli PMF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Bernoulli</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/binomial.typ"><img src="gallery/binomial.svg" width="495" height="257" alt="Binomial PMF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Binomial</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/categorical.typ"><img src="gallery/categorical.svg" width="458" height="257" alt="Categorical PMF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Categorical</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/geometric.typ"><img src="gallery/geometric.svg" width="495" height="257" alt="Geometric PMF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Geometric</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/poisson.typ"><img src="gallery/poisson.svg" width="495" height="257" alt="Poisson PMF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Poisson</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/discrete-uniform.typ"><img src="gallery/discrete-uniform.svg" width="463" height="257" alt="Discrete Uniform PMF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Discrete Uniform</figcaption></figure>
</div>

### Continuous distributions

<div class="image-gallery">
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/beta.typ"><img src="gallery/beta.svg" width="492" height="256" alt="Beta distribution PDF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Beta</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/continuous-uniform.typ"><img src="gallery/continuous-uniform.svg" width="462" height="256" alt="Continuous Uniform distribution PDF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Continuous Uniform</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/exponential.typ"><img src="gallery/exponential.svg" width="500" height="257" alt="Exponential distribution PDF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Exponential</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/gamma.typ"><img src="gallery/gamma.svg" width="495" height="257" alt="Gamma distribution PDF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Gamma</figcaption></figure>
<figure><a href="https://github.com/stochastical/distro/blob/main/docs/gallery/normal.typ"><img src="gallery/normal.svg" width="477" height="257" alt="Normal distribution PDF (left) and CDF (right)" loading="lazy" decoding="async"></a><figcaption>Normal</figcaption></figure>
</div>

## Programming in Typst

Typst [espouses](https://typst.app/docs/reference/scripting/) functional-style programming and expression based control flow. However, due to its nature as a presentation-layer programming language, it also makes some compromises. Namely: Typst is dynamically typed and variables are mutable.

On the whole, Typst is quite an expressive language for literate programming and communication. Presentation markup is a first-class citizen and can be styled and otherwise interact freely with executable code.

That means you can do something like the following: provide a uniform random variate from a pseudo-random number generator package (such as [suiji](https://typst.app/universe/package/suiji/)) and sample from the distribution using `distro`:

```typst
#import "@preview/distro:0.2.0": categorical
#import "@preview/suiji:0.5.1": gen-rng-f, uniform-f

#let Cat = categorical.new((0.1, 0.3, 0.2, 0.4))

// Random variate generation
#let n_samples = 1000
#let counts = (0,) * Cat.weights.len()
#let (rng, u) = (gen-rng-f(42), none)
#for _ in range(n_samples) {
  (rng, u) = uniform-f(rng)
  let result = categorical.sample(Cat, u)
  counts.at(result) += 1
}
```

You can then manipulate the data and output a *content block* in the form of a frequency table:

```typst
#table(
  columns: (auto, auto, auto),
  inset: 10pt,
  align: center,
  [*Category*], [*Count*], [*%*],
  ..for (i, count) in counts.enumerate() {
    (
      [#i],
      [#count],
      [#(calc.round(count / n_samples * 100, digits: 1))%],
    )
  },
)
```

See [`examples/sampling.typ`](https://github.com/stochastical/distro/tree/2da64ef06c45b953e3aaf24097255576fd9ad25e/examples) for further examples.

Currently, Typst doesn't support custom types and associated methods. To work around this, we can use loosely typed dictionaries and free functions. Consider the following implementation of the PMF for a Poisson distribution, uniquely determined by its rate parameter λ.

```typst
#import calc: exp, ln
#import "../function/gamma.typ": ln-gamma

/// Poisson distribution
/// - rate (float): Rate parameter $lambda>0$
/// -> dictionary
#let new(rate) = {
  assert(rate > 0.0, message: "Rate parameter " + str(rate) + " must be positive.")
  (λ: rate, mean: rate, variance: rate)
}

/// Poisson distribution PMF
/// $ p(k; lambda) = lambda^k e^(-lambda) / k! = exp(k ln(lambda) - lambda - ln(Gamma(k + 1))) $
/// - `(λ: λ)` (dictionary): A dictionary representing the Poisson distribution
/// -> function
#let pmf((λ: λ)) = {
  k => {
    assert(
        k >= 0.0, 
        message: "The Poisson distribution is only defined for non-negative integers"
    )

    exp(k * ln(λ) - λ - ln-gamma(k + 1))
  }
}
```

Typst supports pattern matching in function signatures, which I'm abusing here to provide a loose form of type safety. If the user tries to call `pmf` with an argument that doesn't have the expected Poisson structure, it will throw an error. I'm also defining the functions with an inner lambda expression, to allow easier currying.

Alternatively, you can embed functions directly inside a dictionary. However, since Typst's syntax disambiguates method calls on built-in types from dictionary field access, you have to wrap the function in parentheses, resulting in the somewhat ugly `(poisson.pmf)(k)`. I'm also not clear whether this pattern incurs a performance penalty.

Note that, since Typst supports Unicode variable names, we use the Unicode character λ to represent the rate parameter. Unlike e.g. Julia, there's no native support for typing Unicode special characters.

## Typstsetting mathematics

The hardest thing about Typst's math mode is that it rewires a lot of the muscle memory you acquire from a lifetime of LaTeX. However, despite my initial dubiousness, I must say that I do prefer Typst's syntax; it's faster and more natural looking. As a brief collation of the differences:

- Grouping uses parentheses instead of braces, e.g. `x^{n+1}` becomes `x^(n+1)`.
- Runs of characters are resolved as an identifier, so predefined expressions like `ln`, `exp`, `alpha` don't need backslash escaping.
- Fractions use the `/` symbol and parantheses can be omitted (e.g. `\frac{\pi^2}{6}` is `$pi^2/6$`)
- Repeated capital Latin characters are rendered in blackboard-bold (e.g. `NN` is `\mathbb{N}`)
- Operators can be typed in ASCII form and mapped idiomatically to their glyph representation (e.g. `>=` and `->` become `\ge` and `\to`).
- Symbol variants are namespaced with dots (e.g. `square.filled`)
- Text inside formulas is quoted to escape math mode (e.g. `$x in NN "is a natural number"$`)
- Matrices, case statements, and aligning equations is frictionless and don't require explicit environments.

## Plugins and interoperability

The language is still in its infancy so expect some flux and the occasional breaking change. However, there's also a wonderful and passionate community that's established a Typst ecosystem. There are packages for [plotting](https://github.com/cetz-package/cetz), [diagramming](https://typst.app/universe/package/fletcher/) (yes, including commutative diagrams), and even a cool [terminal emulator](https://typst.app/universe/package/conch/)!

The [`tinymist` extension](https://github.com/Myriad-Dreamin/tinymist) for VS Code provides an LSP and live preview editor. I've been using this to write my maths notes and it's been an absolute joy.

The ever-trusty [Pandoc](https://pandoc.org/MANUAL.html#typst) supports a limited subset of Typst for document conversion. And Quarto supports embedding [executable](https://quarto.org/docs/reference/formats/typst.html#execution) code into their notebooks with Typst as an [output format](https://quarto.org/docs/output-formats/typst.html).

Typst has recently started to support HTML export and more support is in the works. For beautiful, dog-fooded documentation, see the official [docs](https://typst.app/docs/).

### Package management in Typst

Typst uses a GitHub [monorepo](https://github.com/typst/packages) to store all publicly available packages in the [Typst Universe](https://typst.app/universe/) repository. To submit a new package (or version of an existing package) you fork the main repo and submit a PR. You can also install packages locally and support for private indexes is in the works.

I wrote a little [`nushell`](https://www.nushell.sh) script that runs inside a GH [Workflow](https://github.com/stochastical/distro/blob/main/.github/workflows/release.yml) to help me tag releases and copy over the required files into the required folder structure. I've been really enjoying nushell for quick-and-dirty scripts. Sure, it's not portable. But it's exactly what I'd have expected the platonic ideal of the shell's "everything is pipeable" ethos to be.
