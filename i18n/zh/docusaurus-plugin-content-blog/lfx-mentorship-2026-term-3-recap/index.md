---
title: "LFX Mentorship 2026 Term 3 总结"
date: "2026-11-30"
description: "HAMi 四位 mentee 在 LFX Mentorship 2026 第三期做了什么：一套 GPU 共享课程、一个显存隔离修复、更快的 HAMi-core 启动，以及更完整的可观测性。"
authors: [hami_community]
tags: ["LFX", "Mentorship", "CNCF", "社区"]
---

LFX Mentorship 2026 第三期在 11 月 27 日结束。HAMi 的四位 mentee 都顺利结业，在五个仓库合并了 70 多个 PR。

<!-- truncate -->

## 谁做了什么

[8 月开放申请](/zh/blog/lfx-mentorship-2026-term-3)后，我们收到了 511 人提交的 597 份申请。每个课题选了一位 mentee，指导期从 9 月 7 日开始，共 12 周。

| 课题 | Mentee | 导师 | 上游 Issue |
| --- | --- | --- | --- |
| GPU 共享实战 Workshop 与文档 | 邹俊豪（[@togettoyou](https://github.com/togettoyou)） | 宋净超、Reza Jelveh | [website#656](https://github.com/Project-HAMi/website/issues/656) |
| 修复子进程与 SSH 进程的 GPU 显存隔离 | Shivam Kumar（[@maishivamhoo123](https://github.com/maishivamhoo123)） | 李孟轩、宋净超 | [HAMi#2125](https://github.com/Project-HAMi/HAMi/issues/2125) |
| 降低 HAMi-core 初始化的锁竞争 | Anshuman Agrawal（[@iemAnshuman](https://github.com/iemAnshuman)） | 李孟轩、杨守仁 | [HAMi#1662](https://github.com/Project-HAMi/HAMi/issues/1662) |
| GPU 可观测性：指标与仪表盘 | Thanh Loi Hoang（[@loiht2](https://github.com/loiht2)） | Mesut Oezdil、Reza Jelveh、宋净超 | [HAMi#2126](https://github.com/Project-HAMi/HAMi/issues/2126) |

每位 mentee 的终期总结都在对应的 issue 里，下文的引用都出自那里。

## 俊豪：GPU 共享课程和文档

俊豪原本只需要补几篇动手实验。然后他读了现有的实验：

> Tutorials 里实验很多，但没有学习顺序。它们出自不同作者、跑在差异很大的环境上，讲了“怎么做”，却很少讲“为什么”。

他想把一整套课程放进官网。Mesut 和宋净超提出了不同意见：官网不是教学平台，而且文档本身得先整理。

于是他先改文档。他写了 Concepts 板块，在 Choose your setup 页面加了特性支持矩阵，每一格都对照源码核对过，还写了腾讯云 TKE、阿里云 ACK 和华为云 CCE 的部署指南，每篇都在真实平台上测过。

之后课程搬到了 [hami-workshop](https://github.com/Project-HAMi/hami-workshop)。课程共九章，从给 Pod 分配整张卡讲到故障排查。他手上只有一台 T4 虚拟机，所以课程跑在免费的 Colab 和 kind 上，不需要自己的 GPU。

写文档还让他读进了调度器代码。`scheduler.nodeLockExpire` 从来没有生效过，而且每次 Filter 都会深拷贝整个 Pod。去掉这次拷贝后，128 个节点、4,096 个 Pod 的 KWOK 测试结果：

| 指标                  |      修改前 |      修改后 |   变化 |
| --------------------- | ----------: | ----------: | -----: |
| 吞吐                  | 14.33 pod/s | 24.69 pod/s | +72.2% |
| 端到端 P99            |    862.4 ms |    396.8 ms | −54.0% |
| 每个新 Pod 的内存分配 |  124.29 MiB |    9.49 MiB | −92.4% |

他的 23 个 PR 合并了 22 个。

## Shivam：SSH 和子进程的显存限制

HAMi 以前只通过环境变量把 GPU 限额交给 HAMi-core。SSH、`su -`、`sudo` 和 cron 会用干净的环境启动进程，这些进程因此可以用满整张卡。

Shivam 在 A16 上复现了这个问题。他还发现，限额必须在第一个进程创建共享区域之前就准备好。

他先写了[设计文档](/zh/docs/developers/gpu-limit-delivery-design)，然后做了修复：

- HAMi-core 读取限额文件（[HAMi-core#357](https://github.com/Project-HAMi/HAMi-core/pull/357)）
- device plugin 写入并挂载这个文件（[HAMi#3220](https://github.com/Project-HAMi/HAMi/pull/3220)）
- `limitDelivery` 可以按节点或按 Pod 切回环境变量（[HAMi#3226](https://github.com/Project-HAMi/HAMi/pull/3226)）

修复随 v2.11.0 发布，默认开启。在 A16 上，`kubectl exec`、`bash -c`、`su`、`su -`、`sudo`、SSH 和 cron 启动的进程都没有超出 Pod 的 3000 MiB。H100 上结果一样。

代码在中期前就合并了，后半程他做了 e2e 测试和[用户指南](/zh/docs/userguide/nvidia-device/gpu-limits-file)。A16 集群被关掉后，剩下的测试用的是 Mesut 提供的 GPU 额度。

## Anshuman：更快的 HAMi-core 启动

大量进程同时初始化 CUDA 时，每个进程都要持锁创建 CUDA context，再到 NVML 里找自己的宿主机 PID。进程只能一个个来，启动要将近一分钟。

第一天，Anshuman 就把基准方案发给了导师。他的基准工具让 N 个进程同时启动，记录每个进程的延迟、CPU 时间和内存，脚本和原始数据都已公开。

在 [HAMi#2244](https://github.com/Project-HAMi/HAMi/issues/2244) 讨论完设计后，他在 device plugin 里加了 host PID broker（[HAMi#2417](https://github.com/Project-HAMi/HAMi/pull/2417)，[设计文档](/zh/docs/developers/hostpid-broker)）。它通过 `SO_PEERCRED` 读取调用方的 PID，HAMi-core 不再需要为此创建 CUDA context 或调用 NVML。

HAMi-core 加入了 broker 客户端和 context 延迟计量（[HAMi-core#354](https://github.com/Project-HAMi/HAMi-core/pull/354)、[HAMi-core#374](https://github.com/Project-HAMi/HAMi-core/pull/374)）。4 张 A100 上 64 个进程，4 次运行的 p50，10 月 22 日的构建：

|                         | 原生 CUDA | main，broker 关闭 | main，broker 开启 | 加上延迟计量 |
| ----------------------- | --------: | ----------------: | ----------------: | -----------: |
| `cuInit`                |    2.79 s |           45.63 s |           21.07 s |       3.09 s |
| `cuInit` + 首个 context |   20.31 s |           61.10 s |           65.85 s |      47.67 s |

加上延迟计量后，`cuInit` 只比原生 CUDA 慢 0.3 秒。之后利用率监视线程的轮询改动又把首个 context 降到 27.15 秒，单进程 CPU 时间从 21.38 秒降到 7.25 秒。

一开始并不是这样。中期时他的第一版设计比 main 还慢，21.13 秒对 13.89 秒，他照实报告了。正是这个结果引出了延迟计量。他的收获是：“先测量自己的改动，再为它辩护。”

还没做完的：超过 64 个进程和真实 Kubernetes 节点上的测试，以及 HAMi-core 客户端的文档页。

## Loi：指标、仪表盘、告警和链路追踪

Loi 合并了 30 个 PR，是这一期最多的，每个代码改动都带测试。

他先修指标。HAMi-DRA 的命名和标签现在和 HAMi 一致，vGPUmonitor 不再上报已结束的 Pod，配额显存也按 `memoryFactor` 换算。重复的指标先废弃，再移除。

在这之上他又做了：

- 分配、利用率、显存、配额和 MIG 的 Grafana 面板
- 7 条告警的告警指南，每条都配 runbook
- 6 个只依赖 HAMi 自身指标的 SLI
- OpenTelemetry 链路追踪，把一个 GPU Pod 的 Filter、Bind 和 Allocate 串成一条 trace

告警原本打算作为 chart 的默认规则。这个做法之前被拒绝过，因为阈值属于产品策略，所以他按杨守仁的建议写成了指南。

也有一次失误：分配耗时直方图通过了所有单元测试，但在真实 NVIDIA 节点上，每个 Pod 都得到了 `device_type="mixed"`。Mesut 在评审中发现了它。Loi 写道：“从那以后，我提 PR 之前都会先在实验集群上检查真实的 `/metrics`。”

修复和废弃已在 v2.11.0 中，其余改动在 master 上，会进入 v2.12.0。他还为 Reza 在 Observability Summit Europe 的演讲跑了测试。

## 下一期

几乎每位 mentee 都遇到过 GPU 不够用的时候。下一期我们会在开始前准备好测试硬件。

## 致谢

谢谢俊豪、Shivam、Anshuman 和 Loi。四位都想继续参与 HAMi，我们很高兴。

感谢导师李孟轩、宋净超、杨守仁、Mesut Oezdil 和 Reza Jelveh。四位 mentee 都点名感谢了 Mesut，他评审了这一期大部分 PR。

也感谢 [@spencercjh](https://github.com/spencercjh)、[@maverick-woo](https://github.com/maverick-woo)、[@CodeHotel](https://github.com/CodeHotel) 和其他参与评审的朋友，感谢 Linux Foundation 和 CNCF 对 LFX Mentorship 的支持。

想参与进来？可以从这里开始：

- HAMi 代码仓库：[Project-HAMi/HAMi](https://github.com/Project-HAMi/HAMi)
- 动手课程：[Project-HAMi/hami-workshop](https://github.com/Project-HAMi/hami-workshop)
- 更多社区入口：[HAMi 社区](/zh/community)
