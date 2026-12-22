const caseStudiesData = [
  {
    name: "iFLYTEK",
    nameZh: "科大讯飞",
    website: "https://www.iflytek.com",
    logo: "/img/contributors/iflytek-zh.svg",
    publishedAt: "2026-12-21",
    metric: {
      en: "4 workload categories on one shared AI platform",
      zh: "一个共享 AI 平台承载 4 类工作负载",
    },
    summary: {
      en: "iFLYTEK built a shared AI platform on Kubernetes for data processing, model training, inference, and R&D. Volcano schedules workloads, and HAMi-core controls how much GPU memory and compute each workload uses on shared GPUs.",
      zh: "科大讯飞基于 Kubernetes 搭建共享 AI 平台，承载数据处理、模型训练、推理和研发任务。Volcano 负责工作负载调度，HAMi-core 控制各工作负载在共享 GPU 上使用的显存和算力。",
    },
    highlights: [
      {
        en: "Dedicated and shared queues provide resource guarantees while letting workloads borrow idle capacity that can be reclaimed when needed.",
        zh: "专用队列和共享队列提供资源保障，工作负载可以借用空闲资源，平台可按策略收回。",
      },
      {
        en: "Existing Airflow and Spark workflows keep their orchestration interfaces while running workloads on the shared platform.",
        zh: "现有 Airflow 和 Spark 工作流保留原有编排入口，底层任务在共享平台上运行。",
      },
      {
        en: "Existing NVIDIA T4 and A30 GPUs join the shared pool for research workloads, with fine-grained GPU memory and compute quotas.",
        zh: "现有 NVIDIA T4 和 A30 GPU 纳入共享资源池，通过细粒度的显存和算力配额支持研发任务。",
      },
    ],
    url: "https://www.cncf.io/case-studies/iflytek/",
  },
  {
    name: "Bank of Ningbo",
    nameZh: "宁波银行",
    logo: "/img/adopters/bank-of-ningbo.png",
    website: "https://www.nbcb.com.cn/",
    publishedAt: "2026-11-02",
    metric: {
      en: "General-purpose GPUs and domestic accelerators under unified management, with tiered multi-model routing in place",
      zh: "通用 GPU 与国产加速器统一纳管，初步建立分层多模型路由",
    },
    summary: {
      en: "Running financial LLMs in a private cloud on a four-layer Kubernetes architecture, with HAMi managing heterogeneous compute and Higress governing inference services.",
      zh: "在金融私有云中以 Kubernetes 为底座搭建四层架构运行金融大模型，HAMi 负责异构算力的管理与调度，Higress 负责推理服务治理。",
    },
    highlights: [
      {
        en: "HAMi registers adapted general-purpose GPUs and domestic accelerators as Kubernetes resources; whole-device or fine-grained allocation is chosen per hardware capability, and both have been validated in selected scenarios.",
        zh: "HAMi 把适配好的通用 GPU 和国产加速器注册成 Kubernetes 资源，按硬件能力选择整卡分配或细粒度切分，两种方式已在部分场景得到验证。",
      },
      {
        en: "Higress gives applications a single inference entry point and routes requests by their attributes to models of different sizes, so routine question answering does not consume high-end compute.",
        zh: "Higress 为业务提供统一的推理入口，按请求属性把请求路由到不同规格的模型，日常问答不再占用高端算力。",
      },
      {
        en: "Model services of the same specification on the GPU and domestic accelerator clusters are shared behind one entry point, with basic traffic overflow and failover validated in selected scenarios.",
        zh: "GPU 集群和国产加速器集群上同规格的模型服务通过同一入口共享使用，基本的流量溢出与容灾已在部分场景得到验证。",
      },
    ],
    url: "https://endusers.cncf.io/architectures/bank-of-ningbo/",
  },
  {
    name: "Seres",
    nameZh: "赛力斯",
    logo: "/img/adopters/seres.svg",
    website: "https://www.seres.cn",
    publishedAt: "2026-11-02",
    metric: {
      en: "Daily tokens up from 300M to 10B+, a 3000%+ increase",
      zh: "日处理 Token 量从 3 亿增长至 100 亿以上，增幅超 3000%",
    },
    summary: {
      en: "Scaling the SeresCloud inference platform to 42+ online models for AI agents, using HAMi vGPU soft isolation with hard memory and compute limits on Kubernetes.",
      zh: "基于 Kubernetes 与 HAMi 的 vGPU 软隔离及显存算力硬限制，支撑赛力斯云推理平台扩展至 42+ 在线模型，服务智能体业务。",
    },
    highlights: [
      {
        en: "Online model count more than quadrupled since the start of the year, absorbing explosive AI agent adoption across internal businesses.",
        zh: "在线模型数增长至年初的 4 倍以上，承接内部各业务智能体落地的爆发式增长。",
      },
      {
        en: "Small-model inference GPU utilization rose from 15-25% to around 90%, with per-task memory and compute limits enforced via libvgpu.so.",
        zh: "小模型推理 GPU 利用率由 15%-25% 提升至约 90%，通过 libvgpu.so 对每个任务施加显存与算力限制。",
      },
      {
        en: "A single physical GPU serves up to 10 concurrent tasks (deviceSplitCount=10) without oversubscription; Ascend and Hygon DCU will join the heterogeneous pool next.",
        zh: "单张物理 GPU 最多承载 10 个并发任务（deviceSplitCount=10）且不超卖；下一步计划将昇腾与海光 DCU 纳入异构算力池。",
      },
    ],
    url: "https://www.cncf.io/case-studies/seres/",
  },
  {
    name: "ZYT",
    nameZh: "卓驭科技",
    logo: "/img/adopters/zyt.png",
    logoZh: "/img/adopters/zyt-zh.svg",
    website: "https://www.zyt.com",
    publishedAt: "2026-09-29",
    metric: {
      en: "GPU utilization lifted from under 15% to over 55%, with >95% allocation",
      zh: "GPU 利用率从不足 15% 提升至 55% 以上，分配率超 95%",
    },
    summary: {
      en: "Building an elastic driving cloud for autonomous driving with Kubernetes, Koordinator, and HAMi, sharing fine-grained GPU slices across training, inference, and dev Codespaces.",
      zh: "基于 Kubernetes、Koordinator 与 HAMi 构建弹性自动驾驶驾驶云，为训练、推理与开发环境（Codespaces）提供细粒度 GPU 切片共享。",
    },
    highlights: [
      {
        en: "GPU allocation stays above 95% while overall utilization rose from under 15% to over 55%, about 60% on shared inference.",
        zh: "GPU 分配率保持在 95% 以上，整体利用率由不足 15% 提升至 55% 以上，共享推理场景约 60%。",
      },
      {
        en: "Codespaces GPU dev environments cut whole-GPU card usage by about 60%, serving 10+ algorithm, data, and platform teams.",
        zh: "Codespaces 开发环境整机 GPU 卡用量减少约 60%，支撑十余个算法、数据与平台团队。",
      },
      {
        en: "Two-level ElasticQuota with reservation and gang scheduling sustains 300K–800K pod scheduling per day with 100+ quota objects per cluster.",
        zh: "两级 ElasticQuota 配合资源预留与 Gang 调度，单集群 100+ 配额对象，支撑每日 30 万至 80 万 Pod 调度。",
      },
    ],
    url: "https://www.cncf.io/case-studies/zhuoyu-technology/",
  },
  {
    name: "CETC Cloud",
    nameZh: "电科云",
    logo: "/img/adopters/cetc.png",
    logoZh: "/img/adopters/cetc-zh.png",
    publishedAt: "2026-09-08",
    metric: {
      en: "15× dev capacity per appliance with 87.5% VRAM reclaimed",
      zh: "单台一体机开发环境容量提升 15 倍，显存回收 87.5%",
    },
    summary: {
      en: "Delivering an intelligent knowledge base appliance to project sites, sharing heterogeneous GPUs across text generation, embedding, and rerank models with HAMi on Kubernetes.",
      zh: "将智能知识库一体机交付至项目现场独立运行，基于 Kubernetes 与 HAMi 实现文本生成、Embedding、Rerank 等模型的 GPU 共享混部。",
    },
    highlights: [
      {
        en: "Concurrent dev Pods on the same 8-GPU appliance grew from 2 to 30 (15×).",
        zh: "同一台 8 卡一体机可承载的并发开发 Pod 由 2 个增至 30 个（15 倍）。",
      },
      {
        en: "Embedding moved from a dedicated 64 GB GPU to an 8 GB / 20% compute slice with negligible performance impact.",
        zh: "Embedding 服务由独占一整张 64 GB GPU 改为 8 GB 显存 / 20% 算力切片，性能几乎无损。",
      },
      {
        en: "Online services, batch jobs, and dev debugging share one unified Kubernetes scheduling process.",
        zh: "在线服务、批处理任务与研发调试统一纳入同一 Kubernetes 调度体系。",
      },
    ],
    url: "https://www.cncf.io/case-studies/cetc-cloud/",
  },
  {
    name: "Sangfor",
    nameZh: "深信服",
    logo: "/img/adopters/sangfor.jpg",
    website: "https://www.sangfor.com",
    publishedAt: "2026-09-08",
    metric: {
      en: "3×+ GPU utilization and 50% lower external model costs",
      zh: "GPU 利用率提升 3 倍以上，外部模型调用成本降低 50%",
    },
    summary: {
      en: "Building a production-grade shared GPU platform on Kubernetes, Volcano, and HAMi for 2,000+ R&D engineers.",
      zh: "基于 Kubernetes、Volcano 与 HAMi 构建生产级 GPU 共享平台，支撑 2000+ 研发工程师日常使用。",
    },
    highlights: [
      {
        en: "Models co-located per GPU grew from 1 to 8+, lifting GPU utilization more than 3×.",
        zh: "单卡混部模型数从 1 个增至 8 个以上，GPU 利用率提升 3 倍以上。",
      },
      {
        en: "External model invocation cost halved, from 400K to 200K RMB per month.",
        zh: "外部模型调用成本减半，从每月 40 万元降至 20 万元。",
      },
      {
        en: "Model failure recovery dropped from ~1 hour to under 10 minutes, sustaining 95%+ success under 3× peak traffic.",
        zh: "模型故障恢复时间从约 1 小时缩短至 10 分钟以内，3 倍峰值流量下成功率保持 95% 以上。",
      },
    ],
    url: "https://www.cncf.io/case-studies/sangfor/",
  },
  {
    name: "China Merchants Bank",
    nameZh: "招商银行",
    logo: "/img/adopters/china-merchants-bank.png",
    website: "https://www.cmbchina.com",
    publishedAt: "2026-07-02",
    metric: {
      en: "100% hardware pool utilization with topology-aware scheduling",
      zh: "拓扑感知调度下硬件资源池利用率达 100%",
    },
    summary: {
      en: "Building a unified heterogeneous AI compute scheduling platform on Kubernetes with HAMi for topology-aware scheduling and fine-grained accelerator sharing.",
      zh: "基于 Kubernetes 与 HAMi 构建统一的异构 AI 算力调度平台，实现拓扑感知调度与加速器细粒度共享。",
    },
    highlights: [
      {
        en: "Hardware pool utilization reached 100% via supernode module-aware paired allocation.",
        zh: "通过超节点模块感知的成对分配，硬件资源池利用率达 100%。",
      },
      {
        en: "Cross-machine scheduling for distributed training dropped by 30%.",
        zh: "分布式训练的跨机调度下降 30%。",
      },
      {
        en: "Fine-grained partitioning down to 1 GB memory / 1% compute per card.",
        zh: "细粒度切分最小至单卡 1 GB 显存 / 1% 算力。",
      },
    ],
    url: "https://www.cncf.io/case-studies/china-merchants-bank/",
  },
  {
    name: "NIO",
    nameZh: "蔚来汽车",
    logo: "/img/adopters/nio.svg",
    logoZh: "/img/adopters/nio-zh.svg",
    website: "https://www.nio.com",
    publishedAt: "2026-03-17",
    metric: {
      en: "10× GPU utilization improvement in CI pipelines",
      zh: "CI 流水线 GPU 利用率提升 10 倍",
    },
    summary: {
      en: "Improving GPU utilization for autonomous driving workloads with HAMi-based GPU virtualization on Kubernetes.",
      zh: "基于 HAMi 的 GPU 虚拟化，提升自动驾驶工作负载的 GPU 利用率。",
    },
    highlights: [
      {
        en: "30% reduction in GPU hours for simulation workloads.",
        zh: "仿真工作负载 GPU 时间减少 30%。",
      },
      {
        en: "Hybrid GPU sharing strategy combining HAMi with MIG and time-slicing.",
        zh: "采用混合 GPU 共享策略，结合 HAMi、MIG 和时间切片。",
      },
    ],
    url: "https://www.cncf.io/case-studies/nio/",
  },
  {
    name: "KE Holdings Inc.",
    nameZh: "贝壳",
    logo: "/img/case-studies/ke-holdings.png",
    website: "https://www.ke.com",
    publishedAt: "2026-02-05",
    metric: {
      en: "3x improvement in platform GPU utilization",
      zh: "平台 GPU 利用率提升 3 倍",
    },
    summary: {
      en: "Scaling machine learning infrastructure with HAMi-based GPU virtualization on Kubernetes.",
      zh: "基于 Kubernetes 和 HAMi 的 GPU 虚拟化，支撑机器学习基础设施规模化。",
    },
    highlights: [
      {
        en: "Improved overall cluster GPU efficiency under mixed workloads.",
        zh: "在混合负载下提升集群整体 GPU 资源效率。",
      },
      {
        en: "Enabled faster rollout of AI features with more predictable scheduling.",
        zh: "通过更可预测的调度能力，加速 AI 功能上线。",
      },
    ],
    url: "https://www.cncf.io/case-studies/ke-holdings-inc/",
  },
  {
    name: "DaoCloud",
    nameZh: "道客网络",
    logo: "/img/case-studies/daocloud.svg",
    website: "https://www.daocloud.io",
    publishedAt: "2025-12-02",
    metric: {
      en: ">80% average GPU utilization after vGPU adoption",
      zh: "采用 vGPU 后，平均 GPU 利用率超过 80%",
    },
    summary: {
      en: "Building a flexible GPU cloud with HAMi to increase utilization and improve delivery speed.",
      zh: "基于 HAMi 构建灵活 GPU 云，提升利用率并加快交付速度。",
    },
    highlights: [
      {
        en: "GPU operating costs were reduced by around 50%.",
        zh: "GPU 运营成本降低约 50%。",
      },
      {
        en: "Typical environment delivery time dropped from about one day to around twenty minutes.",
        zh: "典型环境交付时间由约 1 天缩短至约 20 分钟。",
      },
    ],
    url: "https://www.cncf.io/case-studies/daocloud/",
  },
  {
    name: "SF Technology",
    nameZh: "顺丰科技",
    logo: "/img/case-studies/sf-technology.svg",
    website: "https://www.sf-express.com",
    publishedAt: "2025-09-18",
    metric: {
      en: "Up to 57% GPU savings for production and test clusters",
      zh: "生产与测试集群最高节省 57% GPU 成本",
    },
    summary: {
      en: "Building a heterogeneous AI virtualization pooling solution (Effective GPU) with HAMi.",
      zh: "基于 HAMi 构建异构 AI 虚拟化资源池方案（Effective GPU）。",
    },
    highlights: [
      {
        en: "Reduced GPU waste in both production and non-production environments.",
        zh: "在生产与非生产环境中降低 GPU 闲置浪费。",
      },
      {
        en: "Improved utilization with a unified pool across heterogeneous accelerators.",
        zh: "通过异构加速器统一资源池，提升整体利用率。",
      },
    ],
    url: "https://www.cncf.io/case-studies/sf-technology/",
  },
  {
    name: "SNOW Corp.",
    nameZh: "SNOW",
    logo: "/img/case-studies/snow-corp.webp",
    website: "https://snow.me",
    publishedAt: "2026-05-05",
    metric: {
      en: "2× fewer GPUs with HAMi GPU sharing, handling 700% traffic spikes",
      zh: "借助 HAMi GPU 共享减少 50% GPU 需求，从容应对 700% 流量洪峰",
    },
    summary: {
      en: "Orchestrating 1,000+ A100 GPUs for GenAI features serving 200M+ global users with HAMi GPU sharing and KEDA autoscaling.",
      zh: "通过 HAMi GPU 共享和 KEDA 自动伸缩，编排 1000+ A100 GPU 为全球 2 亿用户提供 GenAI 服务。",
    },
    highlights: [
      {
        en: "2× fewer GPUs needed for training + inference pipelines via HAMi GPU sharing.",
        zh: "通过 HAMi GPU 共享，训练与推理流水线所需 GPU 减少一半。",
      },
      {
        en: "USD 17.4M in estimated cost savings compared to equivalent on-demand cloud GPU provisioning.",
        zh: "相比等量按需云 GPU，预估节省成本 1740 万美元。",
      },
      {
        en: "MTTR reduced by 91% (from ~2 hrs to ~10 min); GPU surge errors dropped by 85%.",
        zh: "MTTR 降低 91%（约 2 小时缩短至约 10 分钟）；GPU 涌流错误减少 85%。",
      },
    ],
    url: "https://www.cncf.io/case-studies/snow-corp/",
  },
  {
    name: "PREP EDU",
    nameZh: "PREP EDU",
    logo: "/img/case-studies/prep.svg",
    website: "https://www.prepedu.com",
    publishedAt: "2025-08-20",
    metric: {
      en: "90% of GPU infrastructure optimized using HAMi",
      zh: "90% GPU 基础设施通过 HAMi 得到优化",
    },
    summary: {
      en: "Improving AI inference orchestration with HAMi in education-focused workloads.",
      zh: "在教育场景 AI 推理业务中，借助 HAMi 优化资源编排。",
    },
    highlights: [
      {
        en: "Most GPU infrastructure was standardized and optimized through HAMi.",
        zh: "多数 GPU 基础设施通过 HAMi 实现标准化与优化。",
      },
      {
        en: "Strengthened stability and efficiency for inference-heavy traffic.",
        zh: "增强了推理型高并发流量下的稳定性与效率。",
      },
    ],
    url: "https://www.cncf.io/case-studies/prep-edu/",
  },
];

export default [...caseStudiesData].sort(
  (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt),
);
