(function () {
    'use strict';

    const MODELS = [
        // Dense local models, from each repository's model card and config.json.
        ...[['0.6',0.6,28,16],['4',4,36,32],['8',8.2,36,32],['14',14.8,40,40]].map(([size,paramsB,layers,attnHeads]) => ({
            id: 'qwen3-' + size + 'b', name: 'Qwen3 ' + size + 'B', group: 'Qwen3 (Dense)',
            hf: 'Qwen/Qwen3-' + size + 'B', paramsB, activeParamsB:paramsB,
            layers, attnHeads, kvHeads:8, headDim:128, maxCtx:40960, arch:'GQA'
        })),
        // Gemma 4 (Google)
        {
            id: 'gemma-4-26b-a4b',
            name: 'Gemma 4 26B-A4B (MoE)',
            group: 'Gemma 4 (Google)',
            hf: 'google/gemma-4-26B-A4B-it',
            paramsB: 25.2,
            activeParamsB: 4.0,
            layers: 30,
            attnHeads: 16,
            kvHeads: 8,
            headDim: 256,
            slidingWindow: 1024,
            globalLayers: 5,
            maxCtx: 262144,
            arch: 'GQA + SWA + MoE'
        },
        {
            id: 'gemma-4-31b',
            name: 'Gemma 4 31B (Dense)',
            group: 'Gemma 4 (Google)',
            hf: 'google/gemma-4-31B-it',
            paramsB: 30.7,
            activeParamsB: 30.7,
            layers: 60,
            attnHeads: 32,
            kvHeads: 16,
            headDim: 256,
            slidingWindow: 1024,
            globalLayers: 10,
            maxCtx: 262144,
            arch: 'GQA + SWA'
        },
        {
            id: 'gemma-4-e2b',
            name: 'Gemma 4 E2B (Edge)',
            group: 'Gemma 4 (Google)',
            hf: 'google/gemma-4-E2B-it',
            paramsB: 5.1,
            activeParamsB: 2.3,
            layers: 35,
            attnHeads: 8,
            kvHeads: 1,
            headDim: 256,
            slidingWindow: 1024,
            globalLayers: 6,
            maxCtx: 131072,
            arch: 'MQA + SWA'
        },
        // OpenAI gpt-oss
        {
            id: 'gpt-oss-120b',
            name: 'gpt-oss-120b (MoE)',
            group: 'OpenAI gpt-oss',
            hf: 'openai/gpt-oss-120b',
            paramsB: 117.0,
            activeParamsB: 5.1,
            layers: 36,
            attnHeads: 64,
            kvHeads: 8,
            headDim: 64,
            maxCtx: 131072,
            arch: 'GQA + MoE'
        },
        {
            id: 'gpt-oss-20b',
            name: 'gpt-oss-20b (MoE)',
            group: 'OpenAI gpt-oss',
            hf: 'openai/gpt-oss-20b',
            paramsB: 21.0,
            activeParamsB: 3.6,
            layers: 24,
            attnHeads: 64,
            kvHeads: 8,
            headDim: 64,
            maxCtx: 131072,
            arch: 'GQA + MoE'
        },
        // Qwen 4 / 3.8 / 3.6 / 3.5 (Alibaba - 3:1 Hybrid DeltaNet + Full Attention)
        {
            id: 'qwen-3.8-27b',
            name: 'Qwen 3.8 27B (Dense, Hybrid)',
            group: 'Qwen 4 / 3.8 / 3.6 (Alibaba)',
            hf: 'Qwen/Qwen3.8-27B',
            paramsB: 27.0,
            activeParamsB: 27.0,
            layers: 64,
            fullAttnLayers: 16, // full_attention_interval: 4 (3:1 DeltaNet)
            attnHeads: 24,
            kvHeads: 4,
            headDim: 256,
            maxCtx: 262144,
            arch: 'DeltaNet 3:1'
        },
        {
            id: 'qwen-3.8-flash-next',
            name: 'Qwen 3.8 Flash-Next (MoE, Hybrid)',
            group: 'Qwen 4 / 3.8 / 3.6 (Alibaba)',
            hf: 'Qwen/Qwen3.8-Flash-Next',
            paramsB: 80.0,
            activeParamsB: 6.0,
            layers: 48,
            fullAttnLayers: 12,
            attnHeads: 32,
            kvHeads: 2,
            headDim: 256,
            maxCtx: 262144,
            arch: 'DeltaNet 3:1 + MoE'
        },
        {
            id: 'qwen-4-max-2.4t',
            name: 'Qwen 4 Max / 3.8 2.4T-A95B (MoE)',
            group: 'Qwen 4 / 3.8 / 3.6 (Alibaba)',
            hf: 'Qwen/Qwen3.8-2.4T-A95B',
            paramsB: 2400.0,
            activeParamsB: 95.0,
            layers: 96,
            fullAttnLayers: 24,
            attnHeads: 64,
            kvHeads: 4,
            headDim: 256,
            maxCtx: 262144,
            arch: 'DeltaNet 3:1 + MoE'
        },
        {
            id: 'qwen-3.6-35b-a3b',
            name: 'Qwen 3.6 35B-A3B (MoE, Hybrid)',
            group: 'Qwen 4 / 3.8 / 3.6 (Alibaba)',
            hf: 'Qwen/Qwen3.6-35B-A3B',
            paramsB: 35.0,
            activeParamsB: 3.0,
            layers: 40,
            fullAttnLayers: 10,
            attnHeads: 16,
            kvHeads: 2,
            headDim: 256,
            maxCtx: 262144,
            arch: 'DeltaNet 3:1 + MoE'
        },
        {
            id: 'qwen-3.5-122b-a10b',
            name: 'Qwen 3.5 122B-A10B (MoE, Hybrid)',
            group: 'Qwen 4 / 3.8 / 3.6 (Alibaba)',
            hf: 'Qwen/Qwen3.5-122B-A10B',
            paramsB: 122.0,
            activeParamsB: 10.0,
            layers: 48,
            fullAttnLayers: 12,
            attnHeads: 32,
            kvHeads: 2,
            headDim: 256,
            maxCtx: 262144,
            arch: 'DeltaNet 3:1 + MoE'
        },
        {
            id: 'qwen-3.5-397b-a17b',
            name: 'Qwen 3.5 397B-A17B (MoE, Hybrid)',
            group: 'Qwen 4 / 3.8 / 3.6 (Alibaba)',
            hf: 'Qwen/Qwen3.5-397B-A17B',
            paramsB: 397.0,
            activeParamsB: 17.0,
            layers: 60,
            fullAttnLayers: 15,
            attnHeads: 32,
            kvHeads: 2,
            headDim: 256,
            maxCtx: 262144,
            arch: 'DeltaNet 3:1 + MoE'
        },
        // DeepSeek & Kimi (MLA + MoE)
        {
            id: 'deepseek-v3.2-671b',
            name: 'DeepSeek-V3.2 / R1 671B (MLA + MoE)',
            group: 'DeepSeek & Kimi (MLA)',
            hf: 'deepseek-ai/DeepSeek-V3.2',
            paramsB: 671.0,
            activeParamsB: 37.0,
            layers: 61,
            attnHeads: 128,
            kvHeads: 128,
            headDim: 128,
            mlaDim: 576, // kv_lora_rank (512) + qk_rope_head_dim (64)
            maxCtx: 131072,
            arch: 'MLA + MoE'
        },
        {
            id: 'kimi-k2-1t',
            name: 'Kimi K2 1T-A32B (MLA + MoE)',
            group: 'DeepSeek & Kimi (MLA)',
            hf: 'moonshotai/Kimi-K2-Instruct',
            paramsB: 1000.0,
            activeParamsB: 32.0,
            layers: 61,
            attnHeads: 64,
            kvHeads: 64,
            headDim: 128,
            mlaDim: 576, // kv_lora_rank (512) + qk_rope_head_dim (64)
            maxCtx: 131072,
            arch: 'MLA + MoE'
        },
        // Llama 4 & 3 (Meta)
        {
            id: 'llama-4-scout',
            name: 'Llama 4 Scout 109B-A17B (MoE)',
            group: 'Llama 4 & 3 (Meta)',
            hf: 'meta-llama/Llama-4-Scout-17B-16E-Instruct',
            paramsB: 109.0,
            activeParamsB: 17.0,
            layers: 48,
            attnHeads: 40,
            kvHeads: 8,
            headDim: 128,
            maxCtx: 131072,
            arch: 'GQA + MoE'
        },
        {
            id: 'llama-4-maverick',
            name: 'Llama 4 Maverick 400B-A17B (MoE)',
            group: 'Llama 4 & 3 (Meta)',
            hf: 'meta-llama/Llama-4-Maverick-17B-128E-Instruct',
            paramsB: 400.0,
            activeParamsB: 17.0,
            layers: 48,
            attnHeads: 40,
            kvHeads: 8,
            headDim: 128,
            maxCtx: 131072,
            arch: 'GQA + MoE'
        },
        {
            id: 'llama-3.3-70b',
            name: 'Llama 3.3 70B Instruct',
            group: 'Llama 4 & 3 (Meta)',
            hf: 'meta-llama/Llama-3.3-70B-Instruct',
            paramsB: 70.6,
            activeParamsB: 70.6,
            layers: 80,
            attnHeads: 64,
            kvHeads: 8,
            headDim: 128,
            maxCtx: 131072,
            arch: 'GQA'
        },
        {
            id: 'llama-3.1-8b',
            name: 'Llama 3.1 8B Instruct',
            group: 'Llama 4 & 3 (Meta)',
            hf: 'meta-llama/Llama-3.1-8B-Instruct',
            paramsB: 8.03,
            activeParamsB: 8.03,
            layers: 32,
            attnHeads: 32,
            kvHeads: 8,
            headDim: 128,
            maxCtx: 131072,
            arch: 'GQA'
        },
        // Custom
        {
            id: 'custom',
            name: 'Custom Model (or paste config.json)',
            group: 'Custom',
            hf: 'org/your-model',
            paramsB: 30.0,
            activeParamsB: 30.0,
            layers: 48,
            attnHeads: 32,
            kvHeads: 8,
            headDim: 128,
            maxCtx: 131072,
            arch: 'Custom'
        }
    ];

    const QUANTS = [
        { id: 'fp16', label: 'BF16 / FP16', bytes: 2.0, vllmFlag: '' },
        { id: 'fp8', label: 'FP8 / INT8', bytes: 1.0, vllmFlag: '--quantization fp8' },
        { id: 'awq4', label: '4-bit (AWQ/MXFP4)', bytes: 0.55, vllmFlag: '--quantization awq' },
        { id: 'q4km', label: 'GGUF Q4_K_M', bytes: 0.60, vllmFlag: '' },
        { id: 'fp32', label: 'FP32', bytes: 4.0, vllmFlag: '--dtype float32' }
    ];

    const KV_TYPES = [
        { id: 'fp16', label: 'FP16 / BF16 (2 B)', bytes: 2.0, vllmFlag: '' },
        { id: 'fp8', label: 'FP8 (1 B)', bytes: 1.0, vllmFlag: '--kv-cache-dtype fp8' }
    ];

    const GPUS = [
        { id:'win-8', machine:'win', name:'Windows PC', short:'Windows PC', vram:8, bw:null, group:'Local profiles' },
        { id:'m6-pro-32', machine:'mac', name:'MacBook M6 Pro', short:'MacBook M6 Pro', apple:true, vram:32, bw:null, group:'Local profiles' },
        { id: 'h100-80', name: 'NVIDIA H100 80GB SXM', short: 'H100 80GB', vram: 80, bw: 3350, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'h200-141', name: 'NVIDIA H200 141GB', short: 'H200 141GB', vram: 141, bw: 4800, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'b200-192', name: 'NVIDIA B200 192GB', short: 'B200 192GB', vram: 192, bw: 8000, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'a100-80', name: 'NVIDIA A100 80GB SXM', short: 'A100 80GB', vram: 80, bw: 2039, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'a100-40', name: 'NVIDIA A100 40GB', short: 'A100 40GB', vram: 40, bw: 1555, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'l40s-48', name: 'NVIDIA L40S 48GB', short: 'L40S 48GB', vram: 48, bw: 864, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'l4-24', name: 'NVIDIA L4 24GB', short: 'L4 24GB', vram: 24, bw: 300, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'a10g-24', name: 'NVIDIA A10G 24GB', short: 'A10G 24GB', vram: 24, bw: 600, k8s: 'nvidia.com/gpu', group: 'Data Center', mig: false, apple: false },
        { id: 'mig-1g10', name: 'H100 MIG 1g.10gb', short: 'MIG 1g.10gb', vram: 10, bw: 420, k8s: 'nvidia.com/mig-1g.10gb', group: 'MIG Slices', mig: true, apple: false },
        { id: 'mig-2g20', name: 'H100 MIG 2g.20gb', short: 'MIG 2g.20gb', vram: 20, bw: 840, k8s: 'nvidia.com/mig-2g.20gb', group: 'MIG Slices', mig: true, apple: false },
        { id: 'mig-3g40', name: 'H100 MIG 3g.40gb', short: 'MIG 3g.40gb', vram: 40, bw: 1675, k8s: 'nvidia.com/mig-3g.40gb', group: 'MIG Slices', mig: true, apple: false },
        { id: 'rtx-5090', name: 'NVIDIA RTX 5090 32GB', short: 'RTX 5090 32GB', vram: 32, bw: 1792, k8s: 'nvidia.com/gpu', group: 'Workstation / Local', mig: false, apple: false },
        { id: 'rtx-4090', name: 'NVIDIA RTX 4090 24GB', short: 'RTX 4090 24GB', vram: 24, bw: 1008, k8s: 'nvidia.com/gpu', group: 'Workstation / Local', mig: false, apple: false },
        { id: 'laptop-8gb', name: 'Laptop GPU 8GB (RTX 4060/4070 Mobile)', short: 'Laptop 8GB', vram: 8, bw: 256, k8s: 'nvidia.com/gpu', group: 'Workstation / Local', mig: false, apple: false },
        { id: 'm4-32', name: 'Apple M4 32GB (Unified)', short: 'Mac 32GB', vram: 32, bw: 120, k8s: null, group: 'Workstation / Local', mig: false, apple: true },
        { id: 'm4-max-128', name: 'Apple M4 Max 128GB (Unified)', short: 'Mac 128GB', vram: 128, bw: 546, k8s: null, group: 'Workstation / Local', mig: false, apple: true },
        { id: 'custom-gpu', name: 'Custom GPU (Manual VRAM)', short: 'Custom GPU', vram: 48, bw: 1000, k8s: 'nvidia.com/gpu', group: 'Custom', mig: false, apple: false }
    ];

    const FLEET_TARGETS = [
        { gpuId: 'laptop-8gb', tp: 1 },
        { gpuId: 'mig-2g20', tp: 1 },
        { gpuId: 'mig-3g40', tp: 1 },
        { gpuId: 'l4-24', tp: 1 },
        { gpuId: 'rtx-5090', tp: 1 },
        { gpuId: 'l40s-48', tp: 1 },
        { gpuId: 'h100-80', tp: 1 },
        { gpuId: 'h100-80', tp: 2 },
        { gpuId: 'h100-80', tp: 4 },
        { gpuId: 'h100-80', tp: 8 },
        { gpuId: 'h200-141', tp: 1 },
        { gpuId: 'h200-141', tp: 8 },
        { gpuId: 'm4-32', tp: 1 }
    ];

    const SCENARIOS = {
        'gemma4-moe': {
            modelId: 'gemma-4-26b-a4b', quantId: 'fp8', kvId: 'fp16',
            ctx: 16384, users: 16, prefixShare: 20, gpuId: 'l40s-48', tp: 1, util: 0.90, overhead: 2.0
        },
        'gpt-oss-120b': {
            modelId: 'gpt-oss-120b', quantId: 'awq4', kvId: 'fp8',
            ctx: 16384, users: 8, prefixShare: 30, gpuId: 'h100-80', tp: 1, util: 0.90, overhead: 2.0
        },
        'llama4-scout': {
            modelId: 'llama-4-scout', quantId: 'fp8', kvId: 'fp8',
            ctx: 16384, users: 24, prefixShare: 40, gpuId: 'h100-80', tp: 2, util: 0.90, overhead: 2.0
        },
        'kimi-k2': {
            modelId: 'kimi-k2-1t', quantId: 'fp8', kvId: 'fp8',
            ctx: 32768, users: 24, prefixShare: 50, gpuId: 'b200-192', tp: 8, util: 0.90, overhead: 2.5
        },
        'qwen3-mac': {
            modelId: 'qwen-3.6-35b-a3b', quantId: 'q4km', kvId: 'fp16',
            ctx: 16384, users: 1, prefixShare: 0, gpuId: 'm6-pro-32', tp: 1, util: 0.75, overhead: 1.5
        }
    };

    const TP_EFFICIENCY = { 1: 1.0, 2: 0.92, 4: 0.85, 8: 0.78 };
    const GB = 1e9;

    const state = {
        modelId: 'llama-3.1-8b',
        quantId: 'q4km',
        kvId: 'fp16',
        ctx: 8192,
        users: 1,
        prefixShare: 0,
        gpuId: 'win-8',
        hostReserve: 8,
        manualVram: 48,
        manualBw: 864,
        tp: 1,
        util: 0.90,
        overhead: 1,
        cmdTab: 'vllm',
        custom: {
            paramsB: 30.0,
            activeParamsB: 30.0,
            layers: 48,
            kvHeads: 8,
            headDim: 128,
            maxCtx: 131072
        }
    };

    const $ = (id) => document.getElementById(id);

    function getModel() {
        const base = MODELS.find((m) => m.id === state.modelId) || MODELS[0];
        if (base.id !== 'custom') return base;
        return Object.assign({}, base, {
            paramsB: Math.max(0.1, Number(state.custom.paramsB) || 8),
            activeParamsB: Math.max(0.1, Number(state.custom.activeParamsB) || Number(state.custom.paramsB) || 8),
            layers: Math.max(1, Math.round(Number(state.custom.layers) || 32)),
            kvHeads: Math.max(1, Math.round(Number(state.custom.kvHeads) || 8)),
            headDim: Math.max(16, Math.round(Number(state.custom.headDim) || 128)),
            maxCtx: Math.max(512, Math.round(Number(state.custom.maxCtx) || 65536))
        });
    }

    function getQuant() {
        return QUANTS.find((q) => q.id === state.quantId) || QUANTS[0];
    }

    function getKvType() {
        return KV_TYPES.find((k) => k.id === state.kvId) || KV_TYPES[0];
    }

    function getGpu(gpuId) {
        const id = gpuId || state.gpuId;
        const base = GPUS.find((g) => g.id === id) || GPUS[0];
        if (id === 'custom-gpu') {
            const vram = Math.max(1, Number(state.manualVram) || 48);
            const bw = Math.max(50, Number(state.manualBw) || 1000);
            return Object.assign({}, base, {
                vram: vram,
                bw: bw,
                short: 'Custom ' + vram + 'GB',
                name: 'Custom GPU (' + vram + ' GB)'
            });
        }
        return base;
    }

    function kvBytesForRequest(model, kvBytes, ctxLen) {
        if (model.mlaDim) {
            return model.layers * model.mlaDim * kvBytes * ctxLen;
        }
        const perLayerPerTok = 2 * model.kvHeads * model.headDim * kvBytes;
        if (model.fullAttnLayers) {
            // Hybrid DeltaNet + Full Attention: only full-attention layers grow KV cache with context
            return model.fullAttnLayers * perLayerPerTok * ctxLen;
        }
        if (model.slidingWindow && model.globalLayers) {
            const localLayers = Math.max(0, model.layers - model.globalLayers);
            const localTok = Math.min(ctxLen, model.slidingWindow);
            return perLayerPerTok * (model.globalLayers * ctxLen + localLayers * localTok);
        }
        return model.layers * perLayerPerTok * ctxLen;
    }

    // A sliding layer can reuse only prefix tokens still inside its live window.
    function sharedBytes(model, bytes, ctx, prefix) {
        if (!model.slidingWindow || !model.globalLayers) return kvBytesForRequest(model, bytes, prefix);
        const overlap = Math.max(0, prefix - Math.max(0, ctx - model.slidingWindow));
        return 2 * bytes * model.kvHeads * model.headDim *
            (model.globalLayers * prefix + (model.layers - model.globalLayers) * overlap);
    }

    function kvBytesForWorkload(model, kvBytes, ctxLen, users, prefixSharePct) {
        const p = Math.min(0.95, Math.max(0, prefixSharePct / 100));
        if (users <= 1 || p === 0) {
            return kvBytesForRequest(model, kvBytes, ctxLen) * users;
        }
        const sharedLen = Math.round(ctxLen * p);
        const fullReq = kvBytesForRequest(model, kvBytes, ctxLen);
        const sharedPrefix = sharedBytes(model, kvBytes, ctxLen, sharedLen);
        const uniqueSuffix = Math.max(0, fullReq - sharedPrefix);
        return sharedPrefix + users * uniqueSuffix;
    }

    function maxUsersForPool(model, kvBytes, poolBytes, ctxLen, prefixSharePct) {
        if (poolBytes <= 0) return 0;
        const fullReq = kvBytesForRequest(model, kvBytes, ctxLen);
        if (fullReq <= 0 || poolBytes < fullReq) return 0;
        const p = Math.min(0.95, Math.max(0, prefixSharePct / 100));
        if (p === 0) return Math.floor(poolBytes / fullReq);
        const sharedPrefix = sharedBytes(model, kvBytes, ctxLen, Math.round(ctxLen * p));
        const uniqueSuffix = Math.max(1, fullReq - sharedPrefix);
        return 1 + Math.floor((poolBytes - fullReq) / uniqueSuffix);
    }

    function evaluateTarget(model, quant, kvType, gpu, tp, ctx, users, prefixShare, util, overheadPerGpu) {
        const effTp = (gpu.mig || gpu.apple || gpu.machine) ? 1 : tp;
        const totalVramGb = gpu.vram * effTp;
        const usableBudgetGb = totalVramGb * util;
        const reservedGb = totalVramGb - usableBudgetGb;
        const weightsGb = model.paramsB * quant.bytes;
        const overheadGb = overheadPerGpu * effTp;
        const kvPerReqBytes = kvBytesForRequest(model, kvType.bytes, ctx);
        const kvPerTokBytes = kvPerReqBytes / Math.max(1, ctx);
        const kvNeededGb = kvBytesForWorkload(model, kvType.bytes, ctx, users, prefixShare) / GB;
        const kvPoolGb = usableBudgetGb - weightsGb - overheadGb;
        const requiredGb = weightsGb + kvNeededGb + overheadGb;
        const headroomGb = usableBudgetGb - requiredGb;
        const maxUsers = maxUsersForPool(model, kvType.bytes, kvPoolGb * GB, ctx, prefixShare);
        const maxTokensPool = kvPoolGb > 0 ? Math.floor((kvPoolGb * GB) / Math.max(1, kvPerTokBytes)) : 0;

        const activeWeightsGb = (model.activeParamsB || model.paramsB) * quant.bytes;
        const effBw = gpu.bw * effTp * (TP_EFFICIENCY[effTp] || 0.78);
        const singleReqKvGb = kvPerReqBytes / GB;
        const decodeTokPerSec = effBw / Math.max(0.1, activeWeightsGb + singleReqKvGb);

        let status = 'fit';
        if (kvPoolGb <= 0) {
            status = 'oom-weights';
        } else if (kvNeededGb > kvPoolGb) {
            status = 'oom-kv';
        } else if (headroomGb / usableBudgetGb < 0.1) {
            status = 'tight';
        }

        return {
            effTp,
            totalVramGb,
            usableBudgetGb,
            reservedGb,
            weightsGb,
            overheadGb,
            kvPerTokBytes,
            kvPerReqGb: singleReqKvGb,
            kvNeededGb,
            kvPoolGb,
            requiredGb,
            headroomGb,
            maxUsers,
            maxTokensPool,
            decodeTokPerSec,
            status
        };
    }

    function fmtGb(n) {
        if (!Number.isFinite(n)) return '0 GB';
        if (Math.abs(n) >= 100) return n.toFixed(0) + ' GB';
        if (Math.abs(n) >= 10) return n.toFixed(1) + ' GB';
        return n.toFixed(2) + ' GB';
    }

    function fmtInt(n) {
        return Math.max(0, Math.floor(n)).toLocaleString('en-US');
    }

    function fmtCtx(n) {
        if (n >= 1024 && n % 1024 === 0) return (n / 1024) + 'k';
        return fmtInt(n);
    }

    function buildVllmCommand(model, quant, kvType, gpu, res) {
        const lines = [
            'vllm serve ' + model.hf + ' \\'
        ];
        if (res.effTp > 1) {
            lines.push('  --tensor-parallel-size ' + res.effTp + ' \\');
        }
        if (quant.vllmFlag) {
            lines.push('  ' + quant.vllmFlag + ' \\');
        }
        if (kvType.vllmFlag) {
            lines.push('  ' + kvType.vllmFlag + ' \\');
        }
        lines.push('  --max-model-len ' + state.ctx + ' \\');
        lines.push('  --gpu-memory-utilization ' + state.util.toFixed(2) + ' \\');
        if (state.prefixShare > 0) {
            lines.push('  --enable-prefix-caching \\');
        }
        lines.push('  --max-num-seqs ' + Math.max(1, Math.min(state.users, Math.max(1, res.maxUsers))));

        return lines.join('\n');
    }

    function buildK8sYaml(model, gpu, res) {
        const resourceName = gpu.k8s || 'nvidia.com/gpu';
        const gpuCount = gpu.mig ? 1 : res.effTp;
        const shmGi = Math.max(4, Math.min(32, Math.ceil(res.weightsGb * 0.25)));
        return [
            'apiVersion: apps/v1',
            'kind: Deployment',
            'metadata:',
            '  name: vllm-' + model.id.replace(/[^a-z0-9-]/g, '-'),
            'spec:',
            '  replicas: 1',
            '  template:',
            '    spec:',
            '      containers:',
            '        - name: vllm',
            '          image: vllm/vllm-openai:latest',
            '          resources:',
            '            limits:',
            '              ' + resourceName + ': "' + gpuCount + '"',
            '              memory: "' + Math.max(16, Math.ceil(res.weightsGb * 1.4)) + 'Gi"',
            '            requests:',
            '              ' + resourceName + ': "' + gpuCount + '"',
            '          volumeMounts:',
            '            - name: dshm',
            '              mountPath: /dev/shm',
            '      volumes:',
            '        - name: dshm',
            '          emptyDir:',
            '            medium: Memory',
            '            sizeLimit: ' + shmGi + 'Gi'
        ].join('\n');
    }

    function populateSelects() {
        const modelSel = $('vc-model');
        modelSel.innerHTML = '';
        const modelGroups = {};
        MODELS.forEach((m) => {
            if (!modelGroups[m.group]) modelGroups[m.group] = [];
            modelGroups[m.group].push(m);
        });
        Object.keys(modelGroups).forEach((grp) => {
            const og = document.createElement('optgroup');
            og.label = grp;
            modelGroups[grp].forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.id;
                opt.textContent = m.name;
                og.appendChild(opt);
            });
            modelSel.appendChild(og);
        });

        const gpuSel = $('vc-gpu');
        gpuSel.innerHTML = '';
        const gpuGroups = {};
        GPUS.filter(g => !g.machine).forEach((g) => {
            if (!gpuGroups[g.group]) gpuGroups[g.group] = [];
            gpuGroups[g.group].push(g);
        });
        Object.keys(gpuGroups).forEach((grp) => {
            const og = document.createElement('optgroup');
            og.label = grp;
            gpuGroups[grp].forEach((g) => {
                const opt = document.createElement('option');
                opt.value = g.id;
                opt.textContent = g.id === 'custom-gpu' ? g.name : (g.name + ' (' + g.vram + ' GB)');
                og.appendChild(opt);
            });
            gpuSel.appendChild(og);
        });
    }

    function syncControlsFromState() {
        $('vc-model').value = state.modelId;
        $('vc-gpu').value = state.gpuId;
        const g = getGpu();
        $('vc-manual-vram').value = String(g.vram);
        $('vc-manual-bw').value = String(g.bw);

        $('vc-ctx').value = String(state.ctx);
        $('vc-users').value = String(state.users);
        $('vc-prefix').value = String(state.prefixShare);
        $('vc-util').value = String(Math.round(state.util * 100));
        $('vc-overhead').value = String(state.overhead);

        $('vc-custom-params').value = String(state.custom.paramsB);
        $('vc-custom-active').value = String(state.custom.activeParamsB);
        $('vc-custom-layers').value = String(state.custom.layers);
        $('vc-custom-kvheads').value = String(state.custom.kvHeads);
        $('vc-custom-headdim').value = String(state.custom.headDim);

        document.querySelectorAll('[data-quant]').forEach((el) => {
            el.classList.toggle('is-active', el.dataset.quant === state.quantId);
        });
        document.querySelectorAll('[data-kv]').forEach((el) => {
            el.classList.toggle('is-active', el.dataset.kv === state.kvId);
        });
        document.querySelectorAll('[data-tp]').forEach((el) => {
            el.classList.toggle('is-active', Number(el.dataset.tp) === state.tp);
        });
        document.querySelectorAll('[data-cmd-tab]').forEach((el) => {
            el.classList.toggle('is-active', el.dataset.cmdTab === state.cmdTab);
        });
    }

    const profiles = {
        win: { gpuId: 'win-8', tp: 1, util: .9, overhead: 1 },
        mac: { gpuId: 'm6-pro-32', tp: 1, util: .75, overhead: 1.5 },
        server: { gpuId: 'h100-80', tp: 1, util: .9, overhead: 2 }
    };
    const machine = () => getGpu().machine || 'server';
    function remember() {
        const {gpuId, tp, util, overhead} = state;
        profiles[machine()] = {gpuId, tp, util, overhead};
    }

    function estimate(model, profile, ctx = state.ctx, quant = getQuant()) {
        return evaluateTarget(model, quant, getKvType(), getGpu(profile.gpuId), profile.tp,
            ctx, state.users, state.prefixShare, profile.util, profile.overhead);
    }

    // A sliding window can saturate before global attention does. Test the actual
    // cache function at each slider step instead of extrapolating bytes/token.
    function contextLimit(model) {
        for (let n = Math.floor(Math.min(131072, model.maxCtx) / 512); n > 0; n--) {
            if (estimate(model, state, n * 512).headroomGb >= 0) return n * 512;
        }
        return 0;
    }

    function change(values) {
        Object.assign(state, values);
        syncControlsFromState();
        render();
    }

    function statusFor(m, r) {
        if (state.ctx > m.maxCtx) return 'Over context';
        if (r.headroomGb < 0) return fmtGb(-r.headroomGb) + ' over';
        return (r.status === 'tight' ? 'Tight' : 'Fits') + ' · ' + fmtGb(r.headroomGb) + ' left';
    }

    function renderSplit(r) {
        const slider = $('vc-split');
        const available = 32 - state.hostReserve;
        const minimum = Math.max(0, Math.ceil(-r.headroomGb / r.weightsGb * 100));
        const moved = r.weightsGb * Number(slider.value) / 100;
        const gpuLeft = r.headroomGb + moved;
        const hostLeft = available - moved;
        const button = $('split-min');
        button.disabled = minimum > 100 || r.weightsGb * minimum / 100 > available;
        button.textContent = button.disabled ? 'No feasible split' : 'Use minimum split · ' + minimum + '%';
        button.onclick = () => { slider.value = minimum; renderSplit(r); };
        $('split-value').textContent = slider.value + '% · ' + fmtGb(moved);
        const describe = n => fmtGb(Math.abs(n)) + (n < 0 ? ' short' : ' left');
        $('split-result').textContent = 'VRAM · ' + describe(gpuLeft) + ' / RAM · ' + describe(hostLeft);
        $('split-result').className = Math.min(hostLeft,gpuLeft) < 0 ? 'over' : 'fit';
        slider.oninput = () => renderSplit(r);
    }

    function renderMatrix(model) {
        const lengths = [2048,4096,8192,16384,32768,65536,131072];
        $('matrix-table').innerHTML = '<thead><tr><th>Weights</th>' +
            lengths.map(n => '<th>' + fmtCtx(n) + '</th>').join('') + '</tr></thead><tbody>' +
            QUANTS.map(q => '<tr><th>' + q.label + '</th>' + lengths.map(n => {
                if (n > model.maxCtx) return '<td>Beyond window</td>';
                const r = estimate(model,state,n,q);
                const active = n === state.ctx && q.id === state.quantId;
                return '<td><button data-format="' + q.id + '" data-length="' + n +
                    '" class="' + (r.headroomGb < 0 ? 'over' : r.status) + '" aria-pressed="' + active +
                    '">' + (r.headroomGb < 0 ? '' : '+') + fmtGb(r.headroomGb) + '</button></td>';
            }).join('') + '</tr>').join('') + '</tbody>';
    }

    function renderFinder() {
        $('server-name').textContent = profiles.server.tp + ' × ' + getGpu(profiles.server.gpuId).short;
        const rows = MODELS.filter(m => m.id !== 'custom').map(m => ({
            m, results: [profiles.win, profiles.mac, profiles.server].map(profile => estimate(m, profile))
        })).sort((a,b) => a.m.paramsB - b.m.paramsB);
        const count = rows.filter(({m, results}) => state.ctx <= m.maxCtx && results[['win','mac','server'].indexOf(machine())].headroomGb >= 0).length;
        $('finder-count').textContent = count + ' of ' + rows.length + ' fit on ' + getGpu().short;
        $('finder').innerHTML = rows.map(({m, results}) =>
            '<tr class="' + (m.id === state.modelId ? 'is-current' : '') + '"><td><button data-load="' + m.id + '">' + m.name + '</button></td>' +
            results.map(r => '<td class="' + (state.ctx > m.maxCtx || r.headroomGb < 0 ? 'over' : r.status) + '">' + statusFor(m,r) + '</td>').join('') + '</tr>'
        ).join('');
    }

    function renderMemory(model, gpu, res) {
        remember();
        const active = machine();
        $('gpu-picker').hidden = active !== 'server';
        $('manual-gpu').hidden = active !== 'server';
        $('host-reserve').hidden = active !== 'win';
        $('vc-host-val').textContent = state.hostReserve + ' GB';
        $('vc-host').value = state.hostReserve;
        $('vc-util-val').textContent = Math.round(state.util*100) + '% · ' + fmtGb(res.usableBudgetGb);
        $('vc-overhead-val').textContent = fmtGb(state.overhead);
        $('model-source').hidden = model.id === 'custom';
        $('model-source').href = 'https://huggingface.co/' + model.hf;
        document.querySelectorAll('[data-machine]').forEach(button => {
            const name = button.dataset.machine;
            const profile = profiles[name];
            const other = estimate(model, profile);
            button.setAttribute('aria-pressed', String(name === active));
            button.querySelector('b').textContent = statusFor(model, other);
            button.querySelector('b').className = state.ctx > model.maxCtx || other.headroomGb < 0 ? 'over' : other.status;
            if (name === 'server') button.querySelector('small').textContent = other.effTp + ' × ' + getGpu(profile.gpuId).short;
        });
        document.querySelectorAll('[data-ctx-preset],[data-users-preset]').forEach(button => {
            const on = button.dataset.ctxPreset ? Number(button.dataset.ctxPreset) === state.ctx : Number(button.dataset.usersPreset) === state.users;
            button.classList.toggle('is-active', on);
        });
        document.querySelectorAll('.vc-pill,.vc-chip').forEach(button => button.setAttribute('aria-pressed',String(button.classList.contains('is-active'))));

        const extra = Math.max(0,-res.headroomGb);
        const overContext = state.ctx > model.maxCtx;
        const verdict = overContext ? 'Over context limit' : extra ? 'Over budget' : res.status === 'tight' ? 'Tight fit' : 'Fits';
        $('memory-title').textContent = (res.effTp > 1 ? res.effTp + ' × ' : '') + gpu.short + (gpu.apple ? ' · unified' : ' · VRAM');
        $('vc-verdict-tag').className = extra || overContext ? 'over' : res.status;
        $('vc-verdict-tag').textContent = verdict;
        $('vc-verdict-big').textContent = fmtGb(res.requiredGb);
        $('vc-verdict-sub').textContent = ' / ' + fmtGb(res.usableBudgetGb) + ' usable';
        $('compact-fit').textContent = verdict + ' · ' + fmtGb(res.requiredGb) + ' / ' + fmtGb(res.usableBudgetGb) + ' ↓';
        const limit = contextLimit(model);
        $('vc-verdict-text').textContent = overContext ? 'The configured model window is ' + fmtInt(model.maxCtx) + ' tokens.' :
            extra ? fmtGb(extra) + ' above the budget. ' + (res.kvPoolGb <= 0 ? 'Weights and runtime alone use ' + fmtGb(res.weightsGb + res.overheadGb) + '.' : 'The KV cache needs ' + fmtGb(res.kvNeededGb) + '.') :
            fmtGb(res.headroomGb) + ' left at ' + fmtInt(state.ctx) + ' tokens. ' + (limit === 131072 ? 'Fits through the 128K slider limit.' : 'Estimated context ceiling at this load is ' + fmtInt(limit) + ' tokens in 512-token steps.');
        const plan = $('host-plan');
        plan.textContent = '';
        if (active === 'win') {
            const host = 32 - state.hostReserve;
            const possible = extra <= Math.min(res.weightsGb, host);
            plan.textContent = 'System RAM · ' + host + ' GB available after reserving ' + state.hostReserve + ' GB. ' +
                (!extra ? 'No CPU offload needed.' : possible && state.quantId === 'q4km' ?
                    'Hybrid candidate. Place at least ' + (Math.ceil(extra*100)/100).toFixed(2) + ' GB of weights in RAM. Whole layers, CPU buffers and runtime support may require more.' :
                    possible ? 'A hybrid runtime may help. Check a GGUF model with Q4_K_M.' : 'Moving weights to RAM alone cannot close this gap with KV on the GPU.');
        } else if (gpu.apple) {
            plan.textContent = 'CPU and GPU share one pool. This estimate leaves ' + fmtGb(res.reservedGb) + ' for macOS and other apps.';
        }
        // Each cell represents 0.625% of physical capacity. Clamp the visual at
        // the budget boundary and report any excess separately, never twice.
        const segments = [
            ['Weights',res.weightsGb,'weights'], ['KV cache',res.kvNeededGb,'kv'],
            ['Runtime',res.overheadGb,'overhead'], ['Available',Math.max(0,res.headroomGb),'free'],
            ['Reserved',res.reservedGb,'reserved']
        ];
        let cell = 0;
        const grid = $('memory-grid');
        if (!grid.childElementCount) grid.innerHTML = '<i></i>'.repeat(160);
        let cumulative = 0;
        for (const [,amount,colour] of segments) {
            cumulative += amount;
            const end = colour === 'reserved' ? 160 : Math.round(160*Math.min(cumulative,res.usableBudgetGb)/res.totalVramGb);
            while (cell < end) grid.children[cell++].style.backgroundColor = 'var(--vc-' + colour + ')';
        }
        $('vc-legend').innerHTML = segments.map(([label,amount,colour]) =>
            '<div><i style="background:var(--vc-' + colour + ')"></i>' + label + '<b>' + fmtGb(amount) + '</b></div>').join('');
        const actions = $('vc-actions');
        actions.replaceChildren();
        function action(label, values) {
            const btn = document.createElement('button');
            btn.textContent = label;
            btn.className = 'vc-chip';
            btn.onclick = () => change(values);
            actions.append(btn);
        }
        if (limit && limit !== state.ctx) action((extra || overContext ? 'Reduce to ' : 'Try ') + fmtCtx(limit) + ' tokens', {ctx:limit});
        if (extra && res.maxUsers && !overContext) action('Use ' + fmtInt(res.maxUsers) + ' concurrent', {users:res.maxUsers});
        if (extra && !overContext) {
            const smaller = QUANTS.filter(q => q.bytes < getQuant().bytes && estimate(model,state,state.ctx,q).headroomGb >= 0)
                .sort((a,b) => b.bytes-a.bytes)[0];
            if (smaller) action('Try ' + smaller.label, {quantId:smaller.id});
            else if (!limit) {
                const alt = MODELS.filter(m => m.id !== 'custom' && m.maxCtx >= state.ctx && estimate(m,state).headroomGb >= 0)
                    .sort((a,b) => b.paramsB-a.paramsB)[0];
                if (alt) action('Try ' + alt.name, {modelId:alt.id});
            }
        }
        $('split-plan').hidden = active !== 'win' || state.quantId !== 'q4km' || overContext;
        if (!$('split-plan').hidden) renderSplit(res);
        renderFinder();
        renderMatrix(model);
    }

    function render() {
        const model = getModel();
        const quant = getQuant();
        const kvType = getKvType();
        const gpu = getGpu();

        $('vc-custom-box').classList.toggle('vc-hidden', state.modelId !== 'custom');

        const singleOnly = gpu.mig || gpu.apple || gpu.machine;
        document.querySelector('[data-tp]').closest('.vc-field').hidden = !!singleOnly;
        if (singleOnly) {
            state.tp = 1;
            document.querySelectorAll('[data-tp]').forEach(btn => btn.classList.toggle('is-active',btn.dataset.tp === '1'));
        }
        document.querySelectorAll('[data-tp]').forEach((btn) => {
            const v = Number(btn.dataset.tp);
            btn.disabled = singleOnly && v > 1;
            btn.style.opacity = btn.disabled ? '0.4' : '1';
        });

        const res = evaluateTarget(
            model, quant, kvType, gpu, state.tp,
            state.ctx, state.users, state.prefixShare, state.util, state.overhead
        );

        $('vc-ctx-val').textContent = fmtInt(state.ctx) + ' tokens';
        $('vc-users-val').textContent = fmtInt(state.users) + (state.users === 1 ? ' request' : ' requests');
        $('vc-prefix-val').textContent = state.prefixShare + '% shared';

        const meta = [];
        meta.push('<span class="vc-badge is-violet">' + model.paramsB + 'B total</span>');
        if (model.activeParamsB && model.activeParamsB < model.paramsB) {
            meta.push('<span class="vc-badge is-amber">' + model.activeParamsB + 'B active (MoE)</span>');
        }
        meta.push('<span class="vc-badge is-cyan">' + model.arch + '</span>');
        if (model.mlaDim) {
            meta.push('<span class="vc-badge">' + model.layers + 'L / MLA dim ' + model.mlaDim + '</span>');
        } else if (model.fullAttnLayers) {
            meta.push('<span class="vc-badge">' + model.fullAttnLayers + '/' + model.layers + ' full-attn L / ' + model.kvHeads + ' KV heads / d=' + model.headDim + '</span>');
        } else {
            meta.push('<span class="vc-badge">' + model.layers + 'L / ' + model.kvHeads + ' KV heads / d=' + model.headDim + '</span>');
        }
        if (model.slidingWindow) {
            meta.push('<span class="vc-badge">SWA ' + model.slidingWindow + ' (' + model.globalLayers + ' global L)</span>');
        }
        $('vc-model-meta').innerHTML = meta.join('');

        renderMemory(model,gpu,res);

        $('vc-kpi-weights').textContent = fmtGb(res.weightsGb);
        $('vc-kpi-weights-sub').textContent = quant.label + ' (' + quant.bytes + ' B/param)' + (res.effTp > 1 ? ' · ' + fmtGb(res.weightsGb / res.effTp) + '/GPU' : '');

        const kbPerTok = res.kvPerTokBytes / 1024;
        $('vc-kpi-kvtok').textContent = kbPerTok >= 1024 ? (res.kvPerTokBytes / 1e6).toFixed(2) + ' MB' : kbPerTok.toFixed(1) + ' KiB';
        $('vc-kpi-kvtok-sub').textContent = fmtGb(res.kvPerReqGb) + ' per ' + fmtCtx(state.ctx) + ' req (' + kvType.id.toUpperCase() + ')';

        $('vc-kpi-users').textContent = res.kvPoolGb > 0 ? fmtInt(res.maxUsers) : '0';
        $('vc-kpi-users-sub').textContent = res.kvPoolGb > 0
            ? fmtInt(res.maxTokensPool) + ' total KV tokens in pool'
            : 'No KV pool left';

        $('vc-kpi-speed').textContent = !gpu.bw || res.headroomGb < 0 || state.ctx > model.maxCtx ? 'N/A' : '~' + Math.round(res.decodeTokPerSec) + ' tok/s';
        $('vc-kpi-speed-sub').textContent = gpu.bw ? 'Single request · theoretical bandwidth limit' : 'Memory bandwidth unspecified';

        if (state.ctx > model.maxCtx) {
            $('vc-kpi-users').textContent = 'N/A';
            $('vc-kpi-users-sub').textContent = 'Outside configured window';
        }
        const ctxRows = [2048, 4096, 8192, 16384, 32768, 65536, 131072];
        if (!ctxRows.includes(state.ctx)) {
            ctxRows.push(state.ctx);
            ctxRows.sort((a, b) => a - b);
        }
        $('vc-ctx-tbody').innerHTML = ctxRows.map((c) => {
            const reqKv = kvBytesForRequest(model, kvType.bytes, c) / GB;
            const maxU = maxUsersForPool(model, kvType.bytes, res.kvPoolGb * GB, c, state.prefixShare);
            const isCur = c === state.ctx;
            const badge = maxU === 0
                ? '<span class="vc-badge is-red">0 (OOM)</span>'
                : (maxU < 4 ? '<span class="vc-badge is-amber">' + fmtInt(maxU) + ' req</span>' : '<span class="vc-badge is-green">' + fmtInt(maxU) + ' req</span>');
            return '<tr class="' + (isCur ? 'is-current' : '') + '">' +
                '<td>' + fmtInt(c) + (isCur ? ' *' : '') + '</td>' +
                '<td>' + fmtGb(reqKv) + '</td>' +
                '<td>' + (c > model.maxCtx ? 'N/A' : badge) + '</td>' +
                '<td>' + (c > model.maxCtx ? 'Over ' + fmtCtx(model.maxCtx) : 'Native OK') + '</td>' +
            '</tr>';
        }).join('');

        $('vc-fleet-grid').innerHTML = FLEET_TARGETS.map((item) => {
            const g = getGpu(item.gpuId);
            const r = evaluateTarget(
                model, quant, kvType, g, item.tp,
                state.ctx, state.users, state.prefixShare, g.apple ? Math.min(profiles.server.util, 0.75) : profiles.server.util, profiles.server.overhead
            );
            const isSel = item.gpuId === state.gpuId && r.effTp === res.effTp;
            const label = (r.effTp > 1 ? r.effTp + 'x ' : '') + g.short;
            const fillPct = Math.min(100, (r.requiredGb / Math.max(0.1, r.usableBudgetGb)) * 100);
            const barColor = r.status === 'fit' ? 'var(--vc-free)' : (r.status === 'tight' ? 'var(--vc-warn)' : 'var(--vc-danger)');
            const tag = r.status === 'fit'
                ? '<span class="vc-badge is-green">Fits</span>'
                : (r.status === 'tight' ? '<span class="vc-badge is-amber">Tight</span>'
                : (r.status === 'oom-kv' ? '<span class="vc-badge is-red">Max ' + fmtInt(r.maxUsers) + '</span>'
                : '<span class="vc-badge is-red">OOM</span>'));
            return '<button type="button" class="vc-fleet-card ' + (isSel ? 'is-selected' : '') + '" data-fleet-gpu="' + item.gpuId + '" data-fleet-tp="' + item.tp + '">' +
                '<div class="vc-fleet-top"><span class="vc-fleet-name">' + label + '</span>' + (state.ctx > model.maxCtx ? 'Over context' : tag) + '</div>' +
                '<div class="vc-fleet-meta">' + fmtGb(r.totalVramGb) + ' · max ' + fmtInt(r.maxUsers) + ' req' + (r.headroomGb >= 0 && state.ctx <= model.maxCtx ? ' · ceiling ' + Math.round(r.decodeTokPerSec) + ' tok/s' : '') + '</div>' +
                '<div class="vc-mini-bar"><span style="width:' + fillPct.toFixed(0) + '%;background:' + barColor + '"></span></div>' +
            '</button>';
        }).join('');

        $('vc-fleet-grid').querySelectorAll('[data-fleet-gpu]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (machine() !== 'server') Object.assign(state,profiles.server);
                state.gpuId = btn.dataset.fleetGpu;
                state.tp = Number(btn.dataset.fleetTp);
                const g = getGpu();
                state.manualVram = g.vram;
                state.manualBw = g.bw;
                if (g.apple && state.util > 0.75) state.util = 0.75;
                syncControlsFromState();
                render();
                document.querySelector('.machines').scrollIntoView({block:'start'});
            });
        });

        const localOnly = gpu.apple || gpu.machine || quant.id === 'q4km';
        $('runtime-note').textContent = localOnly ?
            'Local memory planning only. Use a compatible runtime and model file. For vLLM templates, select GPU lab and a supported non-GGUF format.' :
            'Template only. Match the quantized checkpoint, dtype and GPU capabilities before deploying.';
        $('vc-cmd-output').closest('.vc-code-box').hidden = localOnly;
        document.querySelector('.vc-tabs').hidden = localOnly;
        if (localOnly) {
            $('vc-cmd-output').textContent = '# Local memory estimate only. Choose a runtime and a compatible model file.\n# This profile does not generate a vLLM or Kubernetes command.';
        } else if (res.headroomGb < 0 || state.ctx > model.maxCtx) {
            $('vc-cmd-output').textContent = '# Adjust the workload to fit the memory budget and context window first.';
        } else {
            $('vc-cmd-output').textContent = state.cmdTab === 'vllm'
                ? buildVllmCommand(model, quant, kvType, gpu, res)
                : buildK8sYaml(model, gpu, res);
        }
        const mathLines = [
            '<li><strong>Weights:</strong> ' + model.paramsB + 'B params x ' + quant.bytes + ' B/param = <strong>' + fmtGb(res.weightsGb) + '</strong></li>',
            model.mlaDim
                ? '<li><strong>KV per token (MLA compressed):</strong> ' + model.layers + ' layers x ' + model.mlaDim + ' latent dim x ' + kvType.bytes + ' B = <strong>' + Math.round(res.kvPerTokBytes).toLocaleString('en-US') + ' B/tok</strong></li>'
                : (model.fullAttnLayers
                    ? '<li><strong>KV per token (Hybrid 3:1 DeltaNet):</strong> 2 x ' + model.fullAttnLayers + ' full-attn layers (of ' + model.layers + ') x ' + model.kvHeads + ' KV heads x ' + model.headDim + ' head_dim x ' + kvType.bytes + ' B = <strong>' + Math.round(res.kvPerTokBytes).toLocaleString('en-US') + ' B/tok</strong></li>'
                    : (model.slidingWindow
                        ? '<li><strong>KV per request (Sliding Window ' + model.slidingWindow + '):</strong> ' + model.globalLayers + ' global layers at ' + fmtInt(state.ctx) + ' tok + ' + (model.layers - model.globalLayers) + ' local layers capped at ' + Math.min(state.ctx, model.slidingWindow) + ' tok = <strong>' + fmtGb(res.kvPerReqGb) + '/req</strong></li>'
                        : '<li><strong>KV per token (GQA/MHA):</strong> 2 x ' + model.layers + ' layers x ' + model.kvHeads + ' KV heads x ' + model.headDim + ' head_dim x ' + kvType.bytes + ' B = <strong>' + Math.round(res.kvPerTokBytes).toLocaleString('en-US') + ' B/tok</strong></li>')),
            '<li><strong>Workload KV (' + state.users + ' req x ' + fmtInt(state.ctx) + ' tok' + (state.prefixShare > 0 ? ', ' + state.prefixShare + '% shared prefix' : '') + '):</strong> <strong>' + fmtGb(res.kvNeededGb) + '</strong></li>',
            '<li><strong>Usable GPU budget:</strong> ' + res.effTp + ' x ' + gpu.vram + ' GB x ' + state.util.toFixed(2) + ' = <strong>' + fmtGb(res.usableBudgetGb) + '</strong></li>',
            '<li><strong>Available KV pool:</strong> ' + fmtGb(res.usableBudgetGb) + ' - ' + fmtGb(res.weightsGb) + ' weights - ' + fmtGb(res.overheadGb) + ' overhead = <strong>' + fmtGb(Math.max(0, res.kvPoolGb)) + '</strong></li>'
        ];
        $('vc-math-list').innerHTML = mathLines.join('');
    }

    function parseConfigJson(raw) {
        const statusEl = $('vc-parse-status');
        if (!raw.trim()) {
            statusEl.textContent = '';
            return;
        }
        try {
            const parsed = JSON.parse(raw);
            const cfg = parsed.text_config || parsed;
            const layers = cfg.num_hidden_layers || cfg.n_layer;
            const attnHeads = cfg.num_attention_heads || cfg.n_head;
            const kvHeads = cfg.num_key_value_heads || attnHeads;
            const hidden = cfg.hidden_size || cfg.n_embd;
            const headDim = cfg.head_dim || (hidden && attnHeads ? Math.round(hidden / attnHeads) : 128);
            const maxCtx = cfg.max_position_embeddings || 131072;
            if (!layers || !kvHeads) {
                statusEl.textContent = 'Could not find num_hidden_layers or num_key_value_heads in JSON.';
                return;
            }
            if (![layers,kvHeads,headDim,maxCtx].every(value => Number.isSafeInteger(value) && value > 0)) {
                statusEl.textContent = 'Use positive integers for layers, heads, head dimension and context.';
                return;
            }
            state.modelId = 'custom';
            state.custom.layers = layers;
            state.custom.kvHeads = kvHeads;
            state.custom.headDim = headDim;
            state.custom.maxCtx = maxCtx;
            syncControlsFromState();
            render();
            statusEl.textContent = 'Loaded ' + layers + ' layers, ' + kvHeads + ' KV heads, head_dim ' + headDim + '. Set total parameters (B) above.';
        } catch (err) {
            statusEl.textContent = 'Invalid JSON: ' + err.message;
        }
    }

    function loadFromQuery() {
        const q = new URLSearchParams(window.location.search);
        if (q.has('split')) {
            $('vc-split').value = q.get('split');
            $('split-plan').open = true;
        }
        if (q.has('m') && MODELS.some((m) => m.id === q.get('m'))) state.modelId = q.get('m');
        if (q.has('q') && QUANTS.some((x) => x.id === q.get('q'))) state.quantId = q.get('q');
        if (q.has('kv') && KV_TYPES.some((x) => x.id === q.get('kv'))) state.kvId = q.get('kv');
        if (q.has('gpu') && GPUS.some((g) => g.id === q.get('gpu'))) state.gpuId = q.get('gpu');
        // Restore comparison targets as well as the active machine.
        for (const [name, profile] of Object.entries(profiles)) {
            if (!q.has(name)) continue;
            const [id, tp, util, overhead] = q.get(name).split(',');
            if (!GPUS.some(g => g.id === id && (g.machine || 'server') === name)) continue;
            if (![1,2,4,8].includes(+tp) || !(+util >= .5 && +util <= .98) || !(+overhead >= .5 && +overhead <= 8)) continue;
            Object.assign(profile, {gpuId:id, tp:+tp, util:+util, overhead:+overhead});
        }
        const preset = profiles[machine()];
        state.util = preset.util;
        state.overhead = preset.overhead;
        if (q.has('oh')) state.overhead = Math.min(8,Math.max(.5,Number(q.get('oh')) || 1));
        if (q.has('host')) state.hostReserve = Math.min(30,Math.max(2,Number(q.get('host')) || 8));
        for (const key of Object.keys(state.custom)) {
            const value = Number(q.get(key));
            if (Number.isFinite(value) && value > 0) state.custom[key] = value;
        }
        if (q.has('labVram')) state.manualVram = Math.max(1, Number(q.get('labVram')) || 48);
        if (q.has('labBw')) state.manualBw = Math.max(50, Number(q.get('labBw')) || 1000);
        if (q.has('vram')) {
            state.gpuId = 'custom-gpu';
            state.manualVram = Math.max(1, Number(q.get('vram')) || 48);
        }
        if (q.has('bw')) {
            state.manualBw = Math.max(50, Number(q.get('bw')) || 1000);
        }
        if (q.has('ctx')) state.ctx = Math.max(512, Math.min(131072, Number(q.get('ctx')) || state.ctx));
        if (q.has('u')) state.users = Math.max(1, Math.min(256, Number(q.get('u')) || state.users));
        if (q.has('p')) state.prefixShare = Math.max(0, Math.min(90, Number(q.get('p')) || 0));
        if (q.has('tp')) {
            const tp = Number(q.get('tp'));
            if ([1, 2, 4, 8].includes(tp)) state.tp = tp;
        }
        if (q.has('util')) state.util = Math.max(0.5, Math.min(0.98, Number(q.get('util')) || 0.9));
    }

    function buildShareUrl() {
        const u = new URL(window.location.href);
        u.search = '';
        u.hash = '';
        for (const [name, profile] of Object.entries(profiles)) {
            if (machine() !== name) u.searchParams.set(name,[profile.gpuId,profile.tp,profile.util,profile.overhead].join(','));
        }
        if (profiles.server.gpuId === 'custom-gpu' && machine() !== 'server') {
            u.searchParams.set('labVram',state.manualVram);
            u.searchParams.set('labBw',state.manualBw);
        }
        u.searchParams.set('oh',state.overhead);
        u.searchParams.set('host',state.hostReserve);
        if ($('split-plan').open && !$('split-plan').hidden) u.searchParams.set('split',$('vc-split').value);
        if (state.modelId === 'custom') Object.entries(state.custom).forEach(([key,value]) => u.searchParams.set(key,value));
        u.searchParams.set('m', state.modelId);
        u.searchParams.set('q', state.quantId);
        u.searchParams.set('kv', state.kvId);
        u.searchParams.set('ctx', String(state.ctx));
        u.searchParams.set('u', String(state.users));
        if (state.prefixShare > 0) u.searchParams.set('p', String(state.prefixShare));
        u.searchParams.set('gpu', state.gpuId);
        if (state.gpuId === 'custom-gpu') {
            u.searchParams.set('vram', String(state.manualVram));
            u.searchParams.set('bw', String(state.manualBw));
        }
        if (state.tp > 1) u.searchParams.set('tp', String(state.tp));
        u.searchParams.set('util', state.util.toFixed(2));
        return u.toString();
    }

    function copyText(text, btn, doneLabel) {
        const orig = btn.textContent;
        const finish = () => {
            btn.textContent = doneLabel;
            window.setTimeout(() => { btn.textContent = orig; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(finish).catch(() => prompt('Copy manually',text));
        } else {
            prompt('Copy manually',text);
        }
    }

    function bindEvents() {
        $('vc-reset').onclick = () => location.assign(location.pathname);
        $('vc-host').oninput = e => { state.hostReserve = Number(e.target.value); render(); };
        document.querySelectorAll('[data-machine]').forEach(button => {
            button.onclick = () => change(profiles[button.dataset.machine]);
        });
        $('matrix-table').onclick = e => {
            const cell = e.target.closest('[data-format]');
            if (!cell) return;
            change({quantId:cell.dataset.format,ctx:Number(cell.dataset.length)});
            document.querySelector('.machines').scrollIntoView({block:'start'});
        };
        $('finder').onclick = e => {
            const button = e.target.closest('[data-load]');
            if (!button) return;
            change({modelId:button.dataset.load});
            document.querySelector('.machines').scrollIntoView({block:'start'});
            $('vc-model').focus({preventScroll:true});
        };
        const tabs = document.querySelectorAll('[data-panel]');
        tabs.forEach(tab => {
            tab.onclick = () => tabs.forEach(item => {
                $(item.dataset.panel).hidden = item !== tab;
                item.setAttribute('aria-pressed',String(item === tab));
            });
        });
        tabs[0].click();
        $('vc-model').addEventListener('change', (e) => {
            state.modelId = e.target.value;
            render();
        });

        $('vc-gpu').addEventListener('change', (e) => {
            state.gpuId = e.target.value;
            const g = getGpu();
            if (state.gpuId !== 'custom-gpu') {
                state.manualVram = g.vram;
                state.manualBw = g.bw;
                $('vc-manual-vram').value = String(g.vram);
                $('vc-manual-bw').value = String(g.bw);
            }
            if (g.apple && state.util > 0.75) {
                state.util = 0.75;
                $('vc-util').value = '75';
            }
            render();
        });

        $('vc-manual-vram').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            if (!Number.isFinite(val) || val <= 0) return;
            state.manualVram = val;
            state.gpuId = 'custom-gpu';
            $('vc-gpu').value = 'custom-gpu';
            render();
        });

        $('vc-manual-bw').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            if (!Number.isFinite(val) || val <= 0) return;
            state.manualBw = val;
            state.gpuId = 'custom-gpu';
            $('vc-gpu').value = 'custom-gpu';
            render();
        });

        document.querySelectorAll('[data-quant]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.quantId = btn.dataset.quant;
                syncControlsFromState();
                render();
            });
        });

        document.querySelectorAll('[data-kv]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.kvId = btn.dataset.kv;
                syncControlsFromState();
                render();
            });
        });

        document.querySelectorAll('[data-tp]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (btn.disabled) return;
                state.tp = Number(btn.dataset.tp);
                syncControlsFromState();
                render();
            });
        });

        $('vc-ctx').addEventListener('input', (e) => {
            state.ctx = Number(e.target.value);
            render();
        });
        document.querySelectorAll('[data-ctx-preset]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.ctx = Number(btn.dataset.ctxPreset);
                $('vc-ctx').value = String(state.ctx);
                render();
            });
        });

        $('vc-users').addEventListener('input', (e) => {
            state.users = Number(e.target.value);
            render();
        });
        document.querySelectorAll('[data-users-preset]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.users = Number(btn.dataset.usersPreset);
                $('vc-users').value = String(state.users);
                render();
            });
        });

        $('vc-prefix').addEventListener('input', (e) => {
            state.prefixShare = Number(e.target.value);
            render();
        });

        $('vc-util').addEventListener('input', (e) => {
            state.util = Number(e.target.value) / 100;
            render();
        });

        $('vc-overhead').addEventListener('input', (e) => {
            state.overhead = Number(e.target.value);
            render();
        });

        ['params', 'active', 'layers', 'kvheads', 'headdim'].forEach((key) => {
            $('vc-custom-' + key).addEventListener('input', () => {
                state.custom.paramsB = Number($('vc-custom-params').value);
                state.custom.activeParamsB = Number($('vc-custom-active').value);
                state.custom.layers = Number($('vc-custom-layers').value);
                state.custom.kvHeads = Number($('vc-custom-kvheads').value);
                state.custom.headDim = Number($('vc-custom-headdim').value);
                render();
            });
        });

        $('vc-config-json').addEventListener('input', (e) => {
            parseConfigJson(e.target.value);
        });

        document.querySelectorAll('[data-scenario]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const sc = SCENARIOS[btn.dataset.scenario];
                if (!sc) return;
                change(sc);
                document.querySelector('.machines').scrollIntoView({block:'start'});
            });
        });

        document.querySelectorAll('[data-cmd-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.cmdTab = btn.dataset.cmdTab;
                syncControlsFromState();
                render();
            });
        });

        $('vc-copy-cmd').addEventListener('click', (e) => {
            copyText($('vc-cmd-output').textContent, e.currentTarget, 'Copied');
        });

        $('vc-share-btn').addEventListener('click', (e) => {
            const url = buildShareUrl();
            window.history.replaceState(null, '', url);
            copyText(url, e.currentTarget, 'Link copied');
        });
    }

    function init() {
        if (!$('vc-model')) return;
        populateSelects();
        loadFromQuery();
        syncControlsFromState();
        bindEvents();
        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
