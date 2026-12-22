---
title: "The Attention Interpretability Debate"
date: 2021-12-15 19:37:54
updated: 2021-12-15 19:37:54
description: "A comparison of three papers on whether attention weights provide faithful explanations of model predictions."
categories: "Explainable AI"
tags: ["paper", "attention"]

comment: true
mathjax: true
---

This post summarizes three papers at the center of the debate on whether attention is interpretable.

- Attention is not explanation [1]
- Is attention interpretable? [4]
- Attention is not not explanation [5]

<!--more-->

In this article, attention is used as an uncountable noun when referred to attention **mechanism** and used as a countable noun when referred to attention **weights**.

---

<br/>

# Attention is Not Explanation

In this work [1], the authors assessed the degree to which attention weights provide meaningful “explanations” for predictions and concluded they largely do not. Meaningful explanation in this paper is a synonym for a **faithful** explanation, with an additional **exclusivity** requirement in this argument.

**Idea 1: key argument to whether attention provides a faithful explanation**

If attention provides a faithful explanation, then

-	Attention weights should *correlate* with feature importance measures, such as results from gradient-based attribution methods and leave-one-out (LOO) methods
-	Alternative (even *counterfactual*) attention weight configurations should yield a different prediction

**Finding 1: the correlation between attention and feature importance measures is moderate**

Referencing feature importance measures are gradient-based feature importance ($\tau_g$) and leave-one-out feature importance ($\tau_{\text{loo}}$). While these measures themselves are insufficient for the interpretation of neural model behavior [2], they do provide measures of individual feature importance with known semantics [3].

<p align="center">
<img alt="Comparison of attention weights with gradient and leave-one-out feature importance." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image005.3p0t9ex8evb4.png" width="45%" align="center">
<b>Image source: [1]</b>
</p>

They disconnect the computation graph at the attention module, i.e., fixing attention and treating them like an additional set of input. Effectively, this setting answers *how much does the output change as we perturb particular inputs by a small amount, while paying the same amount of attention to the said word as originally estimated*. The correlation is quantified by Kendall $\tau$ correlation.

The observed correlations are modest between BiLSTM attentions with the two baselines. The centrality of observed densities of correlations hovers around or below 0.5 in most of the corpora considered.

One plausible explanation for moderate correlations between attentions and the two baselines is that there exist many irrelevant features (or “noise” as articulated in the paper) because Kendall $\tau$ measures [ordinal association](https://en.wikipedia.org/wiki/Rank_correlation). This hypothesis is rejected on the basis that drops in correlations between the results of two baselines and those between gradient baseline and attention weights are not homogeneous across datasets. (The assumption, in essence, is that if the drop in correlation is completely due to noise, which is regarded as completely random, then the effect of this noise should be the same throughout)

Therefore, they concluded that attention weights do not strongly or consistently agree with standard feature importance scores.

**Finding 2a: randomly permuting attention weights often induces only minimal changes in output**

They scramble the original attention weights and reassigning each value to input features randomly. They find that in many cases this process produces little difference to the prediction. However, for *positive* samples in specific datasets, this process leads to significant changes in prediction. They conjecture that this is due to a few tokens serving as high precision indicators for the positive classes. (They did not verify whether there exists a dominant attention weight for positive samples even though this is easily done)

<p align="center">
<img alt="Changes in predictions after randomly permuting attention weights." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image009.2mlosvs8cslc.png" width="45%" align="center">
<b>Image source: [1]</b>
</p>

**Finding 2b: adversarial attentions are easy to find**

Adversarial attention is a set of attention weights that

-	Differ to the original attention weight distribution as much as possible (described by Jensen-Shannon Divergence (JSD))
-	Leave the prediction effectively unchanged (described by Total Variation Distance (TVD))
This process may uncover alternative but also plausible explanations. It assumes that attention provides sufficient yet not exhaustive rationales.

<p align="center">
<img alt="Adversarial attention optimization and its prediction-distance constraint." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image010.z9bctt3rdrk.png" width="45%" align="center">
<b>Image source: [1]</b>
</p>

where equation 1 refers to
$$
\underset{\alpha^{(1)},\dots,\alpha^{(k)}}{\text{maximize}}f\left(
\left\{ \alpha^{(i)}\right\}_i^k \right)
$$
$$
\text{subject to } \forall i \text{ TVD}\left[\hat{y}(\mathbf{x}, \alpha^{(i)}), \hat{y}(\mathbf{x}, \hat{\alpha})
\right]\leq\epsilon
$$

where $k>1$ is the number of adversarial distributions (candidates), indexed by $i$ and $f(
\left\{ \alpha^{(i)}\right\}_i^k)$ is

$$
\sum_{i=1}^k\text{JSD}[\alpha^{(i)},\hat{\alpha}]+\frac{1}{k(k-1)}\sum_{i<j}\text{JSD}[\alpha^{(i)},\alpha^{(j)}]
$$

TVD is total variation distance: $\text{TVD}(y_1,y_2)=\frac{1}{2}\sum_{i=1}^{|\mathcal{Y}|}|y_{1i}-y_{2i}|$

JSD is Jensen-Shannon divergence: $\text{JSD}(\mathbf{\alpha}_1,\mathbf{\alpha}_2)=\frac{1}{2}\text{KL}[\mathbf{\alpha}_1 || \frac{\mathbf{\alpha}_1+\mathbf{\alpha}_2}{2}]+\frac{1}{2}\text{KL}[\mathbf{\alpha}_2 || \frac{\mathbf{\alpha}_1+\mathbf{\alpha}_2}{2}]$

They find that they are frequently able to identify maximally different attention weights that hardly budge model output. They find that adversarial attentions are still relatively easy to find even when attention distributions are peaky, whose alternative distributions are hard to find.

---

<br/>

# Is Attention Interpretable

The paper [4] investigates the interpretability of attentions under the context of text classification. *Interpretability* in this paper refers to both *plausibility* and *faithfulness*. In this work, the authors investigate whether the attentions’ suggested importance ranking faithfully describes why the model produced its output. They design two experiments based on intuitions on the correlation between feature importance and representation erasure and the correlation between feature importance and decision flips. It should be made explicit that they are intuitions without proves.

**Experiment 1: the importance of a single attention weight**

<p align="center">
<img alt="Representation-erasure experiment for measuring the effect of individual attention weights." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image025.743oy50srpq8.png" width="55%" align="center">
<b>Image source: [4]</b>
</p>

Experiments in this paper center around the idea of leaving-one-out or leaving-some-out by turning one or some of the attention scores to 0 and see how much change that process will bring about (Figure 1). The change is described by the difference of JS divergence:

$$\Delta\text{JS}=\text{JS}(\mathbf{p},\mathbf{q}_{\{i^*\}})-\text{JS}(\mathbf{p},\mathbf{q}_{\{r\}})$$

where $\mathbf{p}$ is the output distribution (class likelihood) and $\mathbf{q}_{\{i^*\}}$ is that distribution when zeroing out the attention score of the most important item, whose original attention score is the largest among all, and $\mathbf{q}_{\{r\}}$ is that distribution when the zeroing-out process is applied to a random item $r$.

Intuitively, $\Delta\text{JS}$  might be expected to be positive under this intuition, but this is not guaranteed. Plotting $\Delta\text{JS}$ against $\Delta\alpha=\alpha_{\{i^*\}}-\alpha_{\{r\}}$, where $\alpha$ represents attention score:

<p align="center">
<img alt="Comparison of attention-weight differences with changes in Jensen–Shannon divergence." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image043.raghse2lqb.png" width="55%" align="center">
<b>Image source: [4]</b>
</p>

Observations:

- 	(+) There are hardly data points with negative $\Delta\text{JS}$ , and negative $\Delta\text{JS}$  values are close to 0.
- 	(+) As $\Delta\alpha$ increases, the expected $\Delta\text{JS}$  and its variance also increase
- 	(-) Most data points with large $\Delta\alpha$ have a close-to-zero $\Delta\text{JS}$ . This is counterintuitive.


Due to contradicting observations, this experiment is not conclusive. A conjecture they proposed, or a weakness in the study design they acknowledged, is that word representations used in attention calculation are not the original embedding, but contextually fused representations. In other words, the embedding of each word is likely to contain information from its neighboring words. As a result, the model may be able to attend to key information indirectly from unimportant words. Jain and Wallace’s study also is not free from this speculation. On the contrary, one of the experiments in Wiegreffe and Pinter’s study, where they designed a transformer-like model with only one attention mechanism, does not raise this concern.

**Experiment 2: the importance of sets of attention weights**

In this experiment, authors begin erasing representation from the top of the ranking until the model’s decision changes. If there exists an alternative ranking where removing a smaller subset of items will change the decision, this means the candidate ranking is a poor indicator of importance. They make implicit assumptions that the best explanation is to the ranking that yields the smallest subset of features following the process, and the smaller the subset, the better the explanation. I do not find these two assumptions convincing.

The four settings are

-	Random: random ranking
-	Attention: ranking based on attention weights
-	Gradient: ranking based on the gradient of model output with respect to attention weights
-	Attn * Grad: ranking based on the product of the previous two options

Based on the results, the authors claim that they find better explanations than the one indicated by attention weights. Therefore, we should be skeptical about the notion of attention weights as importance indicators.

<p align="center">
<img alt="Comparison of feature-erasure rankings and their effects on model decisions." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image051.76rskv4h24u8.png" width="100%" align="center">
<b>Image source: [4]</b>
</p>

---

<br/>

# Attention is not not Explanation

The paper [5] challenges many assumptions in Jain and Wallace’s paper [1] and proposes four alternative tests to determine when and whether attention can be used as an explanation.

-	Is attention necessary? (A simple uniform-weights baseline, see Experiment 1.) Attentions cannot entail explanations if they are dispensable.
-	How variant are attentions? (A variance calibration based on multiple random seed runs, see Experiment 2.) We need the baseline of attentions’ variation to adjust our perception accordingly
-	is attention arbitrary/model-dependent? (A diagnostic framework using frozen weights from pretrained models, see Experiment 3.) If attentions are not model dependent so that they improve the performance of models of different structures, then they entail a certain level of “truth” or “explainability”
-	An end-to-end adversarial attention training protocol

## *Premises in Jain and Wallace’s Paper*

**Premise 1: explainable attention distributions should be *consistent* with other feature-importance measures**

Jain and Wallace find that attention is not strongly correlated with other feature importance metrics (gradient-based and leave-one-out methods), but the two feature importance metrics correlate well with each other. This set of experiments evaluate the claim of *consistency*. Wiegreffe and Pinter think this part is convincing since explainability of attention-based methods cannot be valid if they do not correlate well with other metrics. They seem to imply that moderate correlation is good enough.

**Premise 2: explainable attention distributions should be *exclusive***

Jain and Wallace find that they can easily find a set of adversarial attentions that is very different from the original attention distributions but does not yield a significant change in outputs. In the paper [1], authors admit that it is possible that adversarial attentions uncover alternative and also plausible explanations, but they also point out that the existence of alternative explanations can be problematic in some applications. They impose the exclusivity requirement for explanations on this ground.

## *Rebuttal Arguments*
Authors in this paper [5] question the experiment of adversarial attention for the following reasons.

**Reason 1**: attention distribution is ***not*** a ***primitive***. Attention module is an integral part of the model. Detaching the attention scores degrades the model because it removes the influence of other parts of the model on the resultant attention distribution.

**Reason 2**: existence does ***not*** entail ***exclusivity***. Attention can provide an explanation but not necessarily the explanation. In binary classifiers, prediction is reduced to a single scalar. Under this drastic reduction or aggregation, it is not surprising that it is easy to find many sets of adversarial attentions.
Therefore, to establish a compelling argument against attentions as explanations, one needs to show that there exists an adversarial ***model*** that produces the claimed adversarial distributions and provides a ***baseline*** for variation of attention distribution (so that we know how adversarial the found adversarial distributions are).

## *Experiments*

**Experiment 1: is attention necessary?**

If one forces the model to adopt uniform attention, then essentially the attention mechanism is turned off. If attention were important, one would expect a large drop in F1 scores. Authors deem in the last three tasks that attentions make trivial contributions. In future experiments, news data are dropped while SST is kept as a borderline.

<p align="center">
<img alt="Model performance with learned and uniform attention weights." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image052.4cufmuj94yf4.png" width="55%" align="center">
<b>Image source: [5]</b>
</p>

**Experiment 2: how variant are attentions?**

They repeat the training 8 times using different initialization seeds. This variance in the attention distributions is the baseline amount of variance and would be considered normal.

<p align="center">
<img alt="Variation in attention distributions across random initialization seeds." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image053.11slap0nifw0.png" width="100%" align="center">
<b>Image source: [5]</b>
</p>

SST distributions (c,e) are very robust to random seed change. This means that even though the contribution of attention is insignificant, the attention distribution is not arbitrary. Therefore, the attention distributions on SST dataset are still interesting to look into. In the Diabetes dataset, the negative class is subject to arbitrary distributions (see (d)), making the counterpart in (f) less impressive.

**Experiment 3: is attention arbitrary/model-dependent?**

<p align="center">
<img alt="Experiment transferring attention distributions to a non-contextual model." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image054.4kptak0fkvb4.png" width="55%" align="center">
<b>Image source: [5]</b>
</p>

The setup of the model in this experiment is described as “a token-level affine hidden layer with tanh activation and forcing its output scores to be weighted by a pre-set, per-instance distribution”. Note that in this setting, attentions are primitive since they are imposed rather than generated internally so detaching them from the rest of the model will not degrade the model. This experiment design is motivated by the *Reason 1* in the *Rebuttal Arguments*. Authors make an implication that if pre-trained attentions perform well, then attentions are deemed helpful and consistent, “fulfilling a certain sense of explainability.

They propose four weights distributions:

-	Uniform, effectively unweighted
-	Trained MLP, allowing MLP to learn its attention parameters and impose the learned attentions here
-	Base LSTM, where attention distribution is taken from the base LSTM model’s attention layer
-	Adversary, based on distributions found adversarially using the consistent training algorithm (See Experiment 4)

The results are shown in the table below.

<p align="center">
<img alt="Results comparing uniform, trained, base-model, and adversarial attention distributions." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image055.4z8k4lbces8w.png" width="55%" align="center">
<b>Image source: [5]</b>
</p>

Observations

-	Pretrained LSTM attention weights are better than letting the MLP learn them on its own
-	Pretrained LSTM attention weights are in general better than adversary weights (except for the Anemia dataset, where authors conjecture that it is because the dataset is heavily skewed towards positive examples)
-	Trained MLP attention weights are better than unweighted baseline

We can learn from the experiment results that attention weights are not arbitrary and not model-dependent.

**Experiment 4: is attention easily manipulable? Is adversarial attention easy to find?**

Given the base model $\mathcal{M}_b$ authors trained a model $\mathcal{M}_a$ whose explicit goal is to provide similar prediction scores for each instance, while distancing its attention distributions from those of $\mathcal{M}_b$. The loss function is

$$
\mathcal{L}(\mathcal{M}_a,\mathcal{M}_b)^{(i)}=\text{TVD}(\hat{y}_a^{(i)}, \hat{y}_b^{(i)})-\lambda\text{KL}(\mathbf{\alpha}_a^{(i)}||\mathbf{\alpha}_b^{(i)})
$$

where $\hat{y}^{(i)}$ and $\mathbf{\alpha}^{(i)}$ denote predictions and attention distributions for an instance $i$.

The TVD-JSD graph describes how will prediction similarity change as attention becomes increasingly dissimilar (recall that TVD describes divergence in predictions, and JSD describes that in attentions). The observed increasing tradeoff suggests that dissimilar attentions tend to lead to dissimilar predictions in these experiments; convexity alone does not establish this. This suggests attentions are NOT easily manipulable under this setup. (Original paper offers two contradictory interpretations on the shape of TVD-JSD curve. I think the interpretation in the TVD/JSE tradeoff section is right while that in Model section is misspelled) Additionally, the results from Jain and Wallace’s adversarial setup [1], indicated by a red plus sign, are located far below the adversarial setup in this paper [5]. Therefore, the authors conclude that Jain and Wallace’s per-instance setup is a considerable exaggeration.

Authors’ adversarial models reach comparable accuracy measured by F1 score, but when imposing adversarial attentions to Experiment 3, contrary to the fact that imposing attentions from the base LSTM model improves accuracy, adversarial attentions are “usually completely incapable of providing a non-contextual framework with useful guides”.

<p align="center">
<img alt="Tradeoff between prediction similarity and attention dissimilarity in adversarial models." loading="lazy" decoding="async" src="https://raw.githubusercontent.com/lutaodai/blog-image-hosting/master/20210519/image069.2ij9ts38hdts.png" width="55%" align="center">
<b>Image source: [5]</b>
</p>

---

<br/>

**References**

[1]	S. Jain and B. C. Wallace, "Attention is not explanation," arXiv preprint arXiv:1902.10186, 2019.

[2]	S. Feng, E. Wallace, A. Grissom II, M. Iyyer, P. Rodriguez, and J. Boyd-Graber, "Pathologies of neural models make interpretations difficult," arXiv preprint arXiv:1804.07781, 2018.

[3]	A. S. Ross, M. C. Hughes, and F. Doshi-Velez, "Right for the right reasons: Training differentiable models by constraining their explanations," arXiv preprint arXiv:1703.03717, 2017.

[4]	S. Serrano and N. A. Smith, "Is attention interpretable?," arXiv preprint arXiv:1906.03731, 2019.

[5]	S. Wiegreffe and Y. Pinter, "Attention is not not explanation," arXiv preprint arXiv:1908.04626, 2019.
