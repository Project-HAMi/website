---
title: HAMi-core 设计
---

HAMi-core 是一个为 CUDA 环境设计的 hook 库，作为容器内的 GPU 资源控制器，已被 [HAMi](https://github.com/Project-HAMi/HAMi) 和 [Volcano](https://github.com/volcano-sh/devices) 等项目采用。

![HAMi-core 架构图，显示 GPU 资源控制器设计](/img/docs/common/developers/hami-core-design/hami-arch.png)

## 功能特性

HAMi-core 提供以下核心功能：

1. 设备显存虚拟化

   ![nvidia-smi 输出示例，显示 HAMi-core 虚拟化后的 GPU 内存](/img/docs/common/developers/hami-core-design/sample-nvidia-smi.png)

2. 限制设备使用率

   通过自定义的时间片机制控制 GPU 使用情况。

3. 实时监控设备使用率

## 设计原理

HAMi-core 通过劫持 CUDA 运行时库（`libcudart.so`）与 CUDA 驱动库（`libcuda.so`）之间的 API 调用来实现其功能，如下图所示：

![HAMi-core 位置图，显示 CUDA Runtime 和 Driver 之间的 API 调用拦截](/img/docs/common/developers/hami-core-design/hami-core-position.png)

## 在 Slurm 下运行

1. 设定限制：在 TaskProlog 中，如果输出 `export LD_PRELOAD=<libvgpu.so path>` 和 `export CUDA_DEVICE_MEMORY_LIMIT=<value>`，则优先于作业提交时设置的值（例如，`sbatch --export`）。

2. 每个作业的缓存：`/tmp/cudevshr.slurm-<SLURM_JOB_ID>.cache`，同一节点上同一作业的多个步骤共享此文件。如果设置了 `CUDA_DEVICE_MEMORY_SHARED_CACHE`，或同时设置了 `POD_UID` 和 `CONTAINER_NAME`，则以其为准。如果无法打开此文件，进程将终止。这需要比 HAMi v2.11.1 所带版本更新的 HAMi-core；旧版本的所有作业共用 `/tmp/cudevshr.cache`。

3. Epilog：`rm -f /tmp/cudevshr.slurm-$SLURM_JOB_ID.cache`

4. 这不是硬性限制：作业可以执行 `unset LD_PRELOAD`，或导出更大的 `CUDA_DEVICE_MEMORY_LIMIT`。

5. 查看作业 GPU 使用情况：如果您在第一步中使用 TaskProlog 添加了 `LD_PRELOAD` 和 `CUDA_DEVICE_MEMORY_LIMIT`，可以使用以下命令检查作业使用情况和 HAMi 限制。

   ```bash
   srun --jobid=<SLURM_JOB_ID> --overlap nvidia-smi --query-gpu=index,memory.used,memory.total --format=csv
   ```

   `memory.used` 是每个 GPU 上作业中所有进程的使用量之和，`memory.total` 是 HAMi 限制。默认的 `nvidia-smi` 表格例如显示为 `3689MiB / 6144MiB`。

   如果你没有使用 TaskProlog，请先在子 shell 中执行 `unset LD_PRELOAD CUDA_DEVICE_MEMORY_LIMIT CUDA_DEVICE_MEMORY_SHARED_CACHE POD_UID CONTAINER_NAME`，再添加 `--export=ALL,LD_PRELOAD=<path>,CUDA_DEVICE_MEMORY_LIMIT=<value>`。该值必须与授予该作业的值相同。如果 `LD_PRELOAD` 丢失，则显示完整的 GPU 值。

   ```bash
   (unset LD_PRELOAD CUDA_DEVICE_MEMORY_LIMIT CUDA_DEVICE_MEMORY_SHARED_CACHE POD_UID CONTAINER_NAME; srun --jobid=<SLURM_JOB_ID> --overlap --export=ALL,LD_PRELOAD=<path>,CUDA_DEVICE_MEMORY_LIMIT=<value> nvidia-smi --query-gpu=index,memory.used,memory.total --format=csv)
   ```

   如果设置了 `CUDA_DEVICE_MEMORY_SHARED_CACHE` 或 `POD_UID`·`CONTAINER_NAME`，则必须将其与环境变量一起传递，以读取与作业相同的缓存。

   ```bash
   (unset LD_PRELOAD CUDA_DEVICE_MEMORY_LIMIT CUDA_DEVICE_MEMORY_SHARED_CACHE POD_UID CONTAINER_NAME; srun --jobid=<SLURM_JOB_ID> --overlap --export=ALL,LD_PRELOAD=<path>,CUDA_DEVICE_MEMORY_LIMIT=<value>,CUDA_DEVICE_MEMORY_SHARED_CACHE=<cache_path> nvidia-smi --query-gpu=index,memory.used,memory.total --format=csv)
   ```

   HAMi-core 信息会输出到标准错误（stderr），因此可以通过 `2>/dev/null` 来隐藏它。
