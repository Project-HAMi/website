---
title: "我在 HAMi 的 LFX Mentorship：让共享 GPU 可观测"
date: "2026-12-01"
description: "作为 HAMi GPU 可观测性课题的 LFX mentee，我在 12 周里做了什么、学到了什么，以及想对下一期申请者说的话。"
authors: [loiht2]
tags: ["LFX", "Mentorship", "可观测性", "社区"]
---

我是 [HAMi](https://github.com/Project-HAMi/HAMi) 的 LFX mentee。HAMi 是一个 CNCF 孵化项目，它让多个工作负载在 Kubernetes 上共享同一张 GPU，每个工作负载有自己的显存和算力限制。我正在攻读博士学位，同时是一名研究工程师，做 AI 基础设施的可观测性，所以在 HAMi 做 GPU 可观测性对我来说很合适。

<!-- truncate -->

## 我是怎么加入的

我最早是在 KubeCon Europe 2025 的一场演讲里听说 HAMi 的，演讲者是 HAMi 的维护者。我对 GPU 共享很感兴趣，因为在 AI 基础设施里高效地使用 GPU 很重要，我想多了解一些。后来，我去参加了 KubeCon Japan 2026，认识了很多很棒的人，也逛了不少展台，其中就有 HAMi 的展台。我就是在那里第一次见到 Reza Jelveh，他后来成了我的导师之一。我们简短地聊了聊动态 MIG。几周后，我参加了 Open Source Summit Korea，在那里又碰巧遇到了 Reza。我走过去打招呼，这次我们聊了 HAMi 的新动态。那段时间，我也在 LinkedIn 上看到过 HAMi 发布的一篇关于 LFX Mentorship 计划的帖子，于是我就问了他。

可观测性课题看起来很适合我，因为我已经有一些 Prometheus、Grafana、OpenTelemetry、Kubernetes 和 HAMi 的使用经验。不过我不确定自己的知识和经验够不够去申请。我之前给 HAMi-core 提过两个 PR，都没有被合并。当我问 Reza 我该不该申请时，他说了类似这样的话：“要自信，相信自己，不要害怕尝试新东西。”从那以后，这句话一直留在我心里。

那次谈话之后，我回到家就开始准备申请。我花了将近一周时间更新我的公开资料和简历，并撰写申请信。在申请信里，我附上了自己的方案，说明了为什么想加入 LFX Mentorship 计划、这个课题为什么与我的背景相符，以及它能怎样帮助我今后的工作。

提交申请之后，我仍然有些疑虑。但当我收到 LFX 的录取邮件，得知自己是被 HAMi 选中的四位 mentee 之一时，我非常开心。感谢 HAMi 给我这次机会。

在最初的几周里，我按照导师 Mesut Oezdil 制定的结构化计划推进，每走一步都向导师汇报我的发现。我的第一个 issue 和第一个 PR 出现在第二周，都是在 HAMi-DRA 里。目标是让指标名称遵循 Prometheus 的规范，并与 HAMi 的其余部分保持一致（[HAMi-DRA#144](https://github.com/Project-HAMi/HAMi-DRA/pull/144)）。这是个很小的改动，但它是我在指导期间第一个被合并的贡献。

## 我做了什么

那么，在那之后我做了什么？

- **修指标的 bug。** 我修了三个指标 bug：Pod 结束后仍然保留的容器级指标（[#3294](https://github.com/Project-HAMi/HAMi/pull/3294)）、忽略了显存系数的配额比率（[#3339](https://github.com/Project-HAMi/HAMi/pull/3339)），以及 HAMi-DRA 可能上报错误设备索引的问题（[HAMi-DRA#226](https://github.com/Project-HAMi/HAMi-DRA/pull/226)）。我还先废弃了一个重复的指标和一个多余的标签，到下一个版本再移除它们，给用户留出更新现有仪表盘的时间。

- **完善 Grafana 仪表盘。** HAMi 已经导出了这些指标：每个 Pod 的 GPU 核心使用量与分配量的对比、空闲容器、每个 namespace 的配额使用情况，以及 MIG 的放置位置。但仪表盘上没有展示它们。我给 [Grafana 仪表盘](/zh/docs/userguide/monitoring/grafana-dashboard)添加了新的面板。

  ![两个 Pod 共享一张 GPU：每个 Pod 的 GPU 核心使用量，旁边是分配给它的核心占比](/img/lfx-mentorship-gpu-observability/vgpu-cores-used-vs-allocated.png)

- **告警和 runbook。** 用户没法整天盯着仪表盘，所以下一步是添加告警。我写了一份[告警指南](/zh/docs/userguide/monitoring/alerting-and-runbooks)，里面有 7 条告警，每条都配有 runbook。由于 HAMi 支持多种类型的硬件，用户可以按自己的集群调整阈值。

- **SLI 和 SLO。** 告警会在出问题时告诉用户，但用户还需要了解 HAMi 长期的表现。我提出了 6 个只基于 HAMi 自身指标的 SLI（[#3376](https://github.com/Project-HAMi/HAMi/issues/3376)）：可用性、新鲜度、可靠性、延迟、正确性和完整性。有些 SLI 需要新的指标，另一些可以用现有的指标。我还写了一份 [SLI 和 SLO 指南](/zh/docs/next/userguide/monitoring/slis-and-slos)，解释这些 SLI，以及如何基于它们设定 SLO。

- **OpenTelemetry 链路追踪。** 指标能告诉你有多少个 Pod 失败了，但不会告诉你是哪个 Pod、在哪一步失败。这正是链路追踪发挥作用的地方。我为 HAMi 中 GPU Pod 的放置设计并实现了 [OpenTelemetry 链路追踪](/docs/next/developers/opentelemetry-tracing-design)。通过 Pod annotation 传递 trace 上下文，我们可以在一条 trace 里看到调度器的 Filter 和 Bind 步骤，以及 device plugin 的 Allocate 步骤。这条 trace 还会显示选中的节点和 GPU。

  ![Jaeger 中一个 GPU Pod 的一条 trace：来自 hami-scheduler 的 filter 和 bind span，以及来自 hami-device-plugin 的 allocate span](/img/lfx-mentorship-gpu-observability/gpu-pod-placement-trace.png)

在这 12 周里，我的 [30 个 PR](https://github.com/search?q=org%3AProject-HAMi+author%3Aloiht2+is%3Apr+is%3Amerged+merged%3A2026-09-07..2026-11-26&type=pullrequests) 在 HAMi、HAMi-DRA 和 HAMi 网站仓库被合并。仪表盘面板和告警指南已经可以在 HAMi v2.11.0 中使用，SLI 指标和链路追踪计划在下一个版本 v2.12.0 中发布。

## 我学到了什么

**循序渐进。** 第一次开会时，Mesut 告诉我不用急，不要想着一次就把所有东西都弄懂。他的计划从可观测性的基础开始，到逐个深入了解每个仓库，再到跨所有仓库的可观测性，这样一个大项目就变得可以掌控了。

**面向技术听众做分享。** 向工程师做分享和在学术会议上做报告不一样。Mesut 告诉我，听众想带走有用的东西。所以我应该清晰、简短地说出主要想法。有时两三句话就够了，不需要一整段。我还应该用图、真实的代码和真实的结果，而不是大段文字。现在，每次做分享、写 issue 或 PR 描述之前，我都会问自己：我最想传达的是哪一点？

**起步时一次只提一个小 PR。** 这样更容易管理，也更容易评审。

**先写测试，再到真实集群上验证。** 单元测试很重要，因为它能帮我在推送代码之前检查代码的行为是否符合预期。如果我忘了跑测试，HAMi 的 CI 会在每个 PR 上运行它们。如果我漏掉了一些测试用例，Codecov 会指出哪些改动的行没有被测试覆盖。不过，单元测试只覆盖我想到的情况。在真实集群上测试能帮我发现单元测试可能遗漏的问题。所以在提 PR 之前，我还会构建镜像，在测试集群上检查实际的输出。

**为通用场景做设计。** 与 Reza 共事改变了我对设计的思考。他要在 Observability Summit Europe 上做一场关于跨平台可观测性的演讲，我为这场演讲跑了测试，也分享了我的发现和看法。例如，HAMi 调度器会把 Pod 放置到不同类型的硬件上，所以它的可观测性功能也应该在这些平台上都能用。现在我总会问自己，这个设计在别的场景下是否也行得通。

**把学到的东西写下来并分享。** 这一点我是从导师宋净超那里学来的，他经常把自己学到的东西写成文章，并分享给社区。写作能帮我回顾所学，理解得更透彻，也记得更久。它也许还能帮到对同一话题感兴趣的其他人。

## 给未来 mentee 的建议

以下是我给正在考虑申请的人、当前的 mentee 和新贡献者的建议。

- **自信一点，大胆去尝试。** 如果你像我当时一样在犹豫，或者怀疑自己的能力，不妨给自己一个机会，去尝试舒适区之外的事情。
- **写代码之前先开 issue。** 如果你发现有什么可以改进的地方，先开一个 issue。这样在开始实现之前，你可以先得到维护者的反馈，看看自己的想法是否适合这个项目。
- **遵循仓库已有的做法。** 写新代码之前，先看看项目是怎么解决类似问题的，并采用同样的方式。这样代码能保持一致，也更容易评审。
- **调研已有的工作。** 在给项目添加新东西之前，先看看其他项目里现成的设计和实现。做链路追踪时，我研究了 Kubernetes 是怎么追踪 API server 和 kubelet 的，以及 Tekton 是怎么把 trace 上下文保存在一个 annotation 里的。做告警时，我参考了 kubernetes-mixin 的规则和 Prometheus Operator 的 runbook。如果你完全找不到前人的工作，那你可能找到了一个研究课题。
- **多和维护者交流。** 把你的想法和你对项目的理解分享给他们。如果有什么不确定的，尽管开口问。

## 下一步

我会继续做 HAMi 的可观测性工作。之后，我想拓展到 HAMi 的其他领域，并为 HAMi 组织下的其他项目做贡献。我也想继续把学到的东西写成技术文章，既分享给可能需要的人，也帮助自己记住所学的内容。

## 致谢

感谢我的导师 Mesut Oezdil、Reza Jelveh 和宋净超，感谢 HAMi 社区的评审和支持，也感谢 Linux Foundation 的 LFX Mentorship 计划。

如果你在运行 HAMi，却仍然看不到你需要了解的 GPU 信息，我很希望听到你的反馈：可以[开一个 issue](https://github.com/Project-HAMi/HAMi/issues)，或者到 [HAMi 社区页面](/zh/community)找到聊天频道和社区会议。如果你正在考虑申请，开放的项目都列在 [LFX Mentorship 网站](https://mentorship.lfx.linuxfoundation.org/)上。对我来说，这一切都始于我向一位维护者提出的一个问题。
