---
title: HAMi-core design
---

HAMi-core is a hook library designed for the CUDA environment. It functions as an in-container GPU resource controller and has been adopted by projects like [HAMi](https://github.com/Project-HAMi/HAMi) and [Volcano](https://github.com/volcano-sh/devices).

![HAMi-core architecture diagram showing GPU resource controller design](/img/docs/common/developers/hami-core-design/hami-arch.png)

## Features

HAMi-core offers the following key features:

1. Virtualize the device memory

   ![nvidia-smi output showing virtualized GPU memory with HAMi-core](/img/docs/common/developers/hami-core-design/sample-nvidia-smi.png)

2. Limit the device utilization

   Implements a custom time-slicing mechanism to control GPU usage.

3. Monitor the device utilization in real time

## Design

HAMi-core works by intercepting API calls between the CUDA Runtime (`libcudart.so`) and the CUDA Driver (`libcuda.so`), as shown below:

![HAMi-core position diagram showing API call interception between CUDA Runtime and Driver](/img/docs/common/developers/hami-core-design/hami-core-position.png)

## Running under Slurm

1. Set the limit: In TaskProlog, if you output `export LD_PRELOAD=<libvgpu.so path>` and `export CUDA_DEVICE_MEMORY_LIMIT=<value>`, it takes precedence over the value set at job submission (for example, `sbatch --export`).

2. Per-job cache: `/tmp/cudevshr.slurm-<SLURM_JOB_ID>.cache`, and steps of the same job on the same node share this file. If `CUDA_DEVICE_MEMORY_SHARED_CACHE` is set, or both `POD_UID` and `CONTAINER_NAME` are set, that takes precedence. If this file cannot be opened, the process will terminate. This needs a HAMi-core newer than the one in HAMi v2.11.1; older ones use `/tmp/cudevshr.cache` for all jobs.

3. Epilog: `rm -f /tmp/cudevshr.slurm-$SLURM_JOB_ID.cache`

4. Not a hard limit: a job can `unset LD_PRELOAD` or export a higher `CUDA_DEVICE_MEMORY_LIMIT`.

5. View job GPU usage: If you have added `LD_PRELOAD` and `CUDA_DEVICE_MEMORY_LIMIT` using TaskProlog as in step 1, you can check job usage and HAMi limits with the following command.

   ```bash
   srun --jobid=<SLURM_JOB_ID> --overlap nvidia-smi --query-gpu=index,memory.used,memory.total --format=csv
   ```

   `memory.used` is the sum of the usage of all processes in the job on each GPU, and `memory.total` is the HAMi limit. The default `nvidia-smi` table shows, for example, `3689MiB / 6144MiB`.

   If you are not using TaskProlog, run `unset LD_PRELOAD CUDA_DEVICE_MEMORY_LIMIT CUDA_DEVICE_MEMORY_SHARED_CACHE POD_UID CONTAINER_NAME` in a subshell and add `--export=ALL,LD_PRELOAD=<path>,CUDA_DEVICE_MEMORY_LIMIT=<value>`. The value must be the same as the one given to the job. If `LD_PRELOAD` is missing, the full GPU value is displayed.

   ```bash
   (unset LD_PRELOAD CUDA_DEVICE_MEMORY_LIMIT CUDA_DEVICE_MEMORY_SHARED_CACHE POD_UID CONTAINER_NAME; srun --jobid=<SLURM_JOB_ID> --overlap --export=ALL,LD_PRELOAD=<path>,CUDA_DEVICE_MEMORY_LIMIT=<value> nvidia-smi --query-gpu=index,memory.used,memory.total --format=csv)
   ```

   If you have set `CUDA_DEVICE_MEMORY_SHARED_CACHE`, `POD_UID`, or `CONTAINER_NAME`, you must pass the same values to the environment variable to read the cache.

   ```bash
   (unset LD_PRELOAD CUDA_DEVICE_MEMORY_LIMIT CUDA_DEVICE_MEMORY_SHARED_CACHE POD_UID CONTAINER_NAME; srun --jobid=<SLURM_JOB_ID> --overlap --export=ALL,LD_PRELOAD=<path>,CUDA_DEVICE_MEMORY_LIMIT=<value>,CUDA_DEVICE_MEMORY_SHARED_CACHE=<cache_path> nvidia-smi --query-gpu=index,memory.used,memory.total --format=csv)
   ```

   The HAMi-core information is output to stderr, so it can be hidden using `2>/dev/null`.
