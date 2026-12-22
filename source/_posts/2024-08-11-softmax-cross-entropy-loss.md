---
title: "Softmax + Cross-Entropy Loss = Simple Logit Gradient"
date: 2024-08-10 22:42:00
updated: 2024-08-10 22:42:00
description: "A derivation of the softmax cross-entropy logit gradient p − y, and why this does not guarantee nonvanishing gradients."
categories: "DL Foundations"
tags: ["deep learning"]

comment: true
mathjax: true
---

This post proves that the combination of softmax and cross-entropy loss gives a simple logit gradient by making the gradient the difference between predicted probabilities and actual labels, which aids effective learning.

<!--more-->

---

<br/>

# Cross-Entropy Loss

The cross-entropy loss for a single example, given the true label y (which is typically one-hot encoded), is: 

$$L = -\sum_{j=1}^C y_j \log(p_j) = -\log(p_c)$$

where $C$ is the number of classes; $c$ is the index of the true class. $y_j$, assuming one-hot encoded, equals 1 if $j=c$ and 0 otherwise. $p_j$ is the model's output.

# Softmax

Note that since the true label $y_j$ is one-hot encoded, the summation over classes disappears and only the term with $p_c$ is left in the calculation.

By the definition of softmax: $$p_c=\frac{e^{z_c}}{\sum_{j=1}^C e^{z_j}}$$
where $z_j$ is the logit

# Calculate $\frac{\partial p_c}{\partial z_j}$

The term $z_c$ is special since it appears in both the numerator and denominator. Therefore, $\frac{\partial p_c}{\partial z_j}$ yields different results when $j=c$ and $j \neq c$.

For $j = c$:

$$\begin{align*}\frac{\partial p_c}{\partial z_c} &= \frac{\partial}{\partial z_c} \left( \frac{e^{z_c}}{\sum_{j=1}^C e^{z_j}} \right) \\
&= \frac{\left(\sum_{j=1}^C e^{z_j}\right) \cdot e^{z_c} - e^{z_c} \cdot e^{z_c}}{\left(\sum_{j=1}^C e^{z_j}\right)^2} \\
&= \frac{e^{z_c}}{\sum_{j=1}^C e^{z_j}} - \frac{e^{z_c}}{\sum_{j=1}^C e^{z_j}} \cdot \frac{e^{z_c}}{\sum_{j=1}^C e^{z_j}} \\
&= p_c - p_c^2 \\ 
&= p_c(1-p_c)\end{align*}$$


For $j \neq c$:

$$\begin{align*}\frac{\partial p_c}{\partial z_j} &= \frac{\partial}{\partial z_j} \left( \frac{e^{z_c}}{\sum_{k=1}^C e^{z_k}} \right) \\
&= \frac{0 \cdot \sum_{k=1}^C e^{z_k} - e^{z_c} \cdot e^{z_j}}{\left(\sum_{k=1}^C e^{z_k}\right)^2} \\
&= -\frac{e^{z_c}}{\sum_{k=1}^C e^{z_k}}\cdot\frac{e^{z_j}}{\sum_{k=1}^C e^{z_k}} \\
&= -p_c p_j\end{align*}$$

The derivation applies the quotient rule with no additional tricks.

# Calculate $\frac{\partial L}{\partial z_j}=\frac{\partial L}{\partial p_c}\frac{\partial p_c}{\partial z_j}$

Applying the chain rule

For $j = c$:

$$\begin{align*}\frac{\partial L}{\partial z_c}&=\frac{\partial L}{\partial p_c}\frac{\partial p_c}{\partial z_c}\\
&=-\frac{1}{p_c}\cdot p_c(1-p_c) \\
&= p_c -1\end{align*}
$$

For $j \neq c$:

$$\begin{align*}\frac{\partial L}{\partial z_j}&=\frac{\partial L}{\partial p_c}\frac{\partial p_c}{\partial z_j}\\
&=-\frac{1}{p_c}\cdot -p_c\cdot p_j \\
&= p_j -0\end{align*}$$

To put them into vectorized form:

$$\begin{align*}\frac{\partial L}{\partial \mathbf{z}}&=\frac{\partial L}{\partial p_c}\frac{\partial p_c}{\partial \mathbf{z}}\\&=-\frac{1}{p_c}[-p_1p_c,-p_2p_c,\dots,p_c(1-p_c),\dots,-p_Cp_c]\\&=[p_1,p_2,\dots,p_c-1,\dots,p_C]\end{align*}$$

# The Key Takeaway

The gradient of the cross-entropy loss with respect to the logits is the difference between the probability and its label. This avoids an extra softmax saturation factor, but the gradient can approach zero as the prediction approaches the label. Gradients with respect to earlier parameters also depend on the network Jacobian.


<!-- ---

<br/> -->


