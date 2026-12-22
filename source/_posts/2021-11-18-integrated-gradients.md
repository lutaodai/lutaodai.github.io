---
title: "Integrated Gradients"
date: 2021-11-18 16:53:00
updated: 2021-11-18 16:53:00
description: "How integrated gradients attributes predictions to inputs, with sensitivity, completeness, and path-based explanations."
categories: "Explainable AI"
tags: "paper"

comment: true
mathjax: true
---

The paper (Sundararajan, Taly et al. 2017) identifies two axioms – *sensitivity* and *implementation invariance* that attribution methods ought to satisfy. Based on the axioms, the authors designed a new attribution method called *integrated gradients*. The method requires no modification to the original model and needs only a few calls to the standard gradient operator.

<!--more-->

**Notations**

Symbol|Meaning
:-:|-
$F$|a function that maps $\mathbb{R}^n\rightarrow[0,1]$
$x$| inputs $x=(x_1,\dots,x_n)\in\mathbb{R}^n$
$x'$| baseline input $\in\mathbb{R}^n$


---

<br/>

# Two Axioms

They found that other feature attribution methods in literature break at least one of the two axioms, including DeepLift, LRP, deconvolutional networks and guided backpropagation. In fact, the paper points out that methods based on gradients of the output with respect to inputs (backpropagation) and without a referencing baseline break the axiom of sensitivity.

**Idea 1: the axiom of sensitivity (a)**

For every input and baseline that differ in one feature but have different predictions then the differing feature should be given a non-zero attribution.

**Idea 1a: gradients violate sensitivity**

Because of *gradient saturation*. The lack of sensitivity causes gradients to focus on irrelevant features. An example from Hung-yi Lee’s [tutorial](https://www.youtube.com/watch?v=pNpk6DPYUh8):

Long noses are important features for elephants. Within a certain range (say 0.5 m to 1 m), the longer the nose, the more likely the animal is an elephant

$$
\left.\frac{\partial\text{elephant}}{\partial\text{length of the nose}}\right|_{\text{0.5m}\leq\text{length of the nose}\leq\text{1m}}=W\neq 0
$$

However, when the length of noses is greater than 1 m, the marginal contribution of this feature becomes close to none, and other features become more salient.

$$
\left.\frac{\partial\text{elephant}}{\partial\text{length of the nose}}\right|_{\text{length of the nose}\gt\text{1m}}\approx0
$$

**Idea 2: the axiom of implementation invariance**

Two networks are *functionally equivalent* if their outputs are equal for all inputs, despite having very different implementations. Intuitively if the two networks are functionally equivalent, the results of attribution methods should be identical.

**Idea 2a: the chain rule for gradients is essentially about implementation invariance**

$$
\frac{\partial f}{\partial g}=\frac{\partial f}{\partial h}\cdot\frac{\partial h}{\partial g}
$$

where $g$ and $f$ can be thought of as the input and output of a system, and $h$ being some implementation detail of the system. The gradient of output $f$ to $g$ can be computed either directly by $\partial f/\partial g$, ignoring the intermediate function $h$ or by invoking the chain rule via $h$.

**Idea 2b: methods with discrete gradients break the axiom of implementation invariance**

Methods like LRP and DeepLift break this axiom because the chain rule does not hold for discrete gradients in general.

The scalar ratios would cancel when their denominators are nonzero; the issue is the multivariate propagation rule.

Therefore, these methods fail to satisfy implementation invariance.

---

<br/>

# Integrated Gradients (IG)

**Idea 3: the formulation of integrated gradients**

They consider a straight-line path in $\mathbb{R}^n$ from the baseline $x'$ to the input $x$ and compute the gradients at all points along the path. Integrated gradients are obtained by cumulating these gradients.

The integrated gradient along the ith dimension for an input $x$ and baseline $x'$ is defined as follows. Here, $\partial F(x)/\partial x_i$ is the gradient of $F(x)$ along the ith dimension.

$$\text{IntegratedGrads}_i (x)∷=(x_i-x_i')\times\int_{\alpha=0}^1\frac{\partial F(x'+\alpha\times (x-x'))}{\partial x_i}d\alpha$$

Comment: along the straight-line path $\gamma(\alpha)=x'+\alpha(x-x')$, the equation is equivalent to

$$\int_\gamma\frac{\partial F(\mathbf{u})}{\partial u_i}du_i$$

**Idea 4: IG satisfies an axiom called completeness**

The axiom of completeness: the attributions add up to the difference between the output of $F$ at the input $x$ and the baseline $x'$.
IG satisfies the axiom of sensitivity because *completeness and zero attribution to unchanged coordinates imply Sensitivity(a) for IG* for this attribution method. This is because Sensitivity refers to a case where the baseline and the input differ only in one variable, for which Completeness asserts that the difference in the two output values is equal to the attribution to this variable.

If $F: \mathbb{R}^n\rightarrow\mathbb{R}$ is continuously differentiable in a neighborhood of the path, then

$$
\sum_{i=1}^n \text{IntegratedGrads}_i(x)=F(x)-F(x')
$$

*Intuition*: even though $F$ is a high-dimensional function, $F_{x'\rightarrow x}$ is a line (or path). The difference in the elevation of the function $F(x)-F(x')$ is the net effect (i.e., sum) of each feature’s marginal contribution to the total change of elevation. Therefore, it is the sum of integrations rather than performing integration sequentially.

*Mathematically speaking*, applying gradient theorem to line integral:

$$
F(\gamma(1))-F(\gamma(0))=\int_\gamma \nabla F(\mathbf{x})\cdot d\mathbf{x}
=\int_\gamma\sum_{i=1}^n\frac{\partial F(\mathbf{x})}{\partial x_i}dx_i
=\sum_{i=1}^n\int_\gamma\frac{\partial F(\mathbf{x})}{\partial x_i}dx_i
$$

For more discussion please refer to (Lerma and Lucas 2021).

If there is a baseline near zero ($F(x')\approx 0$), then there is an interpretation of the resulting attributions that ignores the baseline and amounts to the distribution of the output to the individual input features.

---

<br/>

# The Uniqueness of IG

**Idea 5: perturbation can be unnatural**

Perturbation can be unnatural. Therefore, the drop in the evaluation metric is coupled by feature importance and artifacts i.e., sampling from a new data distribution, especially where feature interactions exist and are important.

Authors found out that every empirical evaluation technique they could think of could not differentiate between artifacts that stem from perturbing the data, a misbehaving model, and a misbehaving attribution method. This observation supports the axiomatic approach in designing a good attribution method.

**Idea 6: the definition of path methods**

<p align="center">
<img alt="Illustration of attribution paths between a baseline and an input." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/path_method.4dx4pb46bpj4.png" width="55%" align="center">
<b>Image source: (Sundararajan, Taly et al. 2017)</b>
</p>



Attribution methods based on path integrated gradients are collectively known as *path methods*.

Let $\gamma=(\gamma_1,…,\gamma_n ):[0,1]→\mathbb{R}^n$ be a smooth function specifying a path in $\mathbb{R}^n$ from the baseline $x'$ to the input $x$, i.e.,$ \gamma(0)=x' $and $\gamma(1)=x$.

Formally:

$$\text{PathIntegratedGrads}_i^\gamma(x)::=\int_{\alpha=0}^1\frac{\partial F(\gamma(\alpha))}{\partial\gamma_i(\alpha)}\frac{\partial\gamma_i(\alpha)}{\partial\alpha}d\alpha$$

where $\partial F(x)/\partial x_i$ is the gradient of $F$ along the ith dimension at $x$.

Notice that integrated gradients is a path method for the straight-line path specified

$$
\gamma(\alpha)=x'+\alpha\times(x-x'),\alpha\in[0,1]
$$

**Idea 6a: all path methods satisfy Implementation Invariance**

This is from the fact that they are defined using the underlying gradients, which do not depend on the implementation. As pointed out in Idea 2a, the chain rule is essentially about implementation invariance.

**Idea 6b: all path methods satisfy completeness**

As discussed previously, if $F:\mathbb{R}^n→\mathbb{R}$ is continuously differentiable in a neighborhood of the path, then

$$\sum_{i=1}^n\text{PathIntegratedGrads}_i^\gamma(x)=F(x)-F(x')$$

**Idea 6c: all path methods satisfy Sensitivity (a)**

For paths that hold unchanged coordinates fixed, completeness implies sensitivity (a): only the differing coordinate can receive a nonzero attribution.

**Idea 7: path methods are the only methods to satisfy certain desirable axioms**

**Idea 7a: the axiom of Sensitivity (b)** **(Friedman 2004)**

Also called the axiom of dummy. If the function implemented by the deep work does not depend mathematically on some variable, then the attribution to that variable is always zero.

**Idea 7b: the axiom of linearity**

Suppose that we linearly composed two deep networks modeled by the functions functions $f_1$ and $f_2$ form a third network that models the function $a×f_1+b×f_2$, then the weighted sum of the attributions for $f_1$ and $f_2$ with weights $a$ and $b$ respectively.
Intuitively, we would like the attributions to preserve any linearity within the network.

**Idea 7c: Characterizing attribution methods through paths.** **(Friedman 2004)**

The path-based characterization requires the assumptions of the cost-sharing framework; the four axioms alone should not be read as an unrestricted uniqueness claim. Mixtures of path methods also preserve these axioms.

Integrated gradients correspond to a cost-sharing method called Aumann-Shapley. This argument is proven in Theorem 1 of (Friedman 2004).

**Idea 8: Integrated gradients and symmetry-preserving paths**

**Idea 8a: the definition of symmetry-preserving**

Symmetry-preserving: $x$ and $y$ are symmetric w.r.t. $F$ if and only if $F(x,y)=F(y,x)$ for all values of $x$ and $y$.

It is natural to ask for symmetry-preserving attribution methods because if two variables play the same role in the network (i.e., they are symmetric and have the same values in the baseline and the input) then they ought to receive the same attribution.

**Idea 8b:** **Conditions for symmetry-preserving paths**

Please refer to (Sundararajan, Taly et al. 2017) for the original argument and (Lerma and Lucas 2021) for the conditions on symmetry-preserving paths.

---

<br/>

# Integrated Gradients Approximation

$$\text{IntegratedGrads}_i^{\text{approx}}(x)::=(x_i-x_i')\times\sum_{k=1}^m\frac{\partial F\left( x'+\frac{k}{m}\times(x-x') \right) }{\partial x_i}\times\frac{1}{m}$$

where $m$ is the number of steps in the Riemann approximation of the integral. The default approximation method in Captum is Gauss-Legendre quadrature. Gauss-Legendre quadrature is a deterministic integral approximation routine based on discretizing the integral.

$$\int_{-1}^{1}f(x)dx\approx\sum_{k=1}^K w_k f(x_k)$$

The integral of $f(x)$ over the interval $[-1,1]$ is approximated by the weighted sum of $K$ terms. Gauss-Legendre quadrature determines both the $K$ sampling points and their corresponding weights.

---

<br/>

**References**

- Friedman, E. J. (2004). "Paths and consistency in additive cost sharing." International Journal of Game Theory **32**(4): 501-518.
- Lerma, M. and M. Lucas (2021). "Symmetry-Preserving Paths in Integrated Gradients." arXiv preprint arXiv:2103.13533.
- Sundararajan, M., et al. (2017). Axiomatic attribution for deep networks. International Conference on Machine Learning, PMLR.
