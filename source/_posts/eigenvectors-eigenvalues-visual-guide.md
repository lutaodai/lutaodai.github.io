---
title: "Eigenvectors and Eigenvalues: Finding the Directions That Stay"
date: 2026-12-22 21:00:00
updated: 2026-12-22 21:00:00
revision_tracking: git
description: "An interactive introduction to eigenvectors and eigenvalues: discover invariant directions, signed scaling, and why a good choice of basis simplifies a linear transformation."
categories: "Visual Mathematics"
tags: ["linear algebra", "eigenvectors", "eigenvalues", "visualization"]
mathjax: true
comment: true
---

A matrix can stretch, rotate, reflect, or flatten a picture. Most arrows in that picture change the line they point along. But some arrows are special: after the transformation, their images still lie on the original line.

Those arrows are **eigenvectors**. The number that tells us how each one scales is its **eigenvalue**.

The easiest way to understand this is to find one yourself.

<!--more-->

## First, find a direction that stays

In the diagram below, the **blue arrow** is an input vector $v$. The **orange arrow** is its image $Av$ after applying the matrix $A$. Both begin at the origin. The dashed line extends the blue arrow in both directions.

Choose **Stretch**, then drag the blue handle or use the angle slider. Can you find a position where the orange arrow lies on the dashed line?

{% raw %}
<div class="eigen-embed" id="eigen-exploration" style="margin: 1.8em 0;">
<iframe id="eigen-frame" src="/visualizations/eigenvectors/?embed=1" title="Interactive exploration of eigenvectors and eigenvalues" width="100%" height="940" loading="lazy" style="display:block; width:100%; border:0; border-radius:12px; background:#10161c;"></iframe>
<p style="font-size:0.9em;"><a href="/visualizations/eigenvectors/" target="_blank" rel="noopener">Open the full-page exploration</a> · All examples run in your browser.</p>
<noscript><p>The interactive diagram needs JavaScript. The worked examples below explain the same transformations without it.</p></noscript>
</div>
<script src="/js/eigen-embed.js" defer></script>
{% endraw %}

At most angles, the orange arrow sits off the line. Two lines are different:

- **The horizontal line:** the arrow keeps its orientation and doubles in length.
- **The vertical line:** the arrow keeps its orientation and shrinks to half its length.

The matrix in this example is

$$
A=\begin{pmatrix}2&0\\0&\tfrac12\end{pmatrix}.
$$

It doubles the horizontal component of every vector and halves the vertical component. A diagonal arrow contains both components, so their relative sizes change and the arrow generally turns. A horizontal or vertical arrow has only one of those components. There is no competition between different scaling factors.

That is what makes these directions special.

## Put a name to what you just saw

For an eigenvector, the full matrix transformation has the same effect as multiplying the vector by a single number:

$$
\boxed{Av=\lambda v,\qquad v\ne 0.}
$$

Here $v$ is an **eigenvector**, and $\lambda$ is its corresponding **eigenvalue**.

In our first example,

$$
A\begin{pmatrix}1\\0\end{pmatrix}
=2\begin{pmatrix}1\\0\end{pmatrix},
\qquad
A\begin{pmatrix}0\\1\end{pmatrix}
=\tfrac12\begin{pmatrix}0\\1\end{pmatrix}.
$$

The eigenvalues are $2$ and $\tfrac12$. The first direction expands; the second contracts.

Why exclude the zero vector? Every matrix sends zero to zero, so $A0=\lambda 0$ holds for *every* scalar $\lambda$. Allowing it would tell us nothing about the transformation.

Why does the visualization use arrows of length one? Length is irrelevant to whether a vector is an eigenvector. If $Av=\lambda v$, then for any nonzero scalar $c$,

$$
A(cv)=cAv=\lambda(cv).
$$

So an eigenvector identifies a whole line of nonzero vectors. Reversing the **input** arrow also leaves its eigenvalue unchanged: both $v$ and $-v$ scale by the same $\lambda$.

## An eigenvalue is a signed scale

“An eigenvector does not change direction” is a useful first approximation, but it misses two important cases. The reliable definition is always $Av=\lambda v$.

| Eigenvalue | What happens to the vector? |
|---|---|
| $\lambda>1$ | Same orientation, greater length |
| $0<\lambda<1$ | Same orientation, shorter length |
| $\lambda=1$ | Exactly unchanged |
| $\lambda<0$ | Reversed orientation; length multiplied by $|\lambda|$ |
| $\lambda=0$ | Sent to the origin |

### A negative eigenvalue flips the arrow

Choose **Reflection** and set the angle to **90°**. The blue arrow points up, while the orange arrow points down. They are on the same line, even though they face opposite ways.

The transformation is

$$
A=\begin{pmatrix}1&0\\0&-1\end{pmatrix},
\qquad
A\begin{pmatrix}0\\1\end{pmatrix}
=-\begin{pmatrix}0\\1\end{pmatrix}.
$$

The vertical direction has eigenvalue $-1$. Its vectors reverse orientation without changing length. The horizontal direction has eigenvalue $1$ and is unchanged.

A negative eigenvalue is therefore not a “negative length.” Its magnitude describes the length change; its sign describes the orientation.

### A zero eigenvalue makes the image disappear

Choose **Collapse** and point the blue arrow straight up. The orange arrow shrinks to the origin:

$$
A=\begin{pmatrix}1&0\\0&0\end{pmatrix},
\qquad
A\begin{pmatrix}0\\1\end{pmatrix}
=\begin{pmatrix}0\\0\end{pmatrix}
=0\begin{pmatrix}0\\1\end{pmatrix}.
$$

The input vector is nonzero, so it is a valid eigenvector with eigenvalue $0$. The output has no direction, but it still satisfies the defining equation.

This also reveals something structural: the transformation has erased the input's vertical component. You cannot recover it from the output. For a square matrix, having a zero eigenvalue is equivalent to being noninvertible.

## The special directions need not be the coordinate axes

Now choose **Tilted axes**. The matrix is

$$
A=\begin{pmatrix}2&1\\1&2\end{pmatrix}.
$$

Horizontal and vertical vectors no longer stay on their original lines. Try **45°** and **135°** instead. You will find two diagonal eigenvector directions:

$$
u_1=\begin{pmatrix}1\\1\end{pmatrix},
\qquad
u_2=\begin{pmatrix}1\\-1\end{pmatrix}.
$$

Direct multiplication gives

$$
Au_1=3u_1,\qquad Au_2=u_2.
$$

Along the rising diagonal, the transformation stretches by a factor of $3$. Along the falling diagonal, it leaves vectors unchanged. The visualization uses unit-length representatives of these same directions; the eigenvalues do not depend on that normalization.

Turn on **Show transformed circle**. The circle consists of every unit input vector; the orange ellipse is the set of their images. For this particular symmetric matrix, the two perpendicular eigenvector directions are also the ellipse's principal axes. This is a property of this example, not a rule for arbitrary matrices: in general, ellipse-axis geometry is described by singular vectors and singular values.

## Why finding these directions is useful

The real payoff comes when we use the eigenvectors as building blocks.

The two diagonal vectors above form a basis of the plane. Any vector $x$ can therefore be written uniquely as

$$
x=\alpha u_1+\beta u_2.
$$

Because the transformation is linear,

$$
Ax=\alpha Au_1+\beta Au_2
=3\alpha u_1+\beta u_2.
$$

The transformation simply triples one coefficient and leaves the other alone. In this basis, two apparently coupled coordinate equations become independent scalar multiplications.

For a concrete example, the horizontal vector can be decomposed as

$$
\begin{pmatrix}1\\0\end{pmatrix}
=\tfrac12u_1+\tfrac12u_2.
$$

After applying $A$,

$$
A\begin{pmatrix}1\\0\end{pmatrix}
=\tfrac32u_1+\tfrac12u_2
=\begin{pmatrix}2\\1\end{pmatrix}.
$$

The horizontal vector turns because its two eigenvector components scale differently.

Repeated application becomes especially easy to understand:

$$
A^k x=3^k\alpha u_1+\beta u_2.
$$

For $\alpha\ne0$, the component along $u_1$ eventually dominates, so the **line** of $A^k x$ approaches that diagonal. If $\alpha=0$, it never does: the vector remains on the other eigendirection. The starting vector matters.

This is the basic reason eigenvectors are useful when studying repeated transformations and linear dynamical systems: they separate the evolution into modes with their own scaling factors.

## Does every matrix have these directions?

Choose **Rotation**. Every blue vector turns counterclockwise by $90°$. No matter where you point it, its orange image is perpendicular to it.

There is no nonzero **real** vector satisfying $Av=\lambda v$ for a real $\lambda$. This matrix has no real eigenvectors.

The qualification “real” matters. Its eigenvalues are $i$ and $-i$ over the complex numbers. Those complex eigenvectors are not ordinary arrows in the real plane shown here.

At the opposite extreme, choose **Uniform scale**. The matrix is $A=2I$. Every nonzero vector satisfies $Av=2v$, so **every direction** is an eigenvector direction, all sharing the eigenvalue $2$.

There is also an intermediate possibility: a matrix can have eigenvectors without having enough independent ones to form a basis. For example, the shear

$$
S=\begin{pmatrix}1&1\\0&1\end{pmatrix}
$$

has only the horizontal eigenvector line, with eigenvalue $1$. Indeed, $S(x,y)=(x+y,y)$ can equal $(x,y)$ only when $y=0$. Its sole eigenvalue is $1$, repeated twice, but it does not have two independent eigenvectors.

So the convenient “independent scaling along a basis” description applies exactly when the matrix is **diagonalizable over the field we are using**. It is not guaranteed for every matrix.

## From the picture to the calculation

Once you know what you are looking for, the algebra has a clear purpose. Rearrange the definition:

$$
Av=\lambda v
\quad\Longleftrightarrow\quad
(A-\lambda I)v=0.
$$

We want a nonzero solution $v$. For a square matrix, such a solution exists exactly when $A-\lambda I$ is singular, which gives

$$
\det(A-\lambda I)=0.
$$

For the tilted-axes example,

$$
\det\begin{pmatrix}2-\lambda&1\\1&2-\lambda\end{pmatrix}
=(2-\lambda)^2-1
=(\lambda-1)(\lambda-3).
$$

The eigenvalues are $1$ and $3$, precisely the scale factors we observed. Substituting each one into $(A-\lambda I)v=0$ then recovers its eigenvector direction.

The determinant equation is a way to *find* the scales. The geometric meaning is the relationship it came from: **on an eigenvector, applying the matrix is equivalent to multiplying by one scalar.**

## Check your intuition

Before revealing the answers, predict what each statement implies.

1. An arrow returns on its original line with twice the length and the opposite orientation. What is its eigenvalue?
2. A matrix sends a nonzero vector to zero. Does that make the input an eigenvector?
3. A $2\times2$ matrix has eigenvalue $1$ twice. Must it leave every vector unchanged?
4. In the tilted-axes example, must every starting vector eventually approach the expanding diagonal under repeated application?

{% raw %}
<details style="margin:1.5em 0; padding:1em 1.2em; border:1px solid #89939d; border-radius:8px;">
<summary style="cursor:pointer; font-weight:600;">Reveal the answers</summary>
<ol>
<li><strong>−2.</strong> The magnitude gives the length factor; the sign records reversal.</li>
<li><strong>Yes.</strong> The input is nonzero and satisfies Av = 0v. Its eigenvalue is zero.</li>
<li><strong>No.</strong> The shear above has that repeated eigenvalue, yet moves every vector with a nonzero vertical component.</li>
<li><strong>No.</strong> A vector entirely on the eigenvalue-1 line stays there. The expanding component must be present initially.</li>
</ol>
</details>
{% endraw %}

When you next encounter an eigenvalue equation, picture the two arrows. Ask which nonzero inputs stay on their line, whether their images reverse or disappear, and by what factor they scale. The symbols then describe something you already know how to see.
