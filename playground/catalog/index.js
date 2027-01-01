// src/data.js
var models = {
  "0gm-2.0": {
    "id": "0gm-2.0",
    "name": "0GM-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 65535
    },
    "releasedAt": "2026-12-04",
    "creatorId": "0g"
  },
  "Agnes-AI/Agnes-3.1-Flash": {
    "id": "Agnes-AI/Agnes-3.1-Flash",
    "name": "Agnes 3.1 Flash",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "languages": [
      "en",
      "zh"
    ],
    "creatorId": "agnes-ai"
  },
  "Agnes-AI/Agnes-3.1-Pro": {
    "id": "Agnes-AI/Agnes-3.1-Pro",
    "name": "Agnes 3.1 Pro",
    "license": "qwen-community-1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "languages": [
      "en",
      "zh"
    ],
    "creatorId": "agnes-ai"
  },
  "pewdsiepie/Ajax-9B": {
    "id": "pewdsiepie/Ajax-9B",
    "name": "Ajax 9B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "aliases": [
      "pewdsiepie/Ajax-9B-GPTQ-Int4",
      "pewdsiepie/Ajax-9B-GGUF",
      "pewdsiepie/Ajax-9B-MLX-4bit",
      "pewdsiepie/Ajax-9B-MLX-8bit"
    ],
    "creatorId": "ajax"
  },
  "Aleph-Alpha/Bienenelfe-Mini-Base": {
    "id": "Aleph-Alpha/Bienenelfe-Mini-Base",
    "name": "Bienenelfe Mini Base",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "languages": [
      "de",
      "en"
    ],
    "creatorId": "aleph-alpha"
  },
  "Aleph-Alpha/Bienenelfe-Mini": {
    "id": "Aleph-Alpha/Bienenelfe-Mini",
    "name": "Bienenelfe Mini",
    "extends": "Aleph-Alpha/Bienenelfe-Mini-Base",
    "overrides": {
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "reason",
        "fn-out"
      ]
    },
    "creatorId": "aleph-alpha"
  },
  "Aleph-Alpha/Bienenelfe-Mini-SFT": {
    "id": "Aleph-Alpha/Bienenelfe-Mini-SFT",
    "name": "Bienenelfe Mini SFT",
    "extends": "Aleph-Alpha/Bienenelfe-Mini",
    "creatorId": "aleph-alpha"
  },
  "Aleph-Alpha/Kolibri-1.1": {
    "id": "Aleph-Alpha/Kolibri-1.1",
    "name": "Kolibri 1.1",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "aleph-alpha"
  },
  "happyoyster-1.5-adventure": {
    "id": "happyoyster-1.5-adventure",
    "name": "HappyOyster 1.5 Adventure",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "480p",
        "720p"
      ]
    },
    "releasedAt": "2026-12-22",
    "creatorId": "alibaba-cloud"
  },
  "happyshrimp-2.0": {
    "id": "happyshrimp-2.0",
    "name": "HappyShrimp 2.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": 600
    },
    "releasedAt": "2026-12-25",
    "creatorId": "alibaba-cloud"
  },
  "happywan": {
    "id": "happywan",
    "name": "HappyWan",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "audio-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "480p",
        "720p",
        "1080p"
      ]
    },
    "releasedAt": "2026-12-07",
    "creatorId": "alibaba-cloud"
  },
  "happywan-prime": {
    "id": "happywan-prime",
    "name": "HappyWan Prime",
    "extends": "happywan",
    "aliases": [
      "happywan-prime-us"
    ],
    "releasedAt": "2026-12-07",
    "creatorId": "alibaba-cloud"
  },
  "wan3.0-video": {
    "id": "wan3.0-video",
    "name": "Wan 3.0 Video",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "audio-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "480p",
        "720p",
        "1080p"
      ]
    },
    "releasedAt": "2026-08-06",
    "creatorId": "alibaba-cloud"
  },
  "wan3.0-video-prime": {
    "id": "wan3.0-video-prime",
    "name": "Wan 3.0 Video Prime",
    "extends": "wan3.0-video",
    "releasedAt": "2026-08-20",
    "creatorId": "alibaba-cloud"
  },
  "decision-model": {
    "id": "decision-model",
    "name": "Alibaba Cloud Decision Model",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 268288,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-25",
    "creatorId": "alibaba-cloud"
  },
  "allenai/specter3-small": {
    "id": "allenai/specter3-small",
    "name": "SPECTER3 Small",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 32768,
      "unit": "token",
      "dimensions": 640,
      "normalized": true
    },
    "creatorId": "allenai"
  },
  "allenai/specter3-base": {
    "id": "allenai/specter3-base",
    "name": "SPECTER3 Base",
    "extends": "allenai/specter3-small",
    "overrides": {
      "context": {
        "type": "embedding",
        "total": 32768,
        "unit": "token",
        "dimensions": 1024,
        "normalized": true
      }
    },
    "creatorId": "allenai"
  },
  "allenai/specter3-large": {
    "id": "allenai/specter3-large",
    "name": "SPECTER3 Large",
    "extends": "allenai/specter3-small",
    "overrides": {
      "context": {
        "type": "embedding",
        "total": 32768,
        "unit": "token",
        "dimensions": 2560,
        "normalized": true
      }
    },
    "creatorId": "allenai"
  },
  "allenai/specter3-late": {
    "id": "allenai/specter3-late",
    "name": "SPECTER3 Late",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8192,
      "unit": "token",
      "dimensions": 128,
      "embeddingType": "late-interaction",
      "normalized": true
    },
    "creatorId": "allenai"
  },
  "allenai/DR-Tulu2-4B": {
    "id": "allenai/DR-Tulu2-4B",
    "name": "DR Tulu 2 4B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "allenai"
  },
  "allenai/Molmo3-4B": {
    "id": "allenai/Molmo3-4B",
    "name": "Molmo 3 4B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": null
    },
    "creatorId": "allenai"
  },
  "allenai/Molmo3-8B": {
    "id": "allenai/Molmo3-8B",
    "name": "Molmo 3 8B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": null
    },
    "creatorId": "allenai"
  },
  "allenai/molmoweb2_2B": {
    "id": "allenai/molmoweb2_2B",
    "extends": "allenai/molmoweb2_4B",
    "overrides": {
      "name": "MolmoWeb 2 2B"
    },
    "releasedAt": "2026-12-16",
    "creatorId": "allenai"
  },
  "allenai/molmoweb2_4B": {
    "id": "allenai/molmoweb2_4B",
    "name": "MolmoWeb 2 4B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "allenai"
  },
  "allenai/molmoweb2_9B": {
    "id": "allenai/molmoweb2_9B",
    "name": "MolmoWeb 2 9B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "allenai"
  },
  "allenai/molmoweb2_27B": {
    "id": "allenai/molmoweb2_27B",
    "name": "MolmoWeb 2 27B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "allenai"
  },
  "AminiTech/Soma-1X-lite": {
    "id": "AminiTech/Soma-1X-lite",
    "name": "Soma-1X Lite",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "amini"
  },
  "inclusionAI/LLaDA3.0-Air-Preview": {
    "id": "inclusionAI/LLaDA3.0-Air-Preview",
    "name": "LLaDA 3.0 Air Preview",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "languages": [
      "zh",
      "en"
    ],
    "creatorId": "antgroup"
  },
  "inclusionAI/GroovaMusic": {
    "id": "inclusionAI/GroovaMusic",
    "name": "GroovaMusic Producer",
    "license": "groovamusic-academic-research",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/LLaDA3.0-Live": {
    "id": "inclusionAI/LLaDA3.0-Live",
    "name": "LLaDA 3.0 Live",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "audio-out",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "languages": [
      "zh",
      "en"
    ],
    "creatorId": "antgroup"
  },
  "inclusionAI/Duo-1.2-causal-base": {
    "id": "inclusionAI/Duo-1.2-causal-base",
    "name": "Duo 1.2 Causal Base",
    "license": "minimax-h3-community-license-agreement",
    "capabilities": [
      "audio-in",
      "video-in",
      "audio-out",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Duo-1.2-distill": {
    "id": "inclusionAI/Duo-1.2-distill",
    "extends": "inclusionAI/Duo-1.2-causal-base",
    "overrides": {
      "name": "Duo 1.2 Distill"
    },
    "aliases": [
      "inclusionAI/Duo-1.2-distill-quant"
    ],
    "creatorId": "antgroup"
  },
  "inclusionAI/DT-OCR-1.0": {
    "id": "inclusionAI/DT-OCR-1.0",
    "name": "DT-OCR 1.0",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1": {
    "id": "inclusionAI/Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1",
    "name": "Uni-Merge Qwen3.5 0.8B DomainMix 16-in-1",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Uni-Merge-Qwen3.5-0.8B-General-10in1": {
    "id": "inclusionAI/Uni-Merge-Qwen3.5-0.8B-General-10in1",
    "name": "Uni-Merge Qwen3.5 0.8B General 10-in-1",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1": {
    "id": "inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1",
    "name": "Uni-Merge Qwen3.5 4B DomainMix 16-in-1",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Agent-Venus-35BA3B": {
    "id": "inclusionAI/Agent-Venus-35BA3B",
    "name": "Agent-Venus 35B A3B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "img-in",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Agent-Venus-125BA6B": {
    "id": "inclusionAI/Agent-Venus-125BA6B",
    "name": "Agent-Venus 125B A6B",
    "license": "qwen-community-1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "img-in",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Ling-3.3-flash": {
    "id": "inclusionAI/Ling-3.3-flash",
    "name": "Ling 3.3 Flash",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/LemonDecider-4B-preview": {
    "id": "inclusionAI/LemonDecider-4B-preview",
    "name": "LemonDecider 4B Preview",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Skill-Venus-Embedding-0.6B": {
    "id": "inclusionAI/Skill-Venus-Embedding-0.6B",
    "name": "Skill-Venus Embedding 0.6B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8192,
      "unit": "token",
      "dimensions": 1024,
      "normalized": true
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/SingVL_S1_27B": {
    "id": "inclusionAI/SingVL_S1_27B",
    "name": "Sing VL S1 27B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/ZwZ2-27B-Qwen3.8": {
    "id": "inclusionAI/ZwZ2-27B-Qwen3.8",
    "name": "ZwZ2 27B Qwen3.8",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "lingdt-decision-fast-1.0": {
    "id": "lingdt-decision-fast-1.0",
    "name": "LingDT Decision Fast 1.0",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "antgroup"
  },
  "lingsante-medguard-4b": {
    "id": "lingsante-medguard-4b",
    "name": "LingSante MedGuard 4B",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 64e3,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Ming-Image-0.2-Design": {
    "id": "inclusionAI/Ming-Image-0.2-Design",
    "name": "Ming Image 0.2 Design",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1K",
        "2K"
      ]
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/LingSante-3.1-air-VL": {
    "id": "inclusionAI/LingSante-3.1-air-VL",
    "name": "LingSante 3.1 Air VL",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/LingSante-3.1-flash": {
    "id": "inclusionAI/LingSante-3.1-flash",
    "extends": "Ling-3.1-flash",
    "overrides": {
      "name": "LingSante 3.1 Flash",
      "context": {
        "type": "token",
        "total": 262144,
        "maxOutput": null
      }
    },
    "creatorId": "antgroup"
  },
  "inclusionAI/Ling-3.2-air": {
    "id": "inclusionAI/Ling-3.2-air",
    "name": "Ling 3.2 Air",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "Ling-3.2-flash": {
    "id": "Ling-3.2-flash",
    "name": "Ling 3.2 Flash",
    "license": "mit",
    "aliases": [
      "inclusionAI/Ling-3.2-flash"
    ],
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "releasedAt": "2026-11-05",
    "creatorId": "antgroup"
  },
  "Ling-3.1-flash": {
    "id": "Ling-3.1-flash",
    "name": "Ling 3.1 Flash",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "creatorId": "antgroup"
  },
  "Ling-3.0-flash-VL": {
    "id": "Ling-3.0-flash-VL",
    "name": "Ling 3.0 Flash VL",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-09-04",
    "creatorId": "antgroup"
  },
  "Ling-3.0-tiny": {
    "id": "Ling-3.0-tiny",
    "name": "Ling 3.0 Tiny",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "releasedAt": "2026-08-07",
    "creatorId": "antgroup"
  },
  "claude-opus-5-6": {
    "id": "claude-opus-5-6",
    "extends": "claude-opus-5-5",
    "overrides": {
      "name": "Claude Opus 5.6"
    },
    "releasedAt": "2026-12-21",
    "creatorId": "anthropic"
  },
  "claude-sonnet-5-6": {
    "id": "claude-sonnet-5-6",
    "extends": "claude-sonnet-5-5",
    "overrides": {
      "name": "Claude Sonnet 5.6"
    },
    "releasedAt": "2026-12-21",
    "creatorId": "anthropic"
  },
  "claude-opus-5-6:batch": {
    "id": "claude-opus-5-6:batch",
    "extends": "claude-opus-5-6",
    "overrides": {
      "name": "Claude Opus 5.6 Batch"
    },
    "creatorId": "anthropic"
  },
  "claude-sonnet-5-6:batch": {
    "id": "claude-sonnet-5-6:batch",
    "extends": "claude-sonnet-5-6",
    "overrides": {
      "name": "Claude Sonnet 5.6 Batch"
    },
    "creatorId": "anthropic"
  },
  "claude-fable-5-2": {
    "id": "claude-fable-5-2",
    "extends": "claude-fable-5-1",
    "overrides": {
      "name": "Claude Fable 5.2"
    },
    "releasedAt": "2026-11-09",
    "creatorId": "anthropic"
  },
  "claude-mythos-5-2": {
    "id": "claude-mythos-5-2",
    "extends": "claude-fable-5-2",
    "overrides": {
      "name": "Claude Mythos 5.2"
    },
    "releasedAt": "2026-11-09",
    "creatorId": "anthropic"
  },
  "claude-opus-5-5": {
    "id": "claude-opus-5-5",
    "name": "Claude Opus 5.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-09-22",
    "creatorId": "anthropic"
  },
  "claude-sonnet-5-5": {
    "id": "claude-sonnet-5-5",
    "extends": "claude-opus-5-5",
    "overrides": {
      "name": "Claude Sonnet 5.5"
    },
    "releasedAt": "2026-09-28",
    "creatorId": "anthropic"
  },
  "claude-haiku-5-5": {
    "id": "claude-haiku-5-5",
    "extends": "claude-opus-5-5",
    "overrides": {
      "name": "Claude Haiku 5.5"
    },
    "releasedAt": "2026-10-07",
    "creatorId": "anthropic"
  },
  "claude-fable-5-1": {
    "id": "claude-fable-5-1",
    "name": "Claude Fable 5.1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-09-01",
    "creatorId": "anthropic"
  },
  "claude-mythos-5-1": {
    "id": "claude-mythos-5-1",
    "extends": "claude-fable-5-1",
    "overrides": {
      "name": "Claude Mythos 5.1"
    },
    "releasedAt": "2026-09-01",
    "creatorId": "anthropic"
  },
  "claude-opus-5": {
    "id": "claude-opus-5",
    "name": "Claude Opus 5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3,
      "outputIsFixed": 1
    },
    "releasedAt": "2026-07-24",
    "creatorId": "anthropic"
  },
  "claude-fable-5": {
    "id": "claude-fable-5",
    "name": "Claude Fable 5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3,
      "outputIsFixed": 1
    },
    "releasedAt": "2026-06-09",
    "creatorId": "anthropic"
  },
  "claude-mythos-5": {
    "id": "claude-mythos-5",
    "extends": "claude-fable-5",
    "overrides": {
      "name": "Claude Mythos 5"
    },
    "releasedAt": "2026-06-09",
    "creatorId": "anthropic"
  },
  "claude-sonnet-5": {
    "id": "claude-sonnet-5",
    "extends": "claude-fable-5",
    "overrides": {
      "name": "Claude Sonnet 5"
    },
    "releasedAt": "2026-06-30",
    "creatorId": "anthropic"
  },
  "claude-opus-4-8": {
    "id": "claude-opus-4-8",
    "extends": "claude-fable-5",
    "overrides": {
      "name": "Claude Opus 4.8"
    },
    "releasedAt": "2026-05-28",
    "creatorId": "anthropic"
  },
  "claude-opus-4-7": {
    "id": "claude-opus-4-7",
    "extends": "claude-fable-5",
    "overrides": {
      "name": "Claude Opus 4.7"
    },
    "releasedAt": "2026-04-28",
    "creatorId": "anthropic"
  },
  "claude-sonnet-4-5-20250929": {
    "id": "claude-sonnet-4-5-20250929",
    "name": "Claude Sonnet 4.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 64e3,
      "outputIsFixed": 1
    },
    "aliases": [
      "claude-sonnet-4-5"
    ],
    "creatorId": "anthropic"
  },
  "claude-haiku-4-5-20251001": {
    "id": "claude-haiku-4-5-20251001",
    "name": "Claude Haiku 4.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 64e3,
      "outputIsFixed": 1
    },
    "aliases": [
      "claude-haiku-4-5"
    ],
    "creatorId": "anthropic"
  },
  "claude-opus-4-5-20251101": {
    "id": "claude-opus-4-5-20251101",
    "name": "Claude Opus 4.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 64e3,
      "outputIsFixed": 1
    },
    "aliases": [
      "claude-opus-4-5"
    ],
    "creatorId": "anthropic"
  },
  "claude-opus-4-6": {
    "id": "claude-opus-4-6",
    "extends": "claude-opus-4-5-20251101",
    "overrides": {
      "name": "Claude Opus 4.6",
      "context": {
        "type": "token",
        "total": 1e6,
        "maxOutput": 128e3,
        "outputIsFixed": 1
      }
    },
    "creatorId": "anthropic"
  },
  "claude-opus-4-1-20250805": {
    "id": "claude-opus-4-1-20250805",
    "name": "Claude Opus 4.1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 32e3,
      "outputIsFixed": 1
    },
    "aliases": [
      "claude-opus-4-1"
    ],
    "creatorId": "anthropic"
  },
  "claude-opus-4-20250514": {
    "id": "claude-opus-4-20250514",
    "name": "Claude Opus 4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 32e3,
      "outputIsFixed": 1
    },
    "aliases": [
      "claude-opus-4-0"
    ],
    "creatorId": "anthropic"
  },
  "claude-sonnet-4-20250514": {
    "id": "claude-sonnet-4-20250514",
    "name": "Claude Sonnet 4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 64e3,
      "outputIsFixed": 1
    },
    "aliases": [
      "claude-sonnet-4-0"
    ],
    "creatorId": "anthropic"
  },
  "claude-sonnet-4-6": {
    "id": "claude-sonnet-4-6",
    "extends": "claude-sonnet-4-5-20250929",
    "overrides": {
      "name": "Claude Sonnet 4.6",
      "context": {
        "type": "token",
        "total": 1e6,
        "maxOutput": 64e3,
        "outputIsFixed": 1
      }
    },
    "creatorId": "anthropic"
  },
  "apus-ailab/APUS-Reflex4-10M": {
    "id": "apus-ailab/APUS-Reflex4-10M",
    "name": "APUS Reflex4-10M",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "apus"
  },
  "universal-3-6-pro": {
    "id": "universal-3-6-pro",
    "name": "AssemblyAI Universal 3.6 Pro Realtime",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "assemblyai"
  },
  "assemblyai-stt-3-7-realtime-agent": {
    "id": "assemblyai-stt-3-7-realtime-agent",
    "name": "AssemblyAI STT 3.7 Realtime Agent",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "assemblyai"
  },
  "assemblyai-stt-3-7-realtime": {
    "id": "assemblyai-stt-3-7-realtime",
    "name": "AssemblyAI STT 3.7 Realtime",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "assemblyai"
  },
  "assemblyai-stt-3-7": {
    "id": "assemblyai-stt-3-7",
    "name": "AssemblyAI STT 3.7",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "assemblyai"
  },
  "assemblyai/assemblyai-tts-1-1": {
    "id": "assemblyai/assemblyai-tts-1-1",
    "name": "AssemblyAI TTS 1.1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "assemblyai"
  },
  "amazon.rerank-v1:0": {
    "id": "amazon.rerank-v1:0",
    "name": "Amazon Rerank 1.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "aws"
  },
  "amazon.ergo-1.0": {
    "id": "amazon.ergo-1.0",
    "name": "Amazon Ergo 1.0",
    "license": "amazon-ergo-open-weights",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 131072
    },
    "releasedAt": "2026-12-01",
    "creatorId": "aws"
  },
  "amazon.nova-2-5-sonic": {
    "id": "amazon.nova-2-5-sonic",
    "name": "Amazon Nova 2.5 Sonic",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": 64e3
    },
    "releasedAt": "2026-10-05",
    "creatorId": "aws"
  },
  "amazon.nova-2-lite-v1:0": {
    "id": "amazon.nova-2-lite-v1:0",
    "name": "Amazon Nova 2 Lite",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 65536
    },
    "releasedAt": "2025-12-02",
    "creatorId": "aws"
  },
  "amazon.nova-2-sonic-v1:0": {
    "id": "amazon.nova-2-sonic-v1:0",
    "name": "Amazon Nova 2 Sonic",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 65536
    },
    "releasedAt": "2025-12-02",
    "creatorId": "aws"
  },
  "amazon.nova-2-multimodal-embeddings-v1:0": {
    "id": "amazon.nova-2-multimodal-embeddings-v1:0",
    "name": "Amazon Nova Multimodal Embeddings",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": null,
      "dimensions": 3072,
      "embeddingType": "multimodal"
    },
    "releasedAt": "2025-10-28",
    "creatorId": "aws"
  },
  "ernie-5.5-flash-preview": {
    "id": "ernie-5.5-flash-preview",
    "name": "ERNIE 5.5 Flash Preview",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 1e6
    },
    "aliases": [
      "baidu/ERNIE-5.5-Flash-Preview"
    ],
    "releasedAt": "2026-11-11",
    "creatorId": "baidu"
  },
  "ernie-light-dt-1.0": {
    "id": "ernie-light-dt-1.0",
    "name": "ERNIE Light DT 1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1024e3,
      "maxOutput": 131072
    },
    "creatorId": "baidu"
  },
  "ernie-wizshot-me": {
    "id": "ernie-wizshot-me",
    "name": "ERNIE Wizshot ME",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1080p"
      ]
    },
    "creatorId": "baidu"
  },
  "baidu/ERNIE-5.5-Flash-Base": {
    "id": "baidu/ERNIE-5.5-Flash-Base",
    "name": "ERNIE 5.5 Flash Base",
    "license": "ernie-5.5-flash-base-model-license-v1.0",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "baidu"
  },
  "baidu/ERNIE-4.5-21B-A3B-Thinking": {
    "id": "baidu/ERNIE-4.5-21B-A3B-Thinking",
    "name": "ERNIE 4.5 21B A3B Thinking",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "baidu"
  },
  "ernie-5.1": {
    "id": "ernie-5.1",
    "name": "ERNIE 5.1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "creatorId": "baidu"
  },
  "ernie-5.0": {
    "id": "ernie-5.0",
    "name": "ERNIE 5.0",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "releasedAt": "2026-01-22",
    "creatorId": "baidu"
  },
  "decision-models/baseten-bison-latest": {
    "id": "decision-models/baseten-bison-latest",
    "name": "Bison 1",
    "license": "mit-and-apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-20",
    "creatorId": "baseten"
  },
  "decision-models/baseten-groundhog-latest": {
    "id": "decision-models/baseten-groundhog-latest",
    "name": "Groundhog 1",
    "license": "mit-and-apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-20",
    "creatorId": "baseten"
  },
  "bharatgenai/Patram1.5-7B": {
    "id": "bharatgenai/Patram1.5-7B",
    "name": "Patram 1.5 7B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": null
    },
    "creatorId": "bharatgen"
  },
  "flux-tools/video-upscale-v2": {
    "id": "flux-tools/video-upscale-v2",
    "name": "FLUX Video Upscale V2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1080p",
        "2k",
        "4k"
      ]
    },
    "aliases": [
      "flux-tools/video-upscale-v1"
    ],
    "creatorId": "black-forest-labs"
  },
  "flux-3.1-video": {
    "id": "flux-3.1-video",
    "name": "FLUX 3.1 Video",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "audio-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "hd",
        "fhd",
        "qhd",
        "uhd"
      ]
    },
    "releasedAt": "2026-12-09",
    "creatorId": "black-forest-labs"
  },
  "flux-3.1-image": {
    "id": "flux-3.1-image",
    "name": "FLUX 3.1 Image",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1024x1024",
        "2048x2048",
        "4096x4096",
        "1280x720",
        "1920x1080",
        "2560x1440",
        "3840x2160"
      ]
    },
    "releasedAt": "2026-12-03",
    "creatorId": "black-forest-labs"
  },
  "ByteDance/DreamLite2/DreamLite2-base": {
    "id": "ByteDance/DreamLite2/DreamLite2-base",
    "name": "DreamLite2 Base",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "bytedance"
  },
  "ByteDance/DreamLite2/DreamLite2-mobile": {
    "id": "ByteDance/DreamLite2/DreamLite2-mobile",
    "extends": "ByteDance/DreamLite2/DreamLite2-base",
    "overrides": {
      "name": "DreamLite2 Mobile"
    },
    "creatorId": "bytedance"
  },
  "doubao-seed-evolving": {
    "id": "doubao-seed-evolving",
    "name": "Doubao Seed Evolving",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 262144
    },
    "creatorId": "bytedance"
  },
  "doubao-seedance-2-6-261215": {
    "id": "doubao-seedance-2-6-261215",
    "extends": "doubao-seedance-2-5-flash-261115",
    "overrides": {
      "name": "Seedance 2.6"
    },
    "releasedAt": "2026-12-18",
    "creatorId": "bytedance"
  },
  "dreamina-seedance-2-6-flash-261215": {
    "id": "dreamina-seedance-2-6-flash-261215",
    "extends": "doubao-seedance-2-6-261215",
    "overrides": {
      "name": "Seedance 2.6 Flash"
    },
    "creatorId": "bytedance"
  },
  "doubao-seed-2-2-turbo-261215": {
    "id": "doubao-seed-2-2-turbo-261215",
    "name": "Seed 2.2 Turbo",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 262144
    },
    "creatorId": "bytedance"
  },
  "coze-2-2-turbo-261215": {
    "id": "coze-2-2-turbo-261215",
    "extends": "doubao-seed-2-2-turbo-261215",
    "overrides": {
      "name": "Coze 2.2 Turbo"
    },
    "creatorId": "bytedance"
  },
  "doubao-seed-audio-1-5-261128": {
    "id": "doubao-seed-audio-1-5-261128",
    "name": "Seed Audio 1.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "audio-out",
      "video-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "bytedance"
  },
  "doubao-seed-tts-3.0": {
    "id": "doubao-seed-tts-3.0",
    "name": "Seed-TTS 3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "bytedance"
  },
  "doubao-seedance-2-5-flash-261115": {
    "id": "doubao-seedance-2-5-flash-261115",
    "name": "Seedance 2.5 Flash",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "bytedance"
  },
  "doubao-seedream-5-5-261028": {
    "id": "doubao-seedream-5-5-261028",
    "name": "Seedream 5.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 100,
      "sizes": [
        "1K",
        "1.5K",
        "2K"
      ]
    },
    "creatorId": "bytedance"
  },
  "ByteDance-Seed/Seed-OSS-36B-Instruct": {
    "id": "ByteDance-Seed/Seed-OSS-36B-Instruct",
    "name": "Seed-OSS-36B Instruct",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": null
    },
    "creatorId": "bytedance"
  },
  "XingChen-AGI/Xing4.1-Flash": {
    "id": "XingChen-AGI/Xing4.1-Flash",
    "name": "Xing4.1 Flash",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "languages": [
      "zh",
      "en"
    ],
    "creatorId": "china-telecom"
  },
  "@cf/cloudflare/clef-2": {
    "id": "@cf/cloudflare/clef-2",
    "name": "Clef 2",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 0
    },
    "releasedAt": "2026-12-11",
    "creatorId": "cloudflare"
  },
  "parse-v5.1": {
    "id": "parse-v5.1",
    "extends": "parse-v5.0",
    "overrides": {
      "name": "Cohere Parse 5.1"
    },
    "releasedAt": "2026-12-16",
    "creatorId": "cohere"
  },
  "cohere-transcribe-2.0": {
    "id": "cohere-transcribe-2.0",
    "name": "Cohere Transcribe 2",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-07",
    "creatorId": "cohere"
  },
  "cohere-transcribe-2.0-nano": {
    "id": "cohere-transcribe-2.0-nano",
    "name": "Cohere Transcribe 2 Nano",
    "extends": "cohere-transcribe-2.0",
    "releasedAt": "2026-12-07",
    "creatorId": "cohere"
  },
  "embed-v5.0-pro": {
    "id": "embed-v5.0-pro",
    "name": "Cohere Embed 5 Pro",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 128e3,
      "dimensions": 2048,
      "embeddingType": "multimodal"
    },
    "releasedAt": "2026-09-30",
    "creatorId": "cohere"
  },
  "embed-v5.0-fast": {
    "id": "embed-v5.0-fast",
    "extends": "embed-v5.0-pro",
    "overrides": {
      "name": "Cohere Embed 5 Fast"
    },
    "releasedAt": "2026-09-30",
    "creatorId": "cohere"
  },
  "rerank-v5.0-pro": {
    "id": "rerank-v5.0-pro",
    "name": "Cohere Rerank 5 Pro",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3,
      "maxOutput": null
    },
    "releasedAt": "2026-10-21",
    "creatorId": "cohere"
  },
  "rerank-v5.0-fast": {
    "id": "rerank-v5.0-fast",
    "extends": "rerank-v5.0-pro",
    "overrides": {
      "name": "Cohere Rerank 5 Fast"
    },
    "releasedAt": "2026-10-21",
    "creatorId": "cohere"
  },
  "north-small-translate-1-0": {
    "id": "north-small-translate-1-0",
    "name": "North Small Translate 1.0",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": null
    },
    "releasedAt": "2026-09-09",
    "creatorId": "cohere"
  },
  "parse-v5.0": {
    "id": "parse-v5.0",
    "name": "Cohere Parse 5",
    "license": "proprietary",
    "capabilities": [
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": null
    },
    "releasedAt": "2026-08-27",
    "creatorId": "cohere"
  },
  "CohereLabs/North-Micro-Vision-Instruct": {
    "id": "CohereLabs/North-Micro-Vision-Instruct",
    "name": "North Micro Vision Instruct",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": null
    },
    "creatorId": "cohere"
  },
  "command-a-plus-05-2026": {
    "id": "command-a-plus-05-2026",
    "name": "Command A+",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 64e3
    },
    "releasedAt": "2026-05-20",
    "creatorId": "cohere"
  },
  "north-mini-code-1-0": {
    "id": "north-mini-code-1-0",
    "name": "North Mini Code 1.0",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": 64e3
    },
    "releasedAt": "2026-06-09",
    "creatorId": "cohere"
  },
  "command-a-reasoning-08-2025": {
    "id": "command-a-reasoning-08-2025",
    "name": "Command A Reasoning",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": 32e3
    },
    "creatorId": "cohere"
  },
  "command-a-vision-07-2025": {
    "id": "command-a-vision-07-2025",
    "name": "Command A Vision",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 8e3
    },
    "creatorId": "cohere"
  },
  "embed-v4.0": {
    "id": "embed-v4.0",
    "name": "Embed v4.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 128e3,
      "dimensions": 1536,
      "embeddingType": "multimodal",
      "normalized": true
    },
    "creatorId": "cohere"
  },
  "rerank-v4.0-pro": {
    "id": "rerank-v4.0-pro",
    "name": "Rerank v4.0 Pro",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3,
      "maxOutput": null
    },
    "creatorId": "cohere"
  },
  "rerank-v4.0-fast": {
    "id": "rerank-v4.0-fast",
    "extends": "rerank-v4.0-pro",
    "overrides": {
      "name": "Rerank v4.0 Fast"
    },
    "creatorId": "cohere"
  },
  "cohere-transcribe-03-2026": {
    "id": "cohere-transcribe-03-2026",
    "name": "Cohere Transcribe",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-03-26",
    "creatorId": "cohere"
  },
  "cohere-transcribe-arabic-07-2026": {
    "id": "cohere-transcribe-arabic-07-2026",
    "extends": "cohere-transcribe-03-2026",
    "overrides": {
      "name": "Cohere Transcribe Arabic"
    },
    "releasedAt": "2026-07-07",
    "creatorId": "cohere"
  },
  "command-a-03-2025": {
    "id": "command-a-03-2025",
    "name": "Command A",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": 8192
    },
    "creatorId": "cohere"
  },
  "command-r7b-12-2024": {
    "id": "command-r7b-12-2024",
    "name": "Command R7B",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 4096
    },
    "creatorId": "cohere"
  },
  "command-r-plus-08-2024": {
    "id": "command-r-plus-08-2024",
    "name": "Command R+",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 4096
    },
    "aliases": [
      "command-r-plus"
    ],
    "creatorId": "cohere"
  },
  "command-r-08-2024": {
    "id": "command-r-08-2024",
    "name": "Command R (August 2024)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 4096
    },
    "creatorId": "cohere"
  },
  "embed-english-v3.0": {
    "id": "embed-english-v3.0",
    "name": "Embed English v3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "token",
      "total": 512,
      "maxOutput": 1024
    },
    "creatorId": "cohere"
  },
  "embed-english-light-v3.0": {
    "id": "embed-english-light-v3.0",
    "name": "Embed English Light v3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "token",
      "total": 512,
      "maxOutput": 384
    },
    "creatorId": "cohere"
  },
  "embed-multilingual-v3.0": {
    "id": "embed-multilingual-v3.0",
    "name": "Embed Multilingual v3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "token",
      "total": 512,
      "maxOutput": 1024
    },
    "creatorId": "cohere"
  },
  "embed-multilingual-light-v3.0": {
    "id": "embed-multilingual-light-v3.0",
    "name": "Embed Multilingual Light v3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "token",
      "total": 512,
      "maxOutput": 384
    },
    "creatorId": "cohere"
  },
  "rerank-v3.5": {
    "id": "rerank-v3.5",
    "name": "Rerank v3.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 4096,
      "maxOutput": null
    },
    "creatorId": "cohere"
  },
  "rerank-english-v3.0": {
    "id": "rerank-english-v3.0",
    "name": "Rerank English v3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 4096,
      "maxOutput": null
    },
    "creatorId": "cohere"
  },
  "rerank-multilingual-v3.0": {
    "id": "rerank-multilingual-v3.0",
    "name": "Rerank Multilingual v3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 4096,
      "maxOutput": null
    },
    "creatorId": "cohere"
  },
  "embed-english-v2.0": {
    "id": "embed-english-v2.0",
    "name": "Embed English v2.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 512,
      "dimensions": 4096,
      "embeddingType": "text",
      "normalized": true
    },
    "creatorId": "cohere"
  },
  "embed-english-light-v2.0": {
    "id": "embed-english-light-v2.0",
    "name": "Embed English Light v2.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 512,
      "dimensions": 1024,
      "embeddingType": "text",
      "normalized": true
    },
    "creatorId": "cohere"
  },
  "embed-multilingual-v2.0": {
    "id": "embed-multilingual-v2.0",
    "name": "Embed Multilingual v2.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 256,
      "dimensions": 768,
      "embeddingType": "text",
      "normalized": false
    },
    "creatorId": "cohere"
  },
  "c4ai-aya-expanse-8b": {
    "id": "c4ai-aya-expanse-8b",
    "name": "Aya Expanse 8B",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": 4096
    },
    "creatorId": "cohere"
  },
  "c4ai-aya-expanse-32b": {
    "id": "c4ai-aya-expanse-32b",
    "name": "Aya Expanse 32B",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 4096
    },
    "creatorId": "cohere"
  },
  "c4ai-aya-vision-8b": {
    "id": "c4ai-aya-vision-8b",
    "name": "Aya Vision 8B",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": 4096
    },
    "creatorId": "cohere"
  },
  "c4ai-aya-vision-32b": {
    "id": "c4ai-aya-vision-32b",
    "name": "Aya Vision 32B",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": 4096
    },
    "creatorId": "cohere"
  },
  "decagon-ai/Decibel-30B-A3B-v0": {
    "id": "decagon-ai/Decibel-30B-A3B-v0",
    "name": "Decibel 30B A3B v0",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "decagon"
  },
  "nova-3": {
    "id": "nova-3",
    "name": "Deepgram Nova-3",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "deepgram"
  },
  "nova-3-medical": {
    "id": "nova-3-medical",
    "name": "Deepgram Nova-3 Medical",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "deepgram"
  },
  "flux-general-en-v1.0": {
    "id": "flux-general-en-v1.0",
    "name": "Deepgram Flux STT 1.0 English",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "aliases": [
      "flux-general-en"
    ],
    "creatorId": "deepgram"
  },
  "flux-general-multi-v1.0": {
    "id": "flux-general-multi-v1.0",
    "name": "Deepgram Flux STT 1.0 Multilingual",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "aliases": [
      "flux-general-multi"
    ],
    "creatorId": "deepgram"
  },
  "flux-tts": {
    "id": "flux-tts",
    "name": "Deepgram Flux TTS",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "deepgram"
  },
  "aura-2": {
    "id": "aura-2",
    "name": "Deepgram Aura-2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "deepgram"
  },
  "flux-general-en-v1.5": {
    "id": "flux-general-en-v1.5",
    "extends": "flux-general-en-v1.0",
    "overrides": {
      "name": "Deepgram Flux STT 1.5 English"
    },
    "releasedAt": "2026-12-17",
    "creatorId": "deepgram"
  },
  "flux-general-multi-v1.5": {
    "id": "flux-general-multi-v1.5",
    "extends": "flux-general-multi-v1.0",
    "overrides": {
      "name": "Deepgram Flux STT 1.5 Multilingual"
    },
    "releasedAt": "2026-12-17",
    "creatorId": "deepgram"
  },
  "accounts/fireworks/routers/deepseek-v4p1-flash-1214-spot": {
    "id": "accounts/fireworks/routers/deepseek-v4p1-flash-1214-spot",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214 Spot on Fireworks"
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1214-ultrafast": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1214-ultrafast",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214 Ultrafast"
    },
    "creatorId": "deepseek"
  },
  "deepseek-v4-1-flash-economy-261214": {
    "id": "deepseek-v4-1-flash-economy-261214",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214 Economy"
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1214-fast": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1214-fast",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214 Fast",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "json-out",
        "fn-out",
        "reason"
      ],
      "context": {
        "type": "token",
        "total": 1e6,
        "maxOutput": null
      }
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1214-spot": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1214-spot",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214 Spot",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out"
      ],
      "context": {
        "type": "token",
        "total": 1048576,
        "maxOutput": null
      }
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1214:batch": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1214:batch",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214 Batch"
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4-Pro-0813": {
    "id": "deepseek-ai/DeepSeek-V4-Pro-0813",
    "extends": "deepseek-v4-pro",
    "overrides": {
      "name": "DeepSeek V4 Pro 0813",
      "context": {
        "type": "token",
        "total": 1048576,
        "maxOutput": 393216
      }
    },
    "releasedAt": "2026-08-13",
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1017 Fast"
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1017-spot": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1017-spot",
    "extends": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1017 Spot",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "json-out",
        "fn-out",
        "reason"
      ],
      "context": {
        "type": "token",
        "total": 1e6,
        "maxOutput": null
      }
    },
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1017": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    "extends": "deepseek-flash",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1017"
    },
    "releasedAt": "2026-10-17",
    "creatorId": "deepseek"
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1214": {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "extends": "deepseek-flash",
    "overrides": {
      "name": "DeepSeek V4.1 Flash 1214"
    },
    "releasedAt": "2026-12-14",
    "creatorId": "deepseek"
  },
  "deepseek-flash": {
    "id": "deepseek-flash",
    "name": "DeepSeek V4.1 Flash",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 393216
    },
    "releasedAt": "2026-09-10",
    "creatorId": "deepseek"
  },
  "deepseek-v4-flash-vision-exp": {
    "id": "deepseek-v4-flash-vision-exp",
    "name": "DeepSeek V4 Flash Vision Experimental",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 384e3
    },
    "releasedAt": "2026-08-21",
    "creatorId": "deepseek"
  },
  "deepseek-v4-pro": {
    "id": "deepseek-v4-pro",
    "name": "DeepSeek V4 Pro",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 384e3
    },
    "releasedAt": "2026-04-24",
    "creatorId": "deepseek"
  },
  "deepseek-v4-flash": {
    "id": "deepseek-v4-flash",
    "extends": "deepseek-v4-pro",
    "overrides": {
      "name": "DeepSeek V4 Flash"
    },
    "releasedAt": "2026-04-24",
    "creatorId": "deepseek"
  },
  "deepseek-chat": {
    "id": "deepseek-chat",
    "name": "DeepSeek V3.2",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "aliases": [
      "deepseek-v3.2",
      "deepseek-v3.2-latest"
    ],
    "creatorId": "deepseek"
  },
  "deepseek-reasoner": {
    "id": "deepseek-reasoner",
    "name": "DeepSeek V3.2 (Thinking Mode)",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "aliases": [
      "deepseek-v3.2-thinking",
      "deepseek-reasoner-latest"
    ],
    "creatorId": "deepseek"
  },
  "ecogpt/preemptive-prompter": {
    "id": "ecogpt/preemptive-prompter",
    "name": "Preemptive Prompter",
    "license": "preemptive-prompter-noncommercial-1.0",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "character",
      "total": null,
      "maxOutput": 14
    },
    "creatorId": "ecogpt"
  },
  "eleven_lipsync_v1": {
    "id": "eleven_lipsync_v1",
    "name": "Eleven Lipsync",
    "license": "proprietary",
    "capabilities": [
      "video-in",
      "audio-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-17",
    "creatorId": "elevenlabs"
  },
  "eleven_voice_changer_v2": {
    "id": "eleven_voice_changer_v2",
    "name": "ElevenLabs Voice Changer v2",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 300,
      "maxOutput": null
    },
    "releasedAt": "2026-12-10",
    "creatorId": "elevenlabs"
  },
  "EverWorld/EverWorld-Omni-1.0": {
    "id": "EverWorld/EverWorld-Omni-1.0",
    "name": "EverWorld Omni 1.0",
    "license": "minimax-h3-community-license-agreement",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "audio-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "everworld"
  },
  "EverWorld/EverWorld-Omni-1.0-Turbo": {
    "id": "EverWorld/EverWorld-Omni-1.0-Turbo",
    "extends": "EverWorld/EverWorld-Omni-1.0",
    "overrides": {
      "name": "EverWorld Omni 1.0 Turbo"
    },
    "creatorId": "everworld"
  },
  "realtime-1-mini": {
    "id": "realtime-1-mini",
    "name": "Fish Audio Realtime1-Mini",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "fish-audio"
  },
  "drama-3": {
    "id": "drama-3",
    "name": "Fish Audio Drama 3",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "fish-audio"
  },
  "s2.1-pro": {
    "id": "s2.1-pro",
    "name": "Fish Audio S2.1 Pro",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "fish-audio"
  },
  "fishaudio/realtime1-mini-thinker": {
    "id": "fishaudio/realtime1-mini-thinker",
    "name": "Fish Audio Realtime1-Mini Thinker",
    "license": "fish-audio-community-license-v1.1",
    "capabilities": [
      "chat",
      "audio-in",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "languages": [
      "en",
      "zh"
    ],
    "creatorId": "fish-audio"
  },
  "fishaudio/realtime1-mini-atd": {
    "id": "fishaudio/realtime1-mini-atd",
    "name": "Fish Audio Realtime1-Mini ATD",
    "license": "fish-audio-community-license-v1.1",
    "capabilities": [
      "audio-in"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "languages": [
      "en",
      "zh",
      "fr",
      "de",
      "it",
      "ja",
      "ko",
      "pt",
      "ru",
      "es"
    ],
    "creatorId": "fish-audio"
  },
  "s3-pro": {
    "id": "s3-pro",
    "name": "Fish Audio S3 Pro",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-02",
    "aliases": [
      "s3-pro-free"
    ],
    "creatorId": "fish-audio"
  },
  "transcribe-2-pro": {
    "id": "transcribe-2-pro",
    "name": "Fish Audio Transcribe 2 Pro",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-02",
    "creatorId": "fish-audio"
  },
  "transcribe-stream-2": {
    "id": "transcribe-stream-2",
    "name": "Fish Audio Transcribe Stream 2",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-02",
    "creatorId": "fish-audio"
  },
  "fortytwo/laser-blue": {
    "id": "fortytwo/laser-blue",
    "name": "Laser Blue",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "img-in",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 393216
    },
    "creatorId": "fortytwo"
  },
  "relic-y2k-20b-chat": {
    "id": "relic-y2k-20b-chat",
    "aliases": [
      "GeneralReasoning/Relic-Y2K-20B-Chat"
    ],
    "name": "Relic Y2K 20B Chat",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "general-reasoning"
  },
  "gemini-helium": {
    "id": "gemini-helium",
    "extends": "gemini-4-hydrogen",
    "overrides": {
      "name": "Gemini Helium",
      "context": {
        "type": "token",
        "total": 1048576,
        "maxOutput": 1048576
      }
    },
    "releasedAt": "2026-12-18",
    "creatorId": "google"
  },
  "gemini-helium:batch": {
    "id": "gemini-helium:batch",
    "extends": "gemini-helium",
    "overrides": {
      "name": "Gemini Helium Batch",
      "context": {
        "type": "token",
        "total": 1048576,
        "maxOutput": 65536
      }
    },
    "creatorId": "google"
  },
  "google/embeddinggemma-biomed": {
    "id": "google/embeddinggemma-biomed",
    "name": "EmbeddingGemma for Biomedicine",
    "license": "health-ai-developer-foundations",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8192,
      "dimensions": 768,
      "embeddingType": "multimodal",
      "normalized": true
    },
    "releasedAt": "2026-12-16",
    "creatorId": "google"
  },
  "gemini-live-1": {
    "id": "gemini-live-1",
    "name": "Gemini Live 1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "audio-out",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "releasedAt": "2026-12-16",
    "creatorId": "google"
  },
  "gemini-live-duplex-1": {
    "id": "gemini-live-duplex-1",
    "name": "Gemini Live Duplex 1",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "video-in",
      "audio-out",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-16",
    "creatorId": "google"
  },
  "lyria-4": {
    "id": "lyria-4",
    "name": "Lyria 4",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "txt-out",
      "audio-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-12-15",
    "creatorId": "google"
  },
  "gemini-decision-2": {
    "id": "gemini-decision-2",
    "extends": "gemini-decision-1",
    "overrides": {
      "name": "Gemini Decision 2"
    },
    "releasedAt": "2026-12-15",
    "creatorId": "google"
  },
  "gemini-transcribe-1": {
    "id": "gemini-transcribe-1",
    "name": "Gemini Transcribe 1",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 28800,
      "maxOutput": null
    },
    "releasedAt": "2026-12-10",
    "creatorId": "google"
  },
  "gemini-transcribe-live-1": {
    "id": "gemini-transcribe-live-1",
    "name": "Gemini Transcribe Live 1",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 600,
      "maxOutput": null
    },
    "releasedAt": "2026-12-10",
    "creatorId": "google"
  },
  "gemini-nano-banana-3": {
    "id": "gemini-nano-banana-3",
    "name": "Gemini Nano Banana 3",
    "extends": "gemini-nano-banana-2.1",
    "overrides": {
      "context": {
        "type": "token",
        "total": 131072,
        "maxOutput": 65536
      }
    },
    "releasedAt": "2026-12-08",
    "creatorId": "google"
  },
  "gemini-4-live": {
    "id": "gemini-4-live",
    "name": "Gemini 4 Live",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "releasedAt": "2026-12-02",
    "creatorId": "google"
  },
  "gemini-4-live-translate": {
    "id": "gemini-4-live-translate",
    "name": "Gemini 4 Live Translate",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "audio-out",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": 32768
    },
    "releasedAt": "2026-12-02",
    "creatorId": "google"
  },
  "genie-4": {
    "id": "genie-4",
    "name": "Genie 4",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out",
      "video-out",
      "audio-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "aliases": [
      "models/genie-4"
    ],
    "releasedAt": "2026-11-19",
    "creatorId": "google"
  },
  "gemini-4-neon": {
    "id": "gemini-4-neon",
    "extends": "gemini-4-carbon",
    "overrides": {
      "name": "Gemini 4 Neon"
    },
    "releasedAt": "2026-11-18",
    "creatorId": "google"
  },
  "gemini-4-neon:batch": {
    "id": "gemini-4-neon:batch",
    "extends": "gemini-4-neon",
    "overrides": {
      "name": "Gemini 4 Neon Batch"
    },
    "creatorId": "google"
  },
  "gemini-4-neon-cyber-permissive": {
    "id": "gemini-4-neon-cyber-permissive",
    "extends": "gemini-4-neon",
    "overrides": {
      "name": "Gemini 4 Neon for Cyber"
    },
    "releasedAt": "2026-11-23",
    "creatorId": "google"
  },
  "gemini-4-carbon": {
    "id": "gemini-4-carbon",
    "name": "Gemini 4 Carbon",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-11-10",
    "creatorId": "google"
  },
  "gemini-4-hydrogen": {
    "id": "gemini-4-hydrogen",
    "name": "Gemini 4 Hydrogen",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-11-12",
    "creatorId": "google"
  },
  "gemini-decision-1": {
    "id": "gemini-decision-1",
    "name": "Gemini Decision 1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-11",
    "creatorId": "google"
  },
  "gemini-omni-1.2-flash": {
    "id": "gemini-omni-1.2-flash",
    "name": "Gemini Omni 1.2 Flash",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "releasedAt": "2026-11-05",
    "creatorId": "google"
  },
  "gemini-embedding-2": {
    "id": "gemini-embedding-2",
    "extends": "gemini-embedding-2-preview",
    "overrides": {
      "name": "Gemini Embedding 2"
    },
    "releasedAt": "2026-04-22",
    "creatorId": "google"
  },
  "gemini-nano-banana-2.1": {
    "id": "gemini-nano-banana-2.1",
    "name": "Gemini Nano Banana 2.1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "img-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 32768
    },
    "releasedAt": "2026-10-06",
    "creatorId": "google"
  },
  "gemini-3.8-flash-tts": {
    "id": "gemini-3.8-flash-tts",
    "name": "Gemini 3.8 Flash TTS",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": 16384
    },
    "releasedAt": "2026-09-22",
    "creatorId": "google"
  },
  "gemini-3.8-flash-lite-tts": {
    "id": "gemini-3.8-flash-lite-tts",
    "extends": "gemini-3.8-flash-tts",
    "overrides": {
      "name": "Gemini 3.8 Flash-Lite TTS"
    },
    "releasedAt": "2026-09-22",
    "creatorId": "google"
  },
  "google/embeddinggemma-2": {
    "id": "google/embeddinggemma-2",
    "name": "EmbeddingGemma 2",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8192,
      "dimensions": 768,
      "embeddingType": "multimodal"
    },
    "creatorId": "google"
  },
  "gemini-4-argon": {
    "id": "gemini-4-argon",
    "name": "Gemini 4 Argon",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576
    },
    "releasedAt": "2026-10-13",
    "creatorId": "google"
  },
  "gemini-3.8-live": {
    "id": "gemini-3.8-live",
    "name": "Gemini 3.8 Live",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "video-in",
      "video-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "releasedAt": "2026-09-15",
    "creatorId": "google"
  },
  "gemini-3.8-live-extended-thinking": {
    "id": "gemini-3.8-live-extended-thinking",
    "extends": "gemini-3.8-live",
    "overrides": {
      "name": "Gemini 3.8 Live Extended Thinking",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "img-in",
        "audio-in",
        "audio-out",
        "video-in",
        "fn-out",
        "reason"
      ]
    },
    "releasedAt": "2026-09-15",
    "creatorId": "google"
  },
  "gemini-3.8-flash": {
    "id": "gemini-3.8-flash",
    "name": "Gemini 3.8 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-09-02",
    "creatorId": "google"
  },
  "gemini-3.5-transcribe": {
    "id": "gemini-3.5-transcribe",
    "name": "Gemini 3.5 Transcribe",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 3600,
      "maxOutput": null
    },
    "releasedAt": "2026-08-26",
    "creatorId": "google"
  },
  "gemini-3.5-transcribe-live": {
    "id": "gemini-3.5-transcribe-live",
    "extends": "gemini-3.5-transcribe",
    "overrides": {
      "name": "Gemini 3.5 Transcribe Live",
      "context": {
        "type": "audio-in",
        "total": null,
        "maxOutput": null
      }
    },
    "releasedAt": "2026-08-26",
    "creatorId": "google"
  },
  "gemini-omni-1.1-flash": {
    "id": "gemini-omni-1.1-flash",
    "name": "Gemini Omni 1.1 Flash",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-08-27",
    "creatorId": "google"
  },
  "lyria-3.5": {
    "id": "lyria-3.5",
    "name": "Lyria 3.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-09-03",
    "creatorId": "google"
  },
  "gemini-3.7-flash": {
    "id": "gemini-3.7-flash",
    "name": "Gemini 3.7 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-08-13",
    "creatorId": "google"
  },
  "gemini-robotics-er-2-preview": {
    "id": "gemini-robotics-er-2-preview",
    "name": "Gemini Robotics ER 2 Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "releasedAt": "2026-07-30",
    "creatorId": "google"
  },
  "gemini-robotics-er-2-streaming-preview": {
    "id": "gemini-robotics-er-2-streaming-preview",
    "extends": "gemini-robotics-er-2-preview",
    "overrides": {
      "name": "Gemini Robotics ER 2 Streaming Preview",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "img-in",
        "audio-in",
        "video-in",
        "fn-out",
        "reason"
      ]
    },
    "releasedAt": "2026-07-30",
    "creatorId": "google"
  },
  "gemini-3.6-flash": {
    "id": "gemini-3.6-flash",
    "name": "Gemini 3.6 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-07-21",
    "creatorId": "google"
  },
  "gemini-3.5-flash-lite": {
    "id": "gemini-3.5-flash-lite",
    "extends": "gemini-3.6-flash",
    "overrides": {
      "name": "Gemini 3.5 Flash-Lite"
    },
    "releasedAt": "2026-07-21",
    "creatorId": "google"
  },
  "gemini-3.5-flash": {
    "id": "gemini-3.5-flash",
    "name": "Gemini 3.5 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "aliases": [
      "gemini-flash-latest"
    ],
    "releasedAt": "2026-05-19",
    "creatorId": "google"
  },
  "gemini-3.1-flash-lite": {
    "id": "gemini-3.1-flash-lite",
    "extends": "gemini-3.5-flash",
    "overrides": {
      "name": "Gemini 3.1 Flash-Lite"
    },
    "releasedAt": "2026-05-07",
    "creatorId": "google"
  },
  "gemini-3.1-flash-live-preview": {
    "id": "gemini-3.1-flash-live-preview",
    "name": "Gemini 3.1 Flash Live Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "video-in",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-03-26",
    "creatorId": "google"
  },
  "gemini-3.1-flash-tts-preview": {
    "id": "gemini-3.1-flash-tts-preview",
    "name": "Gemini 3.1 Flash TTS Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": 16384
    },
    "creatorId": "google"
  },
  "gemini-2.5-flash-preview-tts": {
    "id": "gemini-2.5-flash-preview-tts",
    "name": "Gemini 2.5 Flash TTS Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": 16384
    },
    "creatorId": "google"
  },
  "gemini-2.5-pro-preview-tts": {
    "id": "gemini-2.5-pro-preview-tts",
    "extends": "gemini-2.5-flash-preview-tts",
    "overrides": {
      "name": "Gemini 2.5 Pro TTS Preview"
    },
    "creatorId": "google"
  },
  "gemini-3-pro-preview": {
    "id": "gemini-3-pro-preview",
    "name": "Gemini 3 Pro Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in",
      "audio-in",
      "video-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "creatorId": "google"
  },
  "gemini-3-flash-preview": {
    "id": "gemini-3-flash-preview",
    "name": "Gemini 3 Flash Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in",
      "audio-in",
      "video-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "creatorId": "google"
  },
  "gemini-3.1-pro-preview": {
    "id": "gemini-3.1-pro-preview",
    "extends": "gemini-3-pro-preview",
    "overrides": {
      "name": "Gemini 3.1 Pro Preview"
    },
    "creatorId": "google"
  },
  "gemini-3-pro-image-preview": {
    "id": "gemini-3-pro-image-preview",
    "name": "Gemini 3 Pro Image Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "img-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 32768
    },
    "creatorId": "google"
  },
  "gemini-3.1-flash-image-preview": {
    "id": "gemini-3.1-flash-image-preview",
    "name": "Gemini 3.1 Flash Image Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "img-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 32768
    },
    "creatorId": "google"
  },
  "gemini-3.1-flash-image": {
    "id": "gemini-3.1-flash-image",
    "extends": "gemini-3.1-flash-image-preview",
    "overrides": {
      "name": "Gemini 3.1 Flash Image"
    },
    "releasedAt": "2026-05-28",
    "creatorId": "google"
  },
  "gemini-3.1-flash-lite-image": {
    "id": "gemini-3.1-flash-lite-image",
    "name": "Gemini 3.1 Flash Lite Image",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "img-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 4096
    },
    "releasedAt": "2026-06-30",
    "creatorId": "google"
  },
  "gemini-3-pro-image": {
    "id": "gemini-3-pro-image",
    "extends": "gemini-3-pro-image-preview",
    "overrides": {
      "name": "Gemini 3 Pro Image"
    },
    "releasedAt": "2026-05-28",
    "creatorId": "google"
  },
  "gemini-omni-flash-preview": {
    "id": "gemini-omni-flash-preview",
    "name": "Gemini Omni Flash Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-06-30",
    "creatorId": "google"
  },
  "lyria-3-clip-preview": {
    "id": "lyria-3-clip-preview",
    "name": "Lyria 3 Clip Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": 30
    },
    "releasedAt": "2026-03-25",
    "creatorId": "google"
  },
  "lyria-3-pro-preview": {
    "id": "lyria-3-pro-preview",
    "extends": "lyria-3-clip-preview",
    "overrides": {
      "name": "Lyria 3 Pro Preview",
      "context": {
        "type": "audio-out",
        "total": null,
        "maxOutput": null
      }
    },
    "releasedAt": "2026-03-25",
    "creatorId": "google"
  },
  "gemini-2.5-pro": {
    "id": "gemini-2.5-pro",
    "name": "Gemini 2.5 Pro",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "aliases": [
      "gemini-2.5"
    ],
    "creatorId": "google"
  },
  "gemini-2.5-pro-preview-06-05": {
    "id": "gemini-2.5-pro-preview-06-05",
    "extends": "gemini-2.5-pro",
    "overrides": {
      "name": "Gemini 2.5 Pro Preview 06-05"
    },
    "creatorId": "google"
  },
  "gemini-2.5-flash": {
    "id": "gemini-2.5-flash",
    "name": "Gemini 2.5 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "aliases": [
      "gemini-2.5-flash-latest"
    ],
    "creatorId": "google"
  },
  "gemini-2.5-flash-preview-09-2025": {
    "id": "gemini-2.5-flash-preview-09-2025",
    "extends": "gemini-2.5-flash",
    "overrides": {
      "name": "Gemini 2.5 Flash Preview 09-25"
    },
    "creatorId": "google"
  },
  "gemini-2.5-flash-lite": {
    "id": "gemini-2.5-flash-lite",
    "name": "Gemini 2.5 Flash Lite",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "aliases": [
      "gemini-flash-lite-latest"
    ],
    "creatorId": "google"
  },
  "gemini-2.5-flash-lite-preview-09-2025": {
    "id": "gemini-2.5-flash-lite-preview-09-2025",
    "extends": "gemini-2.5-flash-lite",
    "overrides": {
      "name": "Gemini 2.5 Flash Lite Preview 09-25"
    },
    "creatorId": "google"
  },
  "gemini-3.1-flash-lite-preview": {
    "id": "gemini-3.1-flash-lite-preview",
    "extends": "gemini-2.5-flash-lite",
    "overrides": {
      "name": "Gemini 3.1 Flash-Lite Preview",
      "context": {
        "type": "token",
        "total": 1048576,
        "maxOutput": 65535
      }
    },
    "creatorId": "google"
  },
  "gemini-live-2.5-flash-native-audio": {
    "id": "gemini-live-2.5-flash-native-audio",
    "name": "Gemini Live 2.5 Flash Native Audio",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "video-in",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 64e3
    },
    "creatorId": "google"
  },
  "gemini-2.0-flash": {
    "id": "gemini-2.0-flash",
    "name": "Gemini 2.0 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemini-2.0-flash-lite": {
    "id": "gemini-2.0-flash-lite",
    "name": "Gemini 2.0 Flash Lite",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemma-3-1b": {
    "id": "gemma-3-1b",
    "name": "Gemma 3 1B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 40960,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemma-3-4b": {
    "id": "gemma-3-4b",
    "name": "Gemma 3 4B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 40960,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemma-3-12b": {
    "id": "gemma-3-12b",
    "name": "Gemma 3 12B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 40960,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemma-3-27b": {
    "id": "gemma-3-27b",
    "name": "Gemma 3 27B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 40960,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemma-3-1b-it": {
    "id": "gemma-3-1b-it",
    "name": "Gemma 3 1B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "gemma-3-4b-it": {
    "id": "gemma-3-4b-it",
    "extends": "gemma-3-1b-it",
    "overrides": {
      "name": "Gemma 3 4B"
    },
    "creatorId": "google"
  },
  "gemma-3-12b-it": {
    "id": "gemma-3-12b-it",
    "extends": "gemma-3-1b-it",
    "overrides": {
      "name": "Gemma 3 12B"
    },
    "creatorId": "google"
  },
  "gemma-3-27b-it": {
    "id": "gemma-3-27b-it",
    "extends": "gemma-3-1b-it",
    "overrides": {
      "name": "Gemma 3 27B",
      "context": {
        "type": "token",
        "total": 131072,
        "maxOutput": 8192
      }
    },
    "creatorId": "google"
  },
  "gemma-3n-e4b-it": {
    "id": "gemma-3n-e4b-it",
    "name": "Gemma 3n E4B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": 2048
    },
    "creatorId": "google"
  },
  "gemini-embedding-001": {
    "id": "gemini-embedding-001",
    "name": "Gemini Embedding 001",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 2048,
      "unit": "tokens",
      "dimensions": 3072,
      "embeddingType": "text"
    },
    "creatorId": "google"
  },
  "gemini-embedding-2-preview": {
    "id": "gemini-embedding-2-preview",
    "name": "Gemini Embedding 2 Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8192,
      "unit": "tokens",
      "dimensions": 3072,
      "embeddingType": "multimodal"
    },
    "creatorId": "google"
  },
  "text-embedding-005": {
    "id": "text-embedding-005",
    "name": "Text Embedding 005",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 2048,
      "unit": "tokens",
      "dimensions": 768,
      "embeddingType": "text"
    },
    "creatorId": "google"
  },
  "text-multilingual-embedding-002": {
    "id": "text-multilingual-embedding-002",
    "name": "Text Multilingual Embedding 002",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 2048,
      "unit": "tokens",
      "dimensions": 768,
      "embeddingType": "text"
    },
    "creatorId": "google"
  },
  "multimodalembedding@001": {
    "id": "multimodalembedding@001",
    "name": "Multimodal Embedding 001",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "dimensions": 1408,
      "embeddingType": "multimodal"
    },
    "creatorId": "google"
  },
  "aqa": {
    "id": "aqa",
    "name": "Attributed Question Answering",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 7168,
      "maxOutput": 1024
    },
    "creatorId": "google"
  },
  "gemini-2.5-flash-image": {
    "id": "gemini-2.5-flash-image",
    "name": "Gemini 2.5 Flash Image (Nano Banana)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "img-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65535
    },
    "aliases": [
      "nano-banana"
    ],
    "creatorId": "google"
  },
  "imagen-3.0-generate-002": {
    "id": "imagen-3.0-generate-002",
    "name": "Imagen 3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1024x1024",
        "1792x1024",
        "1024x1792"
      ]
    },
    "creatorId": "google"
  },
  "imagen-4.0-generate-001": {
    "id": "imagen-4.0-generate-001",
    "name": "Imagen 4.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 4,
      "sizes": [
        "1024x1024",
        "896x1280",
        "1280x896",
        "768x1408",
        "1408x768",
        "2048x2048",
        "1792x2560",
        "2560x1792",
        "1536x2816",
        "2816x1536"
      ]
    },
    "creatorId": "google"
  },
  "imagen-4.0-fast-generate-001": {
    "id": "imagen-4.0-fast-generate-001",
    "name": "Imagen 4.0 Fast",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 4,
      "sizes": [
        "1024x1024",
        "896x1280",
        "1280x896",
        "768x1408",
        "1408x768"
      ]
    },
    "creatorId": "google"
  },
  "imagen-4.0-ultra-generate-001": {
    "id": "imagen-4.0-ultra-generate-001",
    "name": "Imagen 4.0 Ultra",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 4,
      "sizes": [
        "1024x1024",
        "896x1280",
        "1280x896",
        "768x1408",
        "1408x768",
        "2048x2048",
        "1792x2560",
        "2560x1792",
        "1536x2816",
        "2816x1536"
      ]
    },
    "creatorId": "google"
  },
  "veo-2.0-generate-001": {
    "id": "veo-2.0-generate-001",
    "name": "Veo 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 480,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "veo-3.0-generate-preview": {
    "id": "veo-3.0-generate-preview",
    "name": "Veo 3.0 Generate",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 480,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "veo-3.0-generate-001": {
    "id": "veo-3.0-generate-001",
    "name": "Veo 3.0 Generate",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 480,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "veo-3.0-fast-generate-001": {
    "id": "veo-3.0-fast-generate-001",
    "extends": "veo-3.0-generate-preview",
    "overrides": {
      "name": "Veo 3.0 Fast Generate"
    },
    "creatorId": "google"
  },
  "veo-3.1-generate-preview": {
    "id": "veo-3.1-generate-preview",
    "name": "Veo 3.1 Generate",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 480,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "veo-3.1-generate-001": {
    "id": "veo-3.1-generate-001",
    "extends": "veo-3.1-generate-preview",
    "overrides": {
      "name": "Veo 3.1 Generate"
    },
    "creatorId": "google"
  },
  "veo-3.1-fast-generate-preview": {
    "id": "veo-3.1-fast-generate-preview",
    "name": "Veo 3.1 Fast Generate",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 480,
      "maxOutput": 8192
    },
    "creatorId": "google"
  },
  "veo-3.1-fast-generate-001": {
    "id": "veo-3.1-fast-generate-001",
    "extends": "veo-3.1-fast-generate-preview",
    "overrides": {
      "name": "Veo 3.1 Fast Generate"
    },
    "creatorId": "google"
  },
  "veo-3.1-lite-generate-preview": {
    "id": "veo-3.1-lite-generate-preview",
    "name": "Veo 3.1 Lite Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 480,
      "maxOutput": 8192
    },
    "releasedAt": "2026-03-31",
    "creatorId": "google"
  },
  "heygen-decision-1": {
    "id": "heygen-decision-1",
    "name": "HeyGen Decision 1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 0
    },
    "creatorId": "heygen"
  },
  "heygen-decision-1-turbo": {
    "id": "heygen-decision-1-turbo",
    "name": "HeyGen Decision 1 Turbo",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "creatorId": "heygen"
  },
  "ibm-granite/granite-switch-4.2-preview": {
    "id": "ibm-granite/granite-switch-4.2-preview",
    "name": "Granite Switch 4.2 Preview",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "releasedAt": "2026-12-17",
    "creatorId": "ibm"
  },
  "ibm-granite/granite-4.1-3b-llmon-preview": {
    "id": "ibm-granite/granite-4.1-3b-llmon-preview",
    "name": "Granite 4.1 3B LLMON Preview",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "ibm"
  },
  "ibm-granite/granite-4.1-8b-llmon-preview": {
    "id": "ibm-granite/granite-4.1-8b-llmon-preview",
    "name": "Granite 4.1 8B LLMON Preview",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "ibm"
  },
  "ideogram-ai/Ideogram-4.6-dev": {
    "id": "ideogram-ai/Ideogram-4.6-dev",
    "name": "Ideogram 4.6 Dev",
    "license": "ideogram-4-6-non-commercial",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1k",
        "2k",
        "4k"
      ]
    },
    "creatorId": "ideogram"
  },
  "illuin/IVE-4B": {
    "id": "illuin/IVE-4B",
    "name": "IVE 4B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "illuin"
  },
  "illuin/Ivonnet-0.8B": {
    "id": "illuin/Ivonnet-0.8B",
    "extends": "illuin/IVE-4B",
    "overrides": {
      "name": "Ivonnet 0.8B"
    },
    "creatorId": "illuin"
  },
  "internlm/Sage-Med-Preview": {
    "id": "internlm/Sage-Med-Preview",
    "name": "Sage Med Preview",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "internlm"
  },
  "internlm/Sage-S2.1-Flash": {
    "id": "internlm/Sage-S2.1-Flash",
    "name": "Sage S2.1 Flash",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "internlm"
  },
  "inworld/inworld-stt-1.5": {
    "id": "inworld/inworld-stt-1.5",
    "name": "Inworld Realtime STT 1.5",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-17",
    "creatorId": "inworld"
  },
  "inworld-tts-2": {
    "id": "inworld-tts-2",
    "name": "Inworld Realtime TTS 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "inworld"
  },
  "inworld-tts-2-flash": {
    "id": "inworld-tts-2-flash",
    "extends": "inworld-tts-2",
    "overrides": {
      "name": "Inworld Realtime TTS 2 Flash"
    },
    "creatorId": "inworld"
  },
  "JetBrains/Mellum2.1-12B-A2.5B-Instruct": {
    "id": "JetBrains/Mellum2.1-12B-A2.5B-Instruct",
    "name": "Mellum2.1 Instruct",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "jetbrains"
  },
  "kakaocorp/kanana-2-o-1.3b": {
    "id": "kakaocorp/kanana-2-o-1.3b",
    "name": "Kanana 2 O 1.3B",
    "license": "kanana-open-license",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "audio-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": null
    },
    "languages": [
      "ko",
      "en"
    ],
    "creatorId": "kakao"
  },
  "Nanbeige/Nanbeige4.3-3B": {
    "id": "Nanbeige/Nanbeige4.3-3B",
    "name": "Nanbeige4.3-3B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": null
    },
    "languages": [
      "en",
      "zh"
    ],
    "creatorId": "kanzhun"
  },
  "accounts/fireworks/routers/kimi-k3p1-pro-flex": {
    "id": "accounts/fireworks/routers/kimi-k3p1-pro-flex",
    "extends": "kimi-k3.1-pro",
    "overrides": {
      "name": "Kimi K3.1 Pro Flex on Fireworks"
    },
    "creatorId": "kimi"
  },
  "accounts/fireworks/routers/kimi-k3p2-flash-flex": {
    "id": "accounts/fireworks/routers/kimi-k3p2-flash-flex",
    "extends": "k3.2-flash",
    "overrides": {
      "name": "Kimi K3.2 Flash Flex on Fireworks"
    },
    "creatorId": "kimi"
  },
  "accounts/fireworks/routers/kimi-k3p2-flash-spot": {
    "id": "accounts/fireworks/routers/kimi-k3p2-flash-spot",
    "extends": "k3.2-flash",
    "overrides": {
      "name": "Kimi K3.2 Flash Spot on Fireworks"
    },
    "creatorId": "kimi"
  },
  "accounts/fireworks/routers/kimi-k3p1-pro-ultrafast": {
    "id": "accounts/fireworks/routers/kimi-k3p1-pro-ultrafast",
    "extends": "kimi-k3.1-pro",
    "overrides": {
      "name": "Kimi K3.1 Pro Ultra-fast on Fireworks"
    },
    "creatorId": "kimi"
  },
  "k3.2-flash": {
    "id": "k3.2-flash",
    "name": "Kimi K3.2 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 1048576
    },
    "releasedAt": "2026-12-22",
    "creatorId": "kimi"
  },
  "kimi-k3.1-pro": {
    "id": "kimi-k3.1-pro",
    "extends": "kimi-k3",
    "overrides": {
      "name": "Kimi K3.1 Pro",
      "license": "kimi-k3.1-pro"
    },
    "aliases": [
      "kimi-k3.1-pro-highspeed"
    ],
    "creatorId": "kimi"
  },
  "kimi-k3": {
    "id": "kimi-k3",
    "name": "Kimi K3",
    "license": "kimi-k3",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 1048576
    },
    "releasedAt": "2026-07-16",
    "creatorId": "kimi"
  },
  "kimi-k2.7-code": {
    "id": "kimi-k2.7-code",
    "name": "Kimi K2.7 Code",
    "license": "modified-mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "aliases": [
      "kimi-k2.7-code-highspeed"
    ],
    "releasedAt": "2026-06-12",
    "creatorId": "kimi"
  },
  "kimi-k2.6": {
    "id": "kimi-k2.6",
    "name": "Kimi K2.6",
    "license": "modified-mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 32768
    },
    "releasedAt": "2026-06-13",
    "creatorId": "kimi"
  },
  "kimi-k2.5": {
    "id": "kimi-k2.5",
    "name": "Kimi K2.5",
    "license": "modified-mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 32768
    },
    "aliases": [
      "kimi-k2.5-latest"
    ],
    "creatorId": "kimi"
  },
  "kimi-k2-0905-preview": {
    "id": "kimi-k2-0905-preview",
    "name": "Kimi K2 0905 Preview",
    "license": "modified-mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 32768
    },
    "aliases": [
      "kimi-k2"
    ],
    "creatorId": "kimi"
  },
  "kimi-k2-turbo-preview": {
    "id": "kimi-k2-turbo-preview",
    "extends": "kimi-k2-0905-preview",
    "overrides": {
      "name": "Kimi K2 Turbo Preview"
    },
    "creatorId": "kimi"
  },
  "kimi-k2-thinking": {
    "id": "kimi-k2-thinking",
    "extends": "kimi-k2-0905-preview",
    "overrides": {
      "name": "Kimi K2 Thinking",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "json-out",
        "fn-out",
        "reason"
      ]
    },
    "creatorId": "kimi"
  },
  "kimi-k2-thinking-turbo": {
    "id": "kimi-k2-thinking-turbo",
    "extends": "kimi-k2-thinking",
    "overrides": {
      "name": "Kimi K2 Thinking Turbo"
    },
    "creatorId": "kimi"
  },
  "kimi-k2-0711-preview": {
    "id": "kimi-k2-0711-preview",
    "extends": "kimi-k2-0905-preview",
    "overrides": {
      "name": "Kimi K2 0711 Preview",
      "context": {
        "type": "token",
        "total": 131072,
        "maxOutput": 32768
      }
    },
    "creatorId": "kimi"
  },
  "KittenML/kitten-tts-2-mini": {
    "id": "KittenML/kitten-tts-2-mini",
    "name": "KittenTTS 2 Mini",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "character",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "kittenml"
  },
  "KittenML/kitten-tts-2-nano": {
    "id": "KittenML/kitten-tts-2-nano",
    "name": "KittenTTS 2 Nano",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "character",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "kittenml"
  },
  "KittenML/kitten-tts-2-pico": {
    "id": "KittenML/kitten-tts-2-pico",
    "name": "KittenTTS 2 Pico",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "character",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "kittenml"
  },
  "raon-1-mini": {
    "id": "raon-1-mini",
    "name": "Raon-1 mini",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "krafton"
  },
  "image/krea/krea-2/medium": {
    "id": "image/krea/krea-2/medium",
    "name": "Krea 2 Medium",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1K"
      ]
    },
    "creatorId": "krea"
  },
  "image/krea/krea-2/large": {
    "id": "image/krea/krea-2/large",
    "name": "Krea 2 Large",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1K"
      ]
    },
    "creatorId": "krea"
  },
  "krea/v2/medium/turbo/image-to-image": {
    "id": "krea/v2/medium/turbo/image-to-image",
    "extends": "image/krea/krea-2/medium",
    "overrides": {
      "name": "Krea 2 Medium Turbo on fal",
      "context": {
        "maxOutput": 1,
        "sizes": []
      }
    },
    "creatorId": "krea"
  },
  "image/krea/krea-3": {
    "id": "image/krea/krea-3",
    "name": "Krea 3",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1K",
        "2K"
      ]
    },
    "releasedAt": "2026-10-15",
    "creatorId": "krea"
  },
  "kling/kling-v4-flash-video-generation": {
    "id": "kling/kling-v4-flash-video-generation",
    "name": "Kling 4.0 Flash",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "720p"
      ]
    },
    "creatorId": "kuaishou"
  },
  "kling/kling-v4-flash-omni-reference-video-generation": {
    "id": "kling/kling-v4-flash-omni-reference-video-generation",
    "name": "Kling 4.0 Flash Omni",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "720p"
      ]
    },
    "creatorId": "kuaishou"
  },
  "kling-4.5-preview": {
    "id": "kling-4.5-preview",
    "name": "Kling 4.5 Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "480p",
        "1080p"
      ]
    },
    "creatorId": "kuaishou"
  },
  "laion/Humaneness-Jukebox-1.0": {
    "id": "laion/Humaneness-Jukebox-1.0",
    "name": "Humaneness Jukebox 1.0",
    "license": "mitnc-1.1",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "laion"
  },
  "laion/humaneness-music-ears": {
    "id": "laion/humaneness-music-ears",
    "name": "Humaneness Music EARS 1.0",
    "license": "mitnc-1.1",
    "capabilities": [
      "audio-in"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "laion"
  },
  "raven-1": {
    "id": "raven-1",
    "name": "Raven 1",
    "license": "proprietary",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": 5e6,
      "maxOutput": 0
    },
    "releasedAt": "2026-12-16",
    "creatorId": "langchain"
  },
  "levanto/sage2": {
    "id": "levanto/sage2",
    "name": "Sage 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": 0
    },
    "creatorId": "levanto"
  },
  "k-exaone_v2.5": {
    "id": "k-exaone_v2.5",
    "name": "K-EXAONE 2.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": null
    },
    "releasedAt": "2026-11-09",
    "creatorId": "lgai"
  },
  "video-alpha-gen": {
    "id": "video-alpha-gen",
    "name": "LTX Alpha Gen",
    "license": "proprietary",
    "capabilities": [
      "img-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 2,
      "sizes": []
    },
    "creatorId": "lightricks"
  },
  "video-layout-to-render": {
    "id": "video-layout-to-render",
    "name": "LTX Layout to Render",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "lightricks"
  },
  "video-to-video-hdr": {
    "id": "video-to-video-hdr",
    "name": "LTX SDR to HDR",
    "license": "proprietary",
    "capabilities": [
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "lightricks"
  },
  "d1.3": {
    "id": "d1.3",
    "name": "d1.3",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 0
    },
    "creatorId": "liquid"
  },
  "d1.3-ultra": {
    "id": "d1.3-ultra",
    "extends": "d1.2-ultra",
    "overrides": {
      "name": "d1.3-ultra"
    },
    "releasedAt": "2026-11-27",
    "creatorId": "liquid"
  },
  "d1.2": {
    "id": "d1.2",
    "name": "d1.2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-16",
    "creatorId": "liquid"
  },
  "d1.2-ultra": {
    "id": "d1.2-ultra",
    "name": "d1.2-ultra",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-16",
    "creatorId": "liquid"
  },
  "lfm3-1.7b": {
    "id": "lfm3-1.7b",
    "name": "LFM3-1.7B",
    "license": "lfm1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": null
    },
    "releasedAt": "2026-10-27",
    "creatorId": "liquid"
  },
  "llm-jp/sci-llm-jp-4-8b-thinking": {
    "id": "llm-jp/sci-llm-jp-4-8b-thinking",
    "name": "Sci-LLM-jp-4 8B Thinking",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": null
    },
    "languages": [
      "en",
      "ja"
    ],
    "creatorId": "llm-jp"
  },
  "llm-jp/llm-jp-4.2-8b-thinking": {
    "id": "llm-jp/llm-jp-4.2-8b-thinking",
    "name": "LLM-jp 4.2 8B Thinking",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": null
    },
    "languages": [
      "en",
      "ja"
    ],
    "aliases": [
      "llm-jp/llm-jp-4.2-8b-thinking-FP8",
      "llm-jp/llm-jp-4.2-8b-thinking-GGUF"
    ],
    "creatorId": "llm-jp"
  },
  "llm-jp/llm-jp-live-v1": {
    "id": "llm-jp/llm-jp-live-v1",
    "name": "LLM-jp-Live-v1",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "audio-out",
      "txt-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "languages": [
      "ja"
    ],
    "creatorId": "llm-jp"
  },
  "LoyalAI/Loyal-Puli-1.5-30B": {
    "id": "LoyalAI/Loyal-Puli-1.5-30B",
    "name": "Loyal Puli 1.5 30B",
    "license": "no-anthropic-license-v1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "aliases": [
      "LoyalAI/Loyal-Puli-1.5-30B-GGUF"
    ],
    "creatorId": "loyal"
  },
  "juice-1": {
    "id": "juice-1",
    "name": "Juice 1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3,
      "maxOutput": 28800
    },
    "aliases": [
      "juice-latest"
    ],
    "creatorId": "magicpath"
  },
  "meituan-longcat/LongCat-Video-Avatar-1.6": {
    "id": "meituan-longcat/LongCat-Video-Avatar-1.6",
    "name": "LongCat Video Avatar 1.6",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "meituan"
  },
  "LongCat-2.5": {
    "id": "LongCat-2.5",
    "name": "LongCat 2.5",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason",
      "img-in",
      "video-in",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 262144
    },
    "releasedAt": "2026-11-02",
    "creatorId": "meituan"
  },
  "meituan-longcat/LongCat-Flash-Lite": {
    "id": "meituan-longcat/LongCat-Flash-Lite",
    "name": "LongCat Flash Lite",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "meituan"
  },
  "accounts/fireworks/routers/muse-spark-open-ultrafast": {
    "id": "accounts/fireworks/routers/muse-spark-open-ultrafast",
    "extends": "meta-models/Muse-Spark-Open-816B-A42B",
    "overrides": {
      "name": "Muse Spark Open Ultra-fast on Fireworks"
    },
    "creatorId": "meta"
  },
  "facebook/stem-fission": {
    "id": "facebook/stem-fission",
    "name": "Stem Fission v1 Large",
    "license": "mit",
    "capabilities": [
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "meta"
  },
  "facebook/stem-fission:v1-Small": {
    "id": "facebook/stem-fission:v1-Small",
    "extends": "facebook/stem-fission",
    "overrides": {
      "name": "Stem Fission v1 Small"
    },
    "creatorId": "meta"
  },
  "facebook/stem-fission:dereverb-v1-Large": {
    "id": "facebook/stem-fission:dereverb-v1-Large",
    "extends": "facebook/stem-fission",
    "overrides": {
      "name": "Stem Fission Dereverb v1 Large"
    },
    "creatorId": "meta"
  },
  "meta-models/Muse-Glimmer-1.5-30B:tee": {
    "id": "meta-models/Muse-Glimmer-1.5-30B:tee",
    "extends": "meta-models/Muse-Glimmer-1.5-30B",
    "overrides": {
      "name": "Muse Glimmer 1.5 30B (TEE)"
    },
    "creatorId": "meta"
  },
  "meta-models/Muse-Glimmer-1.5-30B": {
    "id": "meta-models/Muse-Glimmer-1.5-30B",
    "name": "Muse Glimmer 1.5 30B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-12-18",
    "creatorId": "meta"
  },
  "muse-realtime-voice-1.0": {
    "id": "muse-realtime-voice-1.0",
    "name": "Muse Realtime Voice 1.0",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "audio-out",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 3600,
      "maxOutput": null
    },
    "releasedAt": "2026-12-17",
    "creatorId": "meta"
  },
  "muse-image-2.0": {
    "id": "muse-image-2.0",
    "name": "Muse Image 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": []
    },
    "releasedAt": "2026-12-16",
    "creatorId": "meta"
  },
  "muse-video-2.0": {
    "id": "muse-video-2.0",
    "name": "Muse Video 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-16",
    "creatorId": "meta"
  },
  "muse-ember-1.1": {
    "id": "muse-ember-1.1",
    "name": "Muse Ember 1.1",
    "extends": "muse-ember-1.0",
    "releasedAt": "2026-12-07",
    "creatorId": "meta"
  },
  "muse-ember-1.0": {
    "id": "muse-ember-1.0",
    "name": "Muse Ember",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 524288
    },
    "creatorId": "meta"
  },
  "muse-wonder-1.0": {
    "id": "muse-wonder-1.0",
    "name": "Muse Wonder 1.0",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "meta"
  },
  "meta-models/Muse-Spark-Open-816B-A42B": {
    "id": "meta-models/Muse-Spark-Open-816B-A42B",
    "name": "Muse Spark Open 816B A42B",
    "license": "muse-model",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "meta"
  },
  "muse-spark-1.3": {
    "id": "muse-spark-1.3",
    "name": "Muse Spark 1.3",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-09-02",
    "creatorId": "meta"
  },
  "muse-image-1.0": {
    "id": "muse-image-1.0",
    "name": "Muse Image 1.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out",
      "reason"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": []
    },
    "creatorId": "meta"
  },
  "muse-voice-transcribe-1.0": {
    "id": "muse-voice-transcribe-1.0",
    "name": "Muse Voice Transcribe 1.0",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "meta"
  },
  "muse-spark-1.1": {
    "id": "muse-spark-1.1",
    "name": "Muse Spark 1.1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-07-09",
    "creatorId": "meta"
  },
  "muse-spark-1.2": {
    "id": "muse-spark-1.2",
    "extends": "muse-spark-1.1",
    "overrides": {
      "name": "Muse Spark 1.2"
    },
    "creatorId": "meta"
  },
  "meta-models/Muse-Glimmer-30B": {
    "id": "meta-models/Muse-Glimmer-30B",
    "name": "Muse Glimmer 30B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "releasedAt": "2026-08-09",
    "creatorId": "meta"
  },
  "llama-4-scout": {
    "id": "llama-4-scout",
    "name": "Llama 4 Scout",
    "license": "llama-4-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e7,
      "maxOutput": 65536
    },
    "aliases": [
      "llama-4-scout-2025-04",
      "llama-4-scout-latest"
    ],
    "creatorId": "meta"
  },
  "llama-4-maverick": {
    "id": "llama-4-maverick",
    "name": "Llama 4 Maverick",
    "license": "llama-4-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 65536
    },
    "aliases": [
      "llama-4-maverick-2025-04",
      "llama-4-maverick-latest"
    ],
    "creatorId": "meta"
  },
  "llama-3.1-8b-instant": {
    "id": "llama-3.1-8b-instant",
    "name": "Llama 3.1 8B",
    "license": "llama-3-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 131072
    },
    "aliases": [
      "llama-3.1-8b"
    ],
    "creatorId": "meta"
  },
  "llama-3.3-70b-versatile": {
    "id": "llama-3.3-70b-versatile",
    "name": "Llama 3.3 70B",
    "license": "llama-3-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 32768
    },
    "aliases": [
      "llama-3.3-70b"
    ],
    "creatorId": "meta"
  },
  "meta-llama/llama-guard-4-12b": {
    "id": "meta-llama/llama-guard-4-12b",
    "name": "LlamaGuard 4 12B",
    "license": "llama-4-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 1024
    },
    "aliases": [
      "llama-guard-4-12b"
    ],
    "creatorId": "meta"
  },
  "meta-llama/llama-4-maverick-17b-128e-instruct": {
    "id": "meta-llama/llama-4-maverick-17b-128e-instruct",
    "name": "Llama 4 Maverick 17B 128E",
    "license": "llama-4-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "aliases": [
      "llama-4-maverick-17b-128e"
    ],
    "creatorId": "meta"
  },
  "meta-llama/llama-4-scout-17b-16e-instruct": {
    "id": "meta-llama/llama-4-scout-17b-16e-instruct",
    "name": "Llama 4 Scout 17B 16E",
    "license": "llama-4-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "img-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "aliases": [
      "llama-4-scout-17b-16e"
    ],
    "creatorId": "meta"
  },
  "meta-llama/llama-prompt-guard-2-22m": {
    "id": "meta-llama/llama-prompt-guard-2-22m",
    "name": "Llama Prompt Guard 2 22M",
    "license": "llama-3-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 512,
      "maxOutput": 512
    },
    "aliases": [
      "llama-prompt-guard-2-22m"
    ],
    "creatorId": "meta"
  },
  "meta-llama/llama-prompt-guard-2-86m": {
    "id": "meta-llama/llama-prompt-guard-2-86m",
    "name": "Llama Prompt Guard 2 86M",
    "license": "llama-3-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 512,
      "maxOutput": 512
    },
    "aliases": [
      "llama-prompt-guard-2-86m"
    ],
    "creatorId": "meta"
  },
  "Microsoft-Decision-1.1": {
    "id": "Microsoft-Decision-1.1",
    "name": "Microsoft Decision 1.1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": 0
    },
    "creatorId": "microsoft"
  },
  "microsoft/Sico-GUI-9B": {
    "id": "microsoft/Sico-GUI-9B",
    "name": "Sico-GUI 9B",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "microsoft"
  },
  "microsoft/Sico-GUI-4B": {
    "id": "microsoft/Sico-GUI-4B",
    "name": "Sico-GUI 4B",
    "extends": "microsoft/Sico-GUI-9B",
    "creatorId": "microsoft"
  },
  "microsoft/Sico-GUI-2B": {
    "id": "microsoft/Sico-GUI-2B",
    "name": "Sico-GUI 2B",
    "extends": "microsoft/Sico-GUI-9B",
    "creatorId": "microsoft"
  },
  "microsoft/Sico-GUI-0.8B": {
    "id": "microsoft/Sico-GUI-0.8B",
    "name": "Sico-GUI 0.8B",
    "extends": "microsoft/Sico-GUI-9B",
    "creatorId": "microsoft"
  },
  "MAI-Transcribe-2.5": {
    "id": "MAI-Transcribe-2.5",
    "name": "MAI Transcribe 2.5",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-03",
    "creatorId": "microsoft"
  },
  "azure-llm-speech": {
    "id": "azure-llm-speech",
    "name": "Azure LLM Speech",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "microsoft"
  },
  "accounts/fireworks/routers/minimax-m3p1-flash-spot": {
    "id": "accounts/fireworks/routers/minimax-m3p1-flash-spot",
    "extends": "MiniMax-M3.1-Flash",
    "overrides": {
      "name": "MiniMax M3.1 Flash Spot on Fireworks"
    },
    "creatorId": "minimax"
  },
  "MiniMax-M4-Highspeed": {
    "id": "MiniMax-M4-Highspeed",
    "extends": "MiniMax-M4",
    "overrides": {
      "name": "MiniMax M4 Highspeed"
    },
    "releasedAt": "2026-12-14",
    "creatorId": "minimax"
  },
  "MiniMax-M4": {
    "id": "MiniMax-M4",
    "name": "MiniMax M4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "creatorId": "minimax"
  },
  "MiniMax-H3-Image": {
    "id": "MiniMax-H3-Image",
    "name": "MiniMax H3 Image",
    "license": "minimax-h3-image-community-license-agreement",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": [
        "1024x1024",
        "2048x2048",
        "4096x4096"
      ]
    },
    "releasedAt": "2026-11-10",
    "creatorId": "minimax"
  },
  "MiniMax-H3-Image-Highspeed": {
    "id": "MiniMax-H3-Image-Highspeed",
    "name": "MiniMax H3 Image Highspeed",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": [
        "1024x1024",
        "2048x2048",
        "4096x4096"
      ]
    },
    "creatorId": "minimax"
  },
  "MiniMax-M3.1-Flash": {
    "id": "MiniMax-M3.1-Flash",
    "name": "MiniMax M3.1 Flash",
    "license": "minimax-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "releasedAt": "2026-10-19",
    "creatorId": "minimax"
  },
  "MiniMax-H3-Max": {
    "id": "MiniMax-H3-Max",
    "name": "MiniMax H3 Max",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "480p",
        "768p"
      ]
    },
    "creatorId": "minimax"
  },
  "MiniMax-H3": {
    "id": "MiniMax-H3",
    "name": "MiniMax H3",
    "license": "minimax-h3-community-license-agreement",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "768p",
        "2k"
      ]
    },
    "releasedAt": "2026-07-31",
    "creatorId": "minimax"
  },
  "MiniMax-H3-Highspeed": {
    "id": "MiniMax-H3-Highspeed",
    "name": "MiniMax H3 Highspeed",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "480p",
        "768p"
      ]
    },
    "creatorId": "minimax"
  },
  "MiniMax-H3-Lite": {
    "id": "MiniMax-H3-Lite",
    "extends": "MiniMax-H3-Highspeed",
    "overrides": {
      "name": "MiniMax H3 Lite"
    },
    "creatorId": "minimax"
  },
  "MiniMax-H3-Max-Turbo": {
    "id": "MiniMax-H3-Max-Turbo",
    "extends": "MiniMax-H3-Highspeed",
    "overrides": {
      "name": "MiniMax H3 Max Turbo"
    },
    "creatorId": "minimax"
  },
  "MiniMax-H3-MG": {
    "id": "MiniMax-H3-MG",
    "extends": "MiniMax-H3-Highspeed",
    "overrides": {
      "name": "MiniMax H3 MG",
      "context": {
        "maxOutput": 1,
        "sizes": [
          "768p",
          "2k"
        ]
      }
    },
    "creatorId": "minimax"
  },
  "MiniMax-H3-NC": {
    "id": "MiniMax-H3-NC",
    "extends": "MiniMax-H3-Highspeed",
    "overrides": {
      "name": "MiniMax H3 NC"
    },
    "creatorId": "minimax"
  },
  "MiniMax-M3": {
    "id": "MiniMax-M3",
    "name": "MiniMax M3",
    "license": "minimax-community",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "releasedAt": "2026-06-01",
    "creatorId": "minimax"
  },
  "MiniMax-M2.7": {
    "id": "MiniMax-M2.7",
    "name": "MiniMax M2.7",
    "license": "minimax-m2.7-noncommercial",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 204800,
      "maxOutput": null
    },
    "releasedAt": "2026-03-18",
    "creatorId": "minimax"
  },
  "MiniMax-M2.7-highspeed": {
    "id": "MiniMax-M2.7-highspeed",
    "extends": "MiniMax-M2.7",
    "overrides": {
      "name": "MiniMax M2.7 Highspeed"
    },
    "releasedAt": "2026-03-18",
    "creatorId": "minimax"
  },
  "MiniMax-M2.5": {
    "id": "MiniMax-M2.5",
    "extends": "MiniMax-M2.7",
    "overrides": {
      "name": "MiniMax M2.5",
      "license": "modified-mit"
    },
    "creatorId": "minimax"
  },
  "MiniMax-M2.5-highspeed": {
    "id": "MiniMax-M2.5-highspeed",
    "extends": "MiniMax-M2.7",
    "overrides": {
      "name": "MiniMax M2.5 Highspeed",
      "license": "modified-mit"
    },
    "creatorId": "minimax"
  },
  "voxtral-mini-transcribe-3-1": {
    "id": "voxtral-mini-transcribe-3-1",
    "extends": "voxtral-mini-transcribe-3-0",
    "overrides": {
      "name": "Voxtral Mini Transcribe 3.1",
      "context": {
        "type": "token",
        "total": 64e3,
        "maxOutput": null
      }
    },
    "releasedAt": "2026-12-21",
    "creatorId": "mistral"
  },
  "voxtral-small-transcribe-3-1": {
    "id": "voxtral-small-transcribe-3-1",
    "extends": "voxtral-small-transcribe-3-0",
    "overrides": {
      "name": "Voxtral Small Transcribe 3.1",
      "context": {
        "type": "token",
        "total": 64e3,
        "maxOutput": null
      }
    },
    "releasedAt": "2026-12-21",
    "creatorId": "mistral"
  },
  "voxtral-mini-transcribe-realtime-3-1": {
    "id": "voxtral-mini-transcribe-realtime-3-1",
    "extends": "voxtral-mini-transcribe-realtime-3-0",
    "overrides": {
      "name": "Voxtral Mini Transcribe Realtime 3.1"
    },
    "releasedAt": "2026-12-21",
    "creatorId": "mistral"
  },
  "voxtral-mini-tts-3-1": {
    "id": "voxtral-mini-tts-3-1",
    "extends": "voxtral-mini-tts-3-0",
    "overrides": {
      "name": "Voxtral Mini TTS 3.1"
    },
    "releasedAt": "2026-12-21",
    "creatorId": "mistral"
  },
  "voxtral-mini-transcribe-3-1:batch": {
    "id": "voxtral-mini-transcribe-3-1:batch",
    "extends": "voxtral-mini-transcribe-3-1",
    "overrides": {
      "name": "Voxtral Mini Transcribe 3.1 Batch"
    },
    "creatorId": "mistral"
  },
  "voxtral-small-transcribe-3-1:batch": {
    "id": "voxtral-small-transcribe-3-1:batch",
    "extends": "voxtral-small-transcribe-3-1",
    "overrides": {
      "name": "Voxtral Small Transcribe 3.1 Batch"
    },
    "creatorId": "mistral"
  },
  "mistral-5-nano": {
    "id": "mistral-5-nano",
    "name": "Mistral 5 Nano",
    "license": "mistral-5-ecosystem-open-weight-license",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "fn-out",
      "json-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 262144
    },
    "aliases": [
      "mistral-5-0-nano",
      "mistralai/NemoChonk-Nano-95B-A7B-Preview"
    ],
    "releasedAt": "2026-12-17",
    "creatorId": "mistral"
  },
  "mistral-5-flash": {
    "id": "mistral-5-flash",
    "name": "Mistral 5 Flash",
    "license": "mistral-5-ecosystem-open-weight-license",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "fn-out",
      "json-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 262144
    },
    "aliases": [
      "mistral-5-0-flash",
      "mistralai/NemoChonk-Flash-422B-A24B-Preview"
    ],
    "releasedAt": "2026-12-17",
    "creatorId": "mistral"
  },
  "mistralai/Mistral-Multimodal-Embed-1B": {
    "id": "mistralai/Mistral-Multimodal-Embed-1B",
    "name": "Mistral Multimodal Embed 1B (Clipstral)",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": null,
      "dimensions": 1024,
      "normalized": true
    },
    "creatorId": "mistral"
  },
  "voxtral-mini-transcribe-3-0": {
    "id": "voxtral-mini-transcribe-3-0",
    "name": "Voxtral Mini Transcribe 3",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3,
      "maxOutput": null
    },
    "releasedAt": "2026-10-20",
    "creatorId": "mistral"
  },
  "voxtral-small-transcribe-3-0": {
    "id": "voxtral-small-transcribe-3-0",
    "extends": "voxtral-mini-transcribe-3-0",
    "overrides": {
      "name": "Voxtral Small Transcribe 3"
    },
    "releasedAt": "2026-10-20",
    "creatorId": "mistral"
  },
  "voxtral-mini-transcribe-realtime-3-0": {
    "id": "voxtral-mini-transcribe-realtime-3-0",
    "name": "Voxtral Mini Transcribe Realtime 3",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-10-20",
    "creatorId": "mistral"
  },
  "voxtral-mini-tts-3-0": {
    "id": "voxtral-mini-tts-3-0",
    "name": "Voxtral TTS 3",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-10-20",
    "creatorId": "mistral"
  },
  "mistral-large-4": {
    "id": "mistral-large-4",
    "name": "Mistral Large 4",
    "license": "mistral-ecosystem",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "releasedAt": "2026-10-06",
    "aliases": [
      "mistral-large-4-0"
    ],
    "creatorId": "mistral"
  },
  "mistral-ocr-4-1": {
    "id": "mistral-ocr-4-1",
    "name": "Mistral OCR 4.1",
    "license": "proprietary",
    "capabilities": [
      "img-in",
      "txt-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "aliases": [
      "mistral-ocr-4",
      "mistral-ocr-latest"
    ],
    "releasedAt": "2026-07-16",
    "creatorId": "mistral"
  },
  "mistral-ocr-4-0": {
    "id": "mistral-ocr-4-0",
    "name": "Mistral OCR 4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-06-23",
    "creatorId": "mistral"
  },
  "mistral-medium-3-5": {
    "id": "mistral-medium-3-5",
    "name": "Mistral Medium 3.5",
    "license": "modified-mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": null
    },
    "releasedAt": "2026-04-28",
    "creatorId": "mistral"
  },
  "mistral-small-2603": {
    "id": "mistral-small-2603",
    "name": "Mistral Small 4",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": null
    },
    "releasedAt": "2026-03-16",
    "creatorId": "mistral"
  },
  "mistral-large-2512": {
    "id": "mistral-large-2512",
    "name": "Mistral Large 3",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": null
    },
    "releasedAt": "2025-12-02",
    "creatorId": "mistral"
  },
  "ministral-14b-2512": {
    "id": "ministral-14b-2512",
    "name": "Ministral 3 14B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": null
    },
    "releasedAt": "2025-12-02",
    "creatorId": "mistral"
  },
  "ministral-8b-2512": {
    "id": "ministral-8b-2512",
    "extends": "ministral-14b-2512",
    "overrides": {
      "name": "Ministral 3 8B"
    },
    "releasedAt": "2025-12-02",
    "creatorId": "mistral"
  },
  "ministral-3b-2512": {
    "id": "ministral-3b-2512",
    "extends": "ministral-14b-2512",
    "overrides": {
      "name": "Ministral 3 3B"
    },
    "releasedAt": "2025-12-02",
    "creatorId": "mistral"
  },
  "voxtral-mini-transcribe-realtime-2602": {
    "id": "voxtral-mini-transcribe-realtime-2602",
    "name": "Voxtral Mini Transcribe Realtime",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-02-04",
    "creatorId": "mistral"
  },
  "voxtral-mini-tts-2603": {
    "id": "voxtral-mini-tts-2603",
    "name": "Voxtral TTS",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-03-23",
    "creatorId": "mistral"
  },
  "mistral-medium-3-2025-05-07": {
    "id": "mistral-medium-3-2025-05-07",
    "name": "Mistral Medium 3",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "aliases": [
      "mistral-medium-3",
      "mistral-medium-2025"
    ],
    "creatorId": "mistral"
  },
  "drex-max-v2.5": {
    "id": "drex-max-v2.5",
    "extends": "drex-max-v2",
    "overrides": {
      "name": "Drex Max v2.5"
    },
    "releasedAt": "2026-12-24",
    "aliases": [
      "drex-latest",
      "nacedm-latest"
    ],
    "creatorId": "nace-ai"
  },
  "drex-max-v2": {
    "id": "drex-max-v2",
    "name": "Drex Max v2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "releasedAt": "2026-12-11",
    "creatorId": "nace-ai"
  },
  "neuphonic/neutts-mini-1": {
    "id": "neuphonic/neutts-mini-1",
    "name": "NeuTTS Mini 1",
    "license": "neutts-open-1.1",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "neuphonic"
  },
  "blitz-1": {
    "id": "blitz-1",
    "name": "Nipux Blitz-1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-12-28",
    "creatorId": "nipux"
  },
  "nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16": {
    "id": "nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16",
    "name": "NVIDIA Nemotron Labs Dory2.0 4B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "aliases": [
      "nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4",
      "nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF"
    ],
    "creatorId": "nvidia"
  },
  "nvidia/Nemotron-Labs-Cascade-3-30B-A3B": {
    "id": "nvidia/Nemotron-Labs-Cascade-3-30B-A3B",
    "name": "Nemotron-Labs Cascade-3 30B A3B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-12-18",
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3.5-decision-8b": {
    "id": "nvidia/nemotron-3.5-decision-8b",
    "name": "NVIDIA Nemotron 3.5 Decision 8B",
    "license": "openmdw-1.1",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 0
    },
    "releasedAt": "2026-12-15",
    "creatorId": "nvidia"
  },
  "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16": {
    "id": "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16",
    "extends": "nvidia/nemotron-3.5-decision-8b",
    "overrides": {
      "name": "NVIDIA Nemotron 3.5 Decision 8B BF16"
    },
    "creatorId": "nvidia"
  },
  "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4": {
    "id": "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4",
    "extends": "nvidia/nemotron-3.5-decision-8b",
    "overrides": {
      "name": "NVIDIA Nemotron 3.5 Decision 8B NVFP4"
    },
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3.5-decision-8b:free": {
    "id": "nvidia/nemotron-3.5-decision-8b:free",
    "extends": "nvidia/nemotron-3.5-decision-8b",
    "overrides": {
      "name": "NVIDIA Nemotron 3.5 Decision 8B Free"
    },
    "creatorId": "nvidia"
  },
  "nvidia/Nemotron-Labs-Agent-Context-Aware-Rerank-4B": {
    "id": "nvidia/Nemotron-Labs-Agent-Context-Aware-Rerank-4B",
    "name": "Nemotron Labs Agent Context-Aware Rerank 4B",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": 0
    },
    "creatorId": "nvidia"
  },
  "nvidia/NVIDIA-Nemotron-3.5-Bolt-E2B-BF16": {
    "id": "nvidia/NVIDIA-Nemotron-3.5-Bolt-E2B-BF16",
    "name": "NVIDIA Nemotron 3.5 Bolt E2B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 65536
    },
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3.5-rerank-1b": {
    "id": "nvidia/nemotron-3.5-rerank-1b",
    "name": "NVIDIA Nemotron 3.5 Rerank 1B",
    "license": "openmdw-1.1",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 10240,
      "maxOutput": 0
    },
    "creatorId": "nvidia"
  },
  "nvidia/Nemotron-Labs-Image-30B-A3B": {
    "id": "nvidia/Nemotron-Labs-Image-30B-A3B",
    "name": "Nemotron Labs Image 30B A3B",
    "license": "nvidia-license",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1024x1024",
        "1184x880",
        "1248x832",
        "880x1184"
      ]
    },
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3.5-super-vl-120b-a12b": {
    "id": "nvidia/nemotron-3.5-super-vl-120b-a12b",
    "name": "NVIDIA Nemotron 3.5 Super VL",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "nvidia"
  },
  "nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB": {
    "id": "nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB",
    "name": "NVIDIA Nemotron 3.5 Bolt 74B A9B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "nvidia"
  },
  "nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16": {
    "id": "nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16",
    "name": "NVIDIA Nemotron Labs Dory 1.0 4B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3.5-lightning-30b-a3b": {
    "id": "nvidia/nemotron-3.5-lightning-30b-a3b",
    "name": "NVIDIA Nemotron 3.5 Lightning 30B A3B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-08-11",
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3-ultra-550b-a55b": {
    "id": "nvidia/nemotron-3-ultra-550b-a55b",
    "name": "NVIDIA Nemotron 3 Ultra 550B A55B",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-06-04",
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3-super-120b-a12b": {
    "id": "nvidia/nemotron-3-super-120b-a12b",
    "extends": "nvidia/nemotron-3-ultra-550b-a55b",
    "overrides": {
      "name": "NVIDIA Nemotron 3 Super 120B A12B",
      "license": "nvidia-nemotron-open-model"
    },
    "releasedAt": "2026-03-11",
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3-nano-30b-a3b": {
    "id": "nvidia/nemotron-3-nano-30b-a3b",
    "extends": "nvidia/nemotron-3-super-120b-a12b",
    "overrides": {
      "name": "NVIDIA Nemotron 3 Nano 30B A3B"
    },
    "releasedAt": "2025-12-15",
    "creatorId": "nvidia"
  },
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning": {
    "id": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    "name": "NVIDIA Nemotron 3 Nano Omni 30B A3B Reasoning",
    "license": "nvidia-open-model",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-04-28",
    "creatorId": "nvidia"
  },
  "gpt-live-1.2": {
    "id": "gpt-live-1.2",
    "extends": "gpt-live-1",
    "overrides": {
      "name": "GPT-Live 1.2",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "audio-in",
        "audio-out",
        "video-in",
        "fn-out"
      ]
    },
    "releasedAt": "2026-12-18",
    "creatorId": "openai"
  },
  "gpt-6.3-astra": {
    "id": "gpt-6.3-astra",
    "extends": "gpt-6.2-astra",
    "overrides": {
      "name": "GPT-6.3 Astra",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "img-in",
        "audio-in",
        "json-out",
        "fn-out",
        "reason"
      ]
    },
    "releasedAt": "2026-12-11",
    "creatorId": "openai"
  },
  "gpt-6.3-astra:batch": {
    "id": "gpt-6.3-astra:batch",
    "extends": "gpt-6.3-astra",
    "overrides": {
      "name": "GPT-6.3 Astra Batch"
    },
    "creatorId": "openai"
  },
  "gpt-6.3-astra-fast": {
    "id": "gpt-6.3-astra-fast",
    "extends": "gpt-6.3-astra",
    "overrides": {
      "name": "GPT-6.3 Astra Fast",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "img-in",
        "json-out",
        "fn-out",
        "reason"
      ]
    },
    "creatorId": "openai"
  },
  "gpt-6.3-astra-healthcare": {
    "id": "gpt-6.3-astra-healthcare",
    "extends": "gpt-6.3-astra",
    "overrides": {
      "name": "GPT-6.3 Astra Healthcare"
    },
    "releasedAt": "2026-12-11",
    "creatorId": "openai"
  },
  "gpt-6.1-terra-healthcare": {
    "id": "gpt-6.1-terra-healthcare",
    "extends": "gpt-6.1-terra",
    "overrides": {
      "name": "GPT-6.1 Terra Healthcare"
    },
    "releasedAt": "2026-12-11",
    "creatorId": "openai"
  },
  "gpt-6-luna-healthcare": {
    "id": "gpt-6-luna-healthcare",
    "extends": "gpt-6-luna",
    "overrides": {
      "name": "GPT-6 Luna Healthcare"
    },
    "releasedAt": "2026-12-11",
    "creatorId": "openai"
  },
  "gpt-6.2-astra-healthcare": {
    "id": "gpt-6.2-astra-healthcare",
    "extends": "gpt-6.2-astra",
    "overrides": {
      "name": "GPT-6.2 Astra Healthcare"
    },
    "releasedAt": "2026-11-24",
    "creatorId": "openai"
  },
  "gpt-6.2-sol-healthcare": {
    "id": "gpt-6.2-sol-healthcare",
    "extends": "gpt-6.2-sol",
    "overrides": {
      "name": "GPT-6.2 Sol Healthcare"
    },
    "releasedAt": "2026-11-24",
    "creatorId": "openai"
  },
  "gpt-6-astra-healthcare": {
    "id": "gpt-6-astra-healthcare",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6 Astra Healthcare"
    },
    "releasedAt": "2026-11-24",
    "creatorId": "openai"
  },
  "gpt-6.1-sol-healthcare": {
    "id": "gpt-6.1-sol-healthcare",
    "extends": "gpt-6.1-sol",
    "overrides": {
      "name": "GPT-6.1 Sol Healthcare"
    },
    "releasedAt": "2026-11-24",
    "creatorId": "openai"
  },
  "gpt-live-1.1": {
    "id": "gpt-live-1.1",
    "extends": "gpt-live-1",
    "overrides": {
      "name": "GPT-Live-1.1"
    },
    "releasedAt": "2026-11-19",
    "creatorId": "openai"
  },
  "gpt-6.2-astra": {
    "id": "gpt-6.2-astra",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6.2 Astra"
    },
    "releasedAt": "2026-11-17",
    "creatorId": "openai"
  },
  "gpt-6.2-sol": {
    "id": "gpt-6.2-sol",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6.2 Sol"
    },
    "releasedAt": "2026-11-17",
    "creatorId": "openai"
  },
  "gpt-6-cyber": {
    "id": "gpt-6-cyber",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6-Cyber"
    },
    "releasedAt": "2026-11-05",
    "creatorId": "openai"
  },
  "gpt-image-2.6-sunburst": {
    "id": "gpt-image-2.6-sunburst",
    "extends": "gpt-image-2.5-sunburst",
    "overrides": {
      "name": "GPT Image 2.6 Sunburst"
    },
    "releasedAt": "2026-11-04",
    "creatorId": "openai"
  },
  "gpt-image-2.6-flare": {
    "id": "gpt-image-2.6-flare",
    "extends": "gpt-image-2.6-sunburst",
    "overrides": {
      "name": "GPT Image 2.6 Flare"
    },
    "releasedAt": "2026-11-04",
    "creatorId": "openai"
  },
  "chat-latest": {
    "id": "chat-latest",
    "name": "Chat Latest",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 128e3
    },
    "creatorId": "openai"
  },
  "gpt-6.1-terra": {
    "id": "gpt-6.1-terra",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6.1 Terra"
    },
    "releasedAt": "2026-10-26",
    "creatorId": "openai"
  },
  "gpt-6.1-sol": {
    "id": "gpt-6.1-sol",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6.1 Sol"
    },
    "releasedAt": "2026-09-29",
    "creatorId": "openai"
  },
  "gpt-6-sol": {
    "id": "gpt-6-sol",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6 Sol"
    },
    "releasedAt": "2026-09-22",
    "creatorId": "openai"
  },
  "gpt-6-luna": {
    "id": "gpt-6-luna",
    "extends": "gpt-6-astra",
    "overrides": {
      "name": "GPT-6 Luna"
    },
    "releasedAt": "2026-09-22",
    "creatorId": "openai"
  },
  "gpt-live-1": {
    "id": "gpt-live-1",
    "name": "GPT-Live 1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-09-10",
    "creatorId": "openai"
  },
  "gpt-6-astra": {
    "id": "gpt-6-astra",
    "name": "GPT-6 Astra",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 105e4,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-09-03",
    "creatorId": "openai"
  },
  "gpt-image-2.5-sunburst": {
    "id": "gpt-image-2.5-sunburst",
    "name": "GPT Image 2.5 Sunburst",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": [
        "1024x1024",
        "1536x1024",
        "1024x1536"
      ],
      "qualities": [
        "low",
        "medium",
        "high",
        "xhigh",
        "max",
        "auto"
      ]
    },
    "aliases": [
      "gpt-image-2.5-sunburst-2026-09-08"
    ],
    "releasedAt": "2026-09-08",
    "creatorId": "openai"
  },
  "gpt-image-2.5-flare": {
    "id": "gpt-image-2.5-flare",
    "extends": "gpt-image-2.5-sunburst",
    "overrides": {
      "name": "GPT Image 2.5 Flare",
      "aliases": [
        "gpt-image-2.5-flare-2026-09-08"
      ]
    },
    "releasedAt": "2026-09-08",
    "creatorId": "openai"
  },
  "gpt-5.6-cyber": {
    "id": "gpt-5.6-cyber",
    "name": "GPT-5.6 Cyber",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 128e3
    },
    "aliases": [
      "daybreak-red-latest"
    ],
    "releasedAt": "2026-08-07",
    "creatorId": "openai"
  },
  "gpt-5.6-sol": {
    "id": "gpt-5.6-sol",
    "name": "GPT-5.6 Sol",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 105e4,
      "maxOutput": 128e3
    },
    "aliases": [
      "gpt-5.6",
      "daybreak-blue-latest"
    ],
    "releasedAt": "2026-06-26",
    "creatorId": "openai"
  },
  "gpt-5.6-terra": {
    "id": "gpt-5.6-terra",
    "extends": "gpt-5.6-sol",
    "overrides": {
      "name": "GPT-5.6 Terra"
    },
    "releasedAt": "2026-06-26",
    "creatorId": "openai"
  },
  "gpt-5.6-luna": {
    "id": "gpt-5.6-luna",
    "extends": "gpt-5.6-sol",
    "overrides": {
      "name": "GPT-5.6 Luna"
    },
    "releasedAt": "2026-06-26",
    "creatorId": "openai"
  },
  "gpt-5.5": {
    "id": "gpt-5.5",
    "name": "GPT-5.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 105e4,
      "maxOutput": 128e3
    },
    "aliases": [
      "gpt-5.5-2026-04-23"
    ],
    "releasedAt": "2026-04-23",
    "creatorId": "openai"
  },
  "gpt-5.5-pro": {
    "id": "gpt-5.5-pro",
    "extends": "gpt-5.5",
    "overrides": {
      "name": "GPT-5.5 Pro",
      "aliases": [
        "gpt-5.5-pro-2026-04-23"
      ]
    },
    "releasedAt": "2026-04-23",
    "creatorId": "openai"
  },
  "gpt-5.3-codex": {
    "id": "gpt-5.3-codex",
    "name": "GPT-5.3-Codex",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-02-05",
    "creatorId": "openai"
  },
  "gpt-5": {
    "id": "gpt-5",
    "name": "GPT-5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 65536
    },
    "aliases": [
      "gpt-5-2025-08-07",
      "gpt-5-latest"
    ],
    "creatorId": "openai"
  },
  "gpt-5.1": {
    "id": "gpt-5.1",
    "name": "GPT-5.1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 6e5,
      "maxOutput": 131072
    },
    "aliases": [
      "gpt-5.1-latest",
      "gpt-5.1-2025-11-01"
    ],
    "creatorId": "openai"
  },
  "gpt-5.2": {
    "id": "gpt-5.2",
    "extends": "gpt-5.1",
    "overrides": {
      "name": "GPT-5.2",
      "aliases": [
        "gpt-5.2-latest",
        "gpt-5.2-chat-latest"
      ]
    },
    "creatorId": "openai"
  },
  "gpt-5.2-pro": {
    "id": "gpt-5.2-pro",
    "name": "GPT-5.2 Pro",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 128e3
    },
    "aliases": [
      "gpt-5.2-pro-2025-12-11"
    ],
    "creatorId": "openai"
  },
  "gpt-5-pro": {
    "id": "gpt-5-pro",
    "name": "GPT-5 Pro",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 272e3
    },
    "aliases": [
      "gpt-5-pro-2025-10-06"
    ],
    "creatorId": "openai"
  },
  "gpt-5.4": {
    "id": "gpt-5.4",
    "name": "GPT-5.4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 105e4,
      "maxOutput": 128e3
    },
    "aliases": [
      "gpt-5.4-2026-03-05"
    ],
    "creatorId": "openai"
  },
  "gpt-5.4-pro": {
    "id": "gpt-5.4-pro",
    "name": "GPT-5.4 Pro",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 105e4,
      "maxOutput": 128e3
    },
    "aliases": [
      "gpt-5.4-pro-2026-03-05"
    ],
    "creatorId": "openai"
  },
  "gpt-5.4-mini": {
    "id": "gpt-5.4-mini",
    "extends": "gpt-5.4",
    "overrides": {
      "name": "GPT-5.4 Mini",
      "context": {
        "type": "token",
        "total": 4e5,
        "maxOutput": 128e3
      },
      "aliases": [
        "gpt-5.4-mini-2026-03-17"
      ]
    },
    "creatorId": "openai"
  },
  "gpt-5.4-nano": {
    "id": "gpt-5.4-nano",
    "extends": "gpt-5.4",
    "overrides": {
      "name": "GPT-5.4 Nano",
      "context": {
        "type": "token",
        "total": 4e5,
        "maxOutput": 128e3
      },
      "aliases": [
        "gpt-5.4-nano-2026-03-17"
      ]
    },
    "creatorId": "openai"
  },
  "gpt-5-nano": {
    "id": "gpt-5-nano",
    "name": "GPT-5 Nano",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 16384
    },
    "aliases": [
      "gpt-5-nano-latest"
    ],
    "creatorId": "openai"
  },
  "gpt-5-mini": {
    "id": "gpt-5-mini",
    "name": "GPT-5 Mini",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 4e5,
      "maxOutput": 128e3
    },
    "aliases": [
      "gpt-5-mini-latest"
    ],
    "creatorId": "openai"
  },
  "gpt-oss-120b": {
    "id": "gpt-oss-120b",
    "name": "GPT OSS 120B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "creatorId": "openai"
  },
  "gpt-oss-20b": {
    "id": "gpt-oss-20b",
    "name": "GPT OSS 20B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "creatorId": "openai"
  },
  "gpt-transcribe": {
    "id": "gpt-transcribe",
    "name": "GPT Transcribe",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out",
      "audio-in"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-07-28",
    "creatorId": "openai"
  },
  "gpt-live-transcribe": {
    "id": "gpt-live-transcribe",
    "extends": "gpt-transcribe",
    "overrides": {
      "name": "GPT Live Transcribe"
    },
    "releasedAt": "2026-07-28",
    "creatorId": "openai"
  },
  "whisper-1": {
    "id": "whisper-1",
    "name": "Whisper",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "openai"
  },
  "tts-1": {
    "id": "tts-1",
    "name": "TTS-1",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "openai"
  },
  "tts-1-hd": {
    "id": "tts-1-hd",
    "extends": "tts-1",
    "overrides": {
      "name": "TTS-1 HD"
    },
    "creatorId": "openai"
  },
  "gpt-realtime-1.5": {
    "id": "gpt-realtime-1.5",
    "name": "GPT Realtime 1.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3,
      "maxOutput": 4096
    },
    "creatorId": "openai"
  },
  "gpt-realtime-2": {
    "id": "gpt-realtime-2",
    "name": "GPT Realtime 2",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 32e3
    },
    "creatorId": "openai"
  },
  "gpt-realtime-2.1": {
    "id": "gpt-realtime-2.1",
    "extends": "gpt-realtime-2",
    "overrides": {
      "name": "GPT Realtime 2.1"
    },
    "creatorId": "openai"
  },
  "gpt-realtime-2.1-mini": {
    "id": "gpt-realtime-2.1-mini",
    "extends": "gpt-realtime-2.1",
    "overrides": {
      "name": "GPT Realtime 2.1 Mini"
    },
    "creatorId": "openai"
  },
  "gpt-realtime-mini": {
    "id": "gpt-realtime-mini",
    "name": "GPT Realtime Mini",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3,
      "maxOutput": 4096
    },
    "aliases": [
      "gpt-realtime-mini-2025-12-15"
    ],
    "creatorId": "openai"
  },
  "gpt-realtime-translate": {
    "id": "gpt-realtime-translate",
    "name": "GPT Realtime Translate",
    "license": "proprietary",
    "capabilities": [
      "txt-out",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "token",
      "total": 16e3,
      "maxOutput": 2e3
    },
    "creatorId": "openai"
  },
  "gpt-realtime-whisper": {
    "id": "gpt-realtime-whisper",
    "name": "GPT Realtime Whisper",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": 16e3,
      "maxOutput": 2e3
    },
    "creatorId": "openai"
  },
  "gpt-audio-1.5": {
    "id": "gpt-audio-1.5",
    "name": "GPT Audio 1.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 16384
    },
    "creatorId": "openai"
  },
  "text-embedding-ada-002": {
    "id": "text-embedding-ada-002",
    "name": "Text Embedding Ada 002",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8191,
      "unit": "tokens",
      "dimensions": 1536,
      "embeddingType": "text",
      "normalized": true
    },
    "creatorId": "openai"
  },
  "text-embedding-3-small": {
    "id": "text-embedding-3-small",
    "name": "Text Embedding 3 Small",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8191,
      "unit": "tokens",
      "dimensions": 1536,
      "embeddingType": "text",
      "normalized": true
    },
    "creatorId": "openai"
  },
  "text-embedding-3-large": {
    "id": "text-embedding-3-large",
    "name": "Text Embedding 3 Large",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 8191,
      "unit": "tokens",
      "dimensions": 3072,
      "embeddingType": "text",
      "normalized": true
    },
    "creatorId": "openai"
  },
  "o4-mini": {
    "id": "o4-mini",
    "name": "OpenAI o4 Mini",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 1e5
    },
    "creatorId": "openai"
  },
  "o4-mini-2025-04-16": {
    "id": "o4-mini-2025-04-16",
    "name": "OpenAI o4 Mini",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 1e5
    },
    "aliases": [],
    "creatorId": "openai"
  },
  "computer-use-preview-2025-03-11": {
    "id": "computer-use-preview-2025-03-11",
    "name": "Computer Use Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 128e3,
      "maxOutput": 16384
    },
    "aliases": [
      "computer-use-preview"
    ],
    "creatorId": "openai"
  },
  "gpt-image-1": {
    "id": "gpt-image-1",
    "name": "GPT Image 1",
    "license": "proprietary",
    "capabilities": [
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1024x1024",
        "1792x1024",
        "1024x1792"
      ],
      "qualities": [
        "standard",
        "hd"
      ]
    },
    "creatorId": "openai"
  },
  "gpt-image-1.5": {
    "id": "gpt-image-1.5",
    "name": "GPT Image 1.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "txt-out",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1024x1024",
        "1024x1536",
        "1536x1024"
      ],
      "qualities": [
        "low",
        "medium",
        "high"
      ]
    },
    "aliases": [
      "gpt-image-1.5-2025-12-16"
    ],
    "creatorId": "openai"
  },
  "gpt-image-2": {
    "id": "gpt-image-2",
    "name": "GPT Image 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "1024x1024",
        "1024x1536",
        "1536x1024"
      ],
      "qualities": [
        "low",
        "medium",
        "high"
      ]
    },
    "aliases": [
      "gpt-image-2-2026-04-21"
    ],
    "releasedAt": "2026-04-21",
    "creatorId": "openai"
  },
  "gpt-image-1-mini": {
    "id": "gpt-image-1-mini",
    "extends": "gpt-image-1.5",
    "overrides": {
      "name": "GPT Image 1 Mini"
    },
    "creatorId": "openai"
  },
  "omni-moderation-2024-09-26": {
    "id": "omni-moderation-2024-09-26",
    "name": "Omni Moderation",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 32e3
    },
    "aliases": [
      "omni-moderation-latest"
    ],
    "creatorId": "openai"
  },
  "MiniCPM-o-5.5": {
    "id": "MiniCPM-o-5.5",
    "name": "MiniCPM-o 5.5",
    "license": "apache-2.0",
    "aliases": [
      "openbmb/MiniCPM-o-5_5",
      "openbmb/MiniCPM-o-5_5-gguf",
      "openbmb/MiniCPM-o-5_5-AWQ",
      "openbmb/MiniCPM-o-5_5-GPTQ"
    ],
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "audio-in",
      "txt-out",
      "audio-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-12-23",
    "creatorId": "openbmb"
  },
  "MiniCPM5-15B-A2.5B": {
    "id": "MiniCPM5-15B-A2.5B",
    "name": "MiniCPM5-15B-A2.5B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": null
    },
    "releasedAt": "2026-12-03",
    "creatorId": "openbmb"
  },
  "openbmb/MiniCPM5-2B": {
    "id": "openbmb/MiniCPM5-2B",
    "name": "MiniCPM5-2B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "openbmb"
  },
  "Parakeet-Inc/kanaria": {
    "id": "Parakeet-Inc/kanaria",
    "name": "Kanaria v1.0",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "languages": [
      "ja"
    ],
    "creatorId": "parakeet"
  },
  "odesa-1-pro": {
    "id": "odesa-1-pro",
    "name": "Odesa-1 Pro",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 3600,
      "maxOutput": null
    },
    "creatorId": "patientdesk"
  },
  "odesa-1-fast": {
    "id": "odesa-1-fast",
    "name": "Odesa-1 Fast",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 3600,
      "maxOutput": null
    },
    "creatorId": "patientdesk"
  },
  "odesa-1-mini": {
    "id": "odesa-1-mini",
    "name": "Odesa-1 Mini",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": 3600,
      "maxOutput": null
    },
    "creatorId": "patientdesk"
  },
  "guardian-1-decider": {
    "id": "guardian-1-decider",
    "name": "Guardian 1 Decider",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "aliases": [
      "guardian-decider-latest",
      "perplexity/guardian-1-decider",
      "perplexity/guardian-decider-latest"
    ],
    "releasedAt": "2026-12-16",
    "creatorId": "perplexity"
  },
  "perplexity/hydra-1-flash": {
    "id": "perplexity/hydra-1-flash",
    "name": "Perplexity Hydra 1 Flash",
    "license": "mit",
    "aliases": [
      "perplexity-ai/hydra-1-flash"
    ],
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 32768
    },
    "releasedAt": "2026-12-16",
    "creatorId": "perplexity"
  },
  "pplx-decider-v1.3": {
    "id": "pplx-decider-v1.3",
    "name": "Perplexity Decider v1.3",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-12",
    "creatorId": "perplexity"
  },
  "pplx-decider-flash-v1.3": {
    "id": "pplx-decider-flash-v1.3",
    "name": "Perplexity Decider Flash v1.3",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "releasedAt": "2026-11-12",
    "creatorId": "perplexity"
  },
  "perplexity-ai/pplx-embed-v2-context-9b": {
    "id": "perplexity-ai/pplx-embed-v2-context-9b",
    "name": "Perplexity Embed V2 Context 9B",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": null,
      "dimensions": 2048,
      "embeddingType": "multimodal",
      "normalized": false
    },
    "creatorId": "perplexity"
  },
  "perplexity-ai/pplx-embed-v2-context-0.6b": {
    "id": "perplexity-ai/pplx-embed-v2-context-0.6b",
    "name": "Perplexity Embed V2 Context 0.6B",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "img-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": null,
      "dimensions": 1024,
      "embeddingType": "multimodal",
      "normalized": false
    },
    "creatorId": "perplexity"
  },
  "PrimeIntellect/INTELLECT-4": {
    "id": "PrimeIntellect/INTELLECT-4",
    "name": "INTELLECT-4",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 131072
    },
    "releasedAt": "2026-12-18",
    "creatorId": "prime-intellect"
  },
  "PrimeIntellect/INTELLECT-4-free": {
    "id": "PrimeIntellect/INTELLECT-4-free",
    "extends": "PrimeIntellect/INTELLECT-4",
    "overrides": {
      "name": "INTELLECT-4 Free"
    },
    "creatorId": "prime-intellect"
  },
  "prism-ml/Ternary-Bonsai-2.5-27B-GGUF": {
    "id": "prism-ml/Ternary-Bonsai-2.5-27B-GGUF",
    "name": "Ternary Bonsai 2.5 27B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "prismml"
  },
  "pulse-ai/Caspian-OCR-Mini": {
    "id": "pulse-ai/Caspian-OCR-Mini",
    "name": "Caspian OCR Mini",
    "license": "pulse-open-weights-1.2",
    "capabilities": [
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "pulse"
  },
  "qwen-audio-4-live": {
    "id": "qwen-audio-4-live",
    "name": "Qwen Audio 4 Live",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-30",
    "creatorId": "qwen"
  },
  "qwen-audio-4-tts": {
    "id": "qwen-audio-4-tts",
    "name": "Qwen Audio 4 TTS",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-30",
    "creatorId": "qwen"
  },
  "qwen-audio-4-asr": {
    "id": "qwen-audio-4-asr",
    "name": "Qwen Audio 4 ASR",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-30",
    "creatorId": "qwen"
  },
  "qwen-audio-4-asr-streaming": {
    "id": "qwen-audio-4-asr-streaming",
    "name": "Qwen Audio 4 ASR Streaming",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-30",
    "creatorId": "qwen"
  },
  "qwen-image-3.5": {
    "id": "qwen-image-3.5",
    "name": "Qwen-Image 3.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 6,
      "sizes": []
    },
    "releasedAt": "2026-12-30",
    "creatorId": "qwen"
  },
  "alibaba/qwen-image-3.5/text-to-image": {
    "id": "alibaba/qwen-image-3.5/text-to-image",
    "extends": "qwen-image-3.5",
    "overrides": {
      "name": "Qwen-Image 3.5 Text to Image on fal",
      "capabilities": [
        "txt-in",
        "img-out"
      ]
    },
    "creatorId": "qwen"
  },
  "qwen3.7-text-embedding": {
    "id": "qwen3.7-text-embedding",
    "name": "Qwen3.7 Text Embedding",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": 128e3,
      "unit": "token",
      "dimensions": 1024,
      "embeddingType": "text"
    },
    "releasedAt": "2026-07-31",
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-understanding": {
    "id": "qwen-audio-3.1-understanding",
    "name": "Qwen Audio 3.1 Understanding",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 65536
    },
    "releasedAt": "2026-12-08",
    "creatorId": "qwen"
  },
  "qwen-image-3.0-pro": {
    "id": "qwen-image-3.0-pro",
    "name": "Qwen-Image 3.0 Pro",
    "extends": "qwen-image-3.0",
    "releasedAt": "2026-08-06",
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-asr-flash": {
    "id": "qwen-audio-3.1-asr-flash",
    "name": "Qwen Audio 3.1 ASR Flash",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-asr-flash-filetrans": {
    "id": "qwen-audio-3.1-asr-flash-filetrans",
    "name": "Qwen Audio 3.1 ASR Flash Filetrans",
    "extends": "qwen-audio-3.1-asr-flash",
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-tts-next": {
    "id": "qwen-audio-3.1-tts-next",
    "name": "Qwen Audio 3.1 TTS Next",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "video-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "qwen-image-3.0": {
    "id": "qwen-image-3.0",
    "name": "Qwen-Image 3.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out",
      "reason"
    ],
    "context": {
      "maxOutput": 6,
      "sizes": []
    },
    "releasedAt": "2026-08-04",
    "creatorId": "qwen"
  },
  "qwen4-35b-a3b": {
    "id": "qwen4-35b-a3b",
    "name": "Qwen4 35B A3B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "json-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 262144
    },
    "releasedAt": "2026-12-04",
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-tts-plus": {
    "id": "qwen-audio-3.1-tts-plus",
    "name": "Qwen Audio 3.1 TTS Plus",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-10-21",
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-tts-flash": {
    "id": "qwen-audio-3.1-tts-flash",
    "name": "Qwen Audio 3.1 TTS Flash",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-10-12",
    "creatorId": "qwen"
  },
  "goodwin71/Qwen-Audio-Jev-Base": {
    "id": "goodwin71/Qwen-Audio-Jev-Base",
    "name": "Qwen Audio Jev Base",
    "license": "cc-by-nc-sa-4.0",
    "capabilities": [
      "txt-in",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "qwen"
  },
  "goodwin71/Qwen-Audio-Jev-Tiny": {
    "id": "goodwin71/Qwen-Audio-Jev-Tiny",
    "name": "Qwen Audio Jev Tiny",
    "license": "cc-by-nc-sa-4.0",
    "capabilities": [
      "txt-in",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "qwen"
  },
  "qwen4-max": {
    "id": "qwen4-max",
    "name": "Qwen 4 Max",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "json-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 262144
    },
    "releasedAt": "2026-11-16",
    "creatorId": "qwen"
  },
  "qwen4-max-preview": {
    "id": "qwen4-max-preview",
    "name": "Qwen 4 Max Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "json-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 393216
    },
    "releasedAt": "2026-11-11",
    "creatorId": "qwen"
  },
  "Qwen/Qwen3.6-35B-A3B": {
    "id": "Qwen/Qwen3.6-35B-A3B",
    "name": "Qwen3.6 35B A3B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "qwen3.8-omni-flash": {
    "id": "qwen3.8-omni-flash",
    "name": "Qwen3.8 Omni Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 131072
    },
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-realtime-plus": {
    "id": "qwen-audio-3.1-realtime-plus",
    "name": "Qwen Audio 3.1 Realtime Plus",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 16384
    },
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-live": {
    "id": "qwen-audio-3.1-live",
    "name": "Qwen Audio 3.1 Live",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-11-23",
    "creatorId": "qwen"
  },
  "qwen-audio-3.1-captioner": {
    "id": "qwen-audio-3.1-captioner",
    "name": "Qwen Audio 3.1 Captioner",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "video-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-11-23",
    "creatorId": "qwen"
  },
  "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice": {
    "id": "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
    "name": "Qwen3 TTS 12Hz 1.7B CustomVoice",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "qwen3.8-max": {
    "id": "qwen3.8-max",
    "name": "Qwen 3.8 Max",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "qwen3.8-max-0902": {
    "id": "qwen3.8-max-0902",
    "extends": "qwen3.8-max",
    "overrides": {
      "name": "Qwen 3.8 Max 0902"
    },
    "creatorId": "qwen"
  },
  "qwen3.8-flash": {
    "id": "qwen3.8-flash",
    "name": "Qwen 3.8 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "Qwen/Qwen3.8-27B": {
    "id": "Qwen/Qwen3.8-27B",
    "name": "Qwen3.8 27B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "Qwen/Qwen3.8-Flash-Next": {
    "id": "Qwen/Qwen3.8-Flash-Next",
    "extends": "Qwen/Qwen3.8-27B",
    "overrides": {
      "name": "Qwen3.8 Flash Next",
      "license": "qwen-community-1.0"
    },
    "creatorId": "qwen"
  },
  "qwen3.8-max-preview": {
    "id": "qwen3.8-max-preview",
    "name": "Qwen 3.8 Max Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "creatorId": "qwen"
  },
  "Qwen/Qwen3.8-2.4T-A95B": {
    "id": "Qwen/Qwen3.8-2.4T-A95B",
    "name": "Qwen3.8 2.4T A95B",
    "license": "qwen3.8-max",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-08-12",
    "creatorId": "qwen"
  },
  "qwen3.7-max": {
    "id": "qwen3.7-max",
    "name": "Qwen 3.7 Max",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 64e3
    },
    "aliases": [
      "qwen3.7-max-preview",
      "qwen3.7-max-2026-06-08"
    ],
    "creatorId": "qwen"
  },
  "qwen3.7-plus": {
    "id": "qwen3.7-plus",
    "name": "Qwen 3.7 Plus",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 64e3
    },
    "aliases": [
      "qwen3.7-plus-2026-05-26"
    ],
    "creatorId": "qwen"
  },
  "qwen3.6-plus": {
    "id": "qwen3.6-plus",
    "extends": "qwen3.7-plus",
    "overrides": {
      "name": "Qwen 3.6 Plus",
      "aliases": [
        "qwen3.6-plus-2026-04-02"
      ]
    },
    "creatorId": "qwen"
  },
  "qwen3.6-flash": {
    "id": "qwen3.6-flash",
    "extends": "qwen3.7-plus",
    "overrides": {
      "name": "Qwen 3.6 Flash",
      "aliases": [
        "qwen3.6-flash-2026-04-16"
      ]
    },
    "creatorId": "qwen"
  },
  "qwen3-max": {
    "id": "qwen3-max",
    "name": "Qwen3 Max",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 65536
    },
    "aliases": [
      "qwen3-max-2026-01-23"
    ],
    "creatorId": "qwen"
  },
  "qwen3.5-plus": {
    "id": "qwen3.5-plus",
    "name": "Qwen3.5 Plus",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 65536
    },
    "aliases": [
      "qwen3.5-plus-2026-02-15"
    ],
    "creatorId": "qwen"
  },
  "qwen3.5-flash": {
    "id": "qwen3.5-flash",
    "name": "Qwen3.5 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 65536
    },
    "aliases": [
      "qwen3.5-flash-2026-02-23"
    ],
    "creatorId": "qwen"
  },
  "qwen3-next-80b-a3b-thinking": {
    "id": "qwen3-next-80b-a3b-thinking",
    "name": "Qwen3 Next 80B A3B Thinking",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 32768
    },
    "creatorId": "qwen"
  },
  "qwen3-next-80b-a3b-instruct": {
    "id": "qwen3-next-80b-a3b-instruct",
    "name": "Qwen3 Next 80B A3B Instruct",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 32768
    },
    "creatorId": "qwen"
  },
  "qwen3-coder-next": {
    "id": "qwen3-coder-next",
    "name": "Qwen3 Coder Next",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 65536
    },
    "creatorId": "qwen"
  },
  "qwen3-coder-plus": {
    "id": "qwen3-coder-plus",
    "name": "Qwen3 Coder Plus",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 65536
    },
    "aliases": [
      "qwen3-coder-plus-2025-09-23"
    ],
    "creatorId": "qwen"
  },
  "qwen3-vl-plus": {
    "id": "qwen3-vl-plus",
    "name": "Qwen3 VL Plus",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 32768
    },
    "aliases": [
      "qwen3-vl-plus-2025-12-19"
    ],
    "creatorId": "qwen"
  },
  "qwen3-vl-flash": {
    "id": "qwen3-vl-flash",
    "name": "Qwen3 VL Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 32768
    },
    "aliases": [
      "qwen3-vl-flash-2026-01-22"
    ],
    "creatorId": "qwen"
  },
  "qwen3-235b-a22b": {
    "id": "qwen3-235b-a22b",
    "name": "Qwen3 235B A22B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 16384
    },
    "aliases": [
      "qwen3-235b-a22b-instruct-2507",
      "qwen3-235b-a22b-thinking-2507"
    ],
    "creatorId": "qwen"
  },
  "qwen3-32b": {
    "id": "qwen3-32b",
    "name": "Qwen3 32B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "creatorId": "qwen"
  },
  "qwen3-30b-a3b": {
    "id": "qwen3-30b-a3b",
    "name": "Qwen3 30B A3B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "aliases": [
      "qwen3-30b-a3b-instruct-2507",
      "qwen3-30b-a3b-thinking-2507"
    ],
    "creatorId": "qwen"
  },
  "qwen3-14b": {
    "id": "qwen3-14b",
    "name": "Qwen3 14B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "creatorId": "qwen"
  },
  "qwen3-8b": {
    "id": "qwen3-8b",
    "name": "Qwen3 8B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 8192
    },
    "creatorId": "qwen"
  },
  "RadixArk/DaisyRose-27B": {
    "id": "RadixArk/DaisyRose-27B",
    "name": "DaisyRose 27B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-11-18",
    "creatorId": "radixark"
  },
  "recraftv2": {
    "id": "recraftv2",
    "name": "Recraft V2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 6,
      "sizes": [
        "1024x1024",
        "2048x1024",
        "1024x2048",
        "1536x1024",
        "1024x1536",
        "1365x1024",
        "1024x1365",
        "1280x1024",
        "1024x1280",
        "1024x1707",
        "1434x1024",
        "1024x1434",
        "1820x1024",
        "1024x1820"
      ]
    },
    "creatorId": "recraft"
  },
  "recraftv4_1_flash_v2": {
    "id": "recraftv4_1_flash_v2",
    "name": "Recraft V4.1 Flash V2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 6,
      "sizes": [
        "1024x1024",
        "1536x768",
        "768x1536",
        "1280x832",
        "832x1280",
        "1216x896",
        "896x1216",
        "1152x896",
        "896x1152",
        "832x1344",
        "1280x896",
        "896x1280",
        "1344x768",
        "768x1344"
      ]
    },
    "releasedAt": "2026-11-13",
    "creatorId": "recraft"
  },
  "RecursiveSI/flint-v1.1": {
    "id": "RecursiveSI/flint-v1.1",
    "name": "Flint 1.1",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "recursive"
  },
  "ResembleAI/chatterbox-turbo": {
    "id": "ResembleAI/chatterbox-turbo",
    "name": "Chatterbox Turbo",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "resemble-ai"
  },
  "ResembleAI/chatterbox": {
    "id": "ResembleAI/chatterbox",
    "name": "Chatterbox Multilingual",
    "license": "mit",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "resemble-ai"
  },
  "riverai-org/River-1-Base": {
    "id": "riverai-org/River-1-Base",
    "name": "River-1 Base",
    "license": "river-open-model-license",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "river-ai"
  },
  "sabicap/sabi-noema-1.5": {
    "id": "sabicap/sabi-noema-1.5",
    "name": "Sabi-Noema-1.5",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-12-16",
    "creatorId": "sabi"
  },
  "fugu-max-v2.0": {
    "id": "fugu-max-v2.0",
    "name": "Fugu Max v2",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "releasedAt": "2026-12-15",
    "creatorId": "sakana"
  },
  "salesforce-sovereign-intelligence/SOV-Omni-1-Mini": {
    "id": "salesforce-sovereign-intelligence/SOV-Omni-1-Mini",
    "name": "SOV-Omni-1-Mini",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "audio-in",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": null
    },
    "creatorId": "salesforce"
  },
  "salesforce-sovereign-intelligence/SOV-Transcribe-1": {
    "id": "salesforce-sovereign-intelligence/SOV-Transcribe-1",
    "name": "SOV-Transcribe-1",
    "license": "apache-2.0",
    "capabilities": [
      "audio-in",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "salesforce"
  },
  "magi-2-5": {
    "id": "magi-2-5",
    "extends": "magi-2",
    "overrides": {
      "name": "MAGI-2.5",
      "license": "proprietary",
      "context": {
        "maxOutput": 1,
        "sizes": [
          "1080p"
        ]
      }
    },
    "creatorId": "sand-ai"
  },
  "magi-2": {
    "id": "magi-2",
    "name": "MAGI-2",
    "license": "magi-model-community-license",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "audio-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "540p",
        "720p",
        "1080p"
      ]
    },
    "aliases": [
      "sand-ai/MAGI-2"
    ],
    "creatorId": "sand-ai"
  },
  "Sandflow/dust-research-v1-9b": {
    "id": "Sandflow/dust-research-v1-9b",
    "name": "Dust 9B",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-15",
    "creatorId": "sandflow"
  },
  "Sandflow/dust-research-v1-4b": {
    "id": "Sandflow/dust-research-v1-4b",
    "name": "Dust 4B",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-15",
    "creatorId": "sandflow"
  },
  "Sandflow/dust-research-v1-2b": {
    "id": "Sandflow/dust-research-v1-2b",
    "name": "Dust 2B",
    "license": "cc-by-nc-4.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-15",
    "creatorId": "sandflow"
  },
  "sarvam-105b": {
    "id": "sarvam-105b",
    "name": "Sarvam 105B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "sarvam"
  },
  "sarvam-105b-conversations": {
    "id": "sarvam-105b-conversations",
    "extends": "sarvam-105b",
    "overrides": {
      "name": "Sarvam 105B Conversations",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "fn-out"
      ],
      "context": {
        "type": "token",
        "total": 32768,
        "maxOutput": null
      }
    },
    "creatorId": "sarvam"
  },
  "sarvamai/sarvam-105b-1711": {
    "id": "sarvamai/sarvam-105b-1711",
    "name": "Sarvam 105B 1711",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "releasedAt": "2026-11-22",
    "creatorId": "sarvam"
  },
  "ai-sage/GigaChat3.5-Omni-432B-A28B": {
    "id": "ai-sage/GigaChat3.5-Omni-432B-A28B",
    "name": "GigaChat 3.5 Omni 432B A28B",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "txt-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "sber"
  },
  "ai-sage/GigaAM-v4": {
    "id": "ai-sage/GigaAM-v4",
    "name": "GigaAM v4",
    "license": "mit",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "sber"
  },
  "ai-sage/GigaAM-Multilingual-v2": {
    "id": "ai-sage/GigaAM-Multilingual-v2",
    "name": "GigaAM Multilingual v2",
    "license": "mit",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "sber"
  },
  "ai-sage/GigaChat4-708B-A41B": {
    "id": "ai-sage/GigaChat4-708B-A41B",
    "name": "GigaChat 4 708B A41B",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "creatorId": "sber"
  },
  "ai-sage/GigaChat4-708B-A41B-base": {
    "id": "ai-sage/GigaChat4-708B-A41B-base",
    "extends": "ai-sage/GigaChat4-708B-A41B",
    "overrides": {
      "name": "GigaChat 4 708B A41B Base",
      "capabilities": [
        "txt-in",
        "txt-out"
      ]
    },
    "creatorId": "sber"
  },
  "ai-sage/GigaChat4-37B-A4B": {
    "id": "ai-sage/GigaChat4-37B-A4B",
    "extends": "ai-sage/GigaChat4-708B-A41B",
    "overrides": {
      "name": "GigaChat 4 37B A4B",
      "license": "noncommercial-license-for-individuals-1.0"
    },
    "creatorId": "sber"
  },
  "ai-sage/GigaChat4-37B-A4B-base": {
    "id": "ai-sage/GigaChat4-37B-A4B-base",
    "extends": "ai-sage/GigaChat4-37B-A4B",
    "overrides": {
      "name": "GigaChat 4 37B A4B Base",
      "capabilities": [
        "txt-in",
        "txt-out"
      ]
    },
    "creatorId": "sber"
  },
  "kandinskylab/Kandinsky-ImageSR-2.0": {
    "id": "kandinskylab/Kandinsky-ImageSR-2.0",
    "name": "Kandinsky ImageSR 2.0",
    "license": "mit",
    "capabilities": [
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "sber"
  },
  "kandinskylab/Kandinsky-6.0-VSR-2.0-distilled2steps-Diffusers": {
    "id": "kandinskylab/Kandinsky-6.0-VSR-2.0-distilled2steps-Diffusers",
    "name": "Kandinsky 6.0 Video SR 2.0",
    "license": "mit",
    "capabilities": [
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "sber"
  },
  "toolcall-fast": {
    "id": "toolcall-fast",
    "extends": "toolcall",
    "overrides": {
      "name": "ScaleDown Toolcall Fast",
      "capabilities": [
        "txt-in",
        "fn-out"
      ],
      "context": {
        "type": "token",
        "total": 1e5,
        "maxOutput": null
      }
    },
    "creatorId": "scaledown"
  },
  "toolcall": {
    "id": "toolcall",
    "name": "ScaleDown Toolcall",
    "license": "proprietary",
    "aliases": [
      "toolcall-1"
    ],
    "capabilities": [
      "txt-in",
      "img-in",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "creatorId": "scaledown"
  },
  "sensenova/SenseNova-Decision-4B": {
    "id": "sensenova/SenseNova-Decision-4B",
    "name": "SenseNova Decision 4B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "aliases": [
      "sensenova/SenseNova-Decision-4B-GGUF-Q8",
      "sensenova/SenseNova-Decision-4B-GGUF-Q4"
    ],
    "creatorId": "sensetime"
  },
  "sensenova-6.9-flash": {
    "id": "sensenova-6.9-flash",
    "name": "SenseNova 6.9 Flash",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 393216
    },
    "creatorId": "sensetime"
  },
  "sensenova/SenseNova-Realita-V1.0": {
    "id": "sensenova/SenseNova-Realita-V1.0",
    "name": "SenseNova Realita V1.0",
    "license": "minimax-h3-community-license-agreement",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "544p",
        "768p"
      ]
    },
    "creatorId": "sensetime"
  },
  "sensenova/SenseNova-RoboRSI-27B": {
    "id": "sensenova/SenseNova-RoboRSI-27B",
    "name": "SenseNova RoboRSI 27B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "sensetime"
  },
  "sensenova/SenseNova-U1.6-8B-MoT": {
    "id": "sensenova/SenseNova-U1.6-8B-MoT",
    "name": "SenseNova U1.6 8B MoT",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "sensetime"
  },
  "nex-agi/Nex-IC": {
    "id": "nex-agi/Nex-IC",
    "name": "Nex-IC",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "shanghai-innovation-institute"
  },
  "nex-agi/Nex-IC-Flash": {
    "id": "nex-agi/Nex-IC-Flash",
    "name": "Nex-IC Flash",
    "license": "qwen-community-1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "shanghai-innovation-institute"
  },
  "OpenMOSS-Team/ETA0-27B": {
    "id": "OpenMOSS-Team/ETA0-27B",
    "name": "ETA0 27B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "shanghai-innovation-institute"
  },
  "viduq4-preview": {
    "id": "viduq4-preview",
    "name": "Vidu Q4 Preview",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-out",
      "audio-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "540p",
        "720p",
        "1080p",
        "2K",
        "4K"
      ]
    },
    "creatorId": "shengshu"
  },
  "SimeronAI/Marlin-4B": {
    "id": "SimeronAI/Marlin-4B",
    "name": "Marlin-4B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "simeron"
  },
  "SimeronAI/Marlin-9B": {
    "id": "SimeronAI/Marlin-9B",
    "name": "Marlin-9B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "simeron"
  },
  "SimeronAI/Marlin-4B-Dory": {
    "id": "SimeronAI/Marlin-4B-Dory",
    "name": "Marlin-4B-Dory",
    "license": "openmdw-1.1",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "simeron"
  },
  "soketlabs/EKA-1": {
    "id": "soketlabs/EKA-1",
    "name": "EKA-1",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": null
    },
    "creatorId": "soket"
  },
  "sourceful/riverflow-v2.7-pro": {
    "id": "sourceful/riverflow-v2.7-pro",
    "name": "Riverflow V2.7 Pro",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "sourceful"
  },
  "stepaudio-3-chat": {
    "id": "stepaudio-3-chat",
    "name": "StepAudio 3 Chat",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "audio-in",
      "txt-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-18",
    "creatorId": "stepfun"
  },
  "stepaudio-3-realtime": {
    "id": "stepaudio-3-realtime",
    "name": "StepAudio 3 Realtime",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "txt-out",
      "audio-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-18",
    "creatorId": "stepfun"
  },
  "stepaudio-3-gen": {
    "id": "stepaudio-3-gen",
    "name": "StepAudio 3 Gen",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-18",
    "creatorId": "stepfun"
  },
  "stepaudio-3-music": {
    "id": "stepaudio-3-music",
    "name": "StepAudio 3 Music",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-18",
    "creatorId": "stepfun"
  },
  "stepaudio-3-tts": {
    "id": "stepaudio-3-tts",
    "name": "StepAudio 3 TTS",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "character",
      "total": 1e3,
      "maxOutput": null
    },
    "creatorId": "stepfun"
  },
  "stepaudio-3-asr-max": {
    "id": "stepaudio-3-asr-max",
    "name": "StepAudio 3 ASR Max",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "stepfun"
  },
  "step-5": {
    "id": "step-5",
    "name": "Step 5",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 64e3
    },
    "creatorId": "stepfun"
  },
  "step-5-preview": {
    "id": "step-5-preview",
    "name": "Step 5 Preview",
    "license": "stepfun-model-1.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 64e3
    },
    "creatorId": "stepfun"
  },
  "stepaudio-2.5-chat": {
    "id": "stepaudio-2.5-chat",
    "name": "StepAudio 2.5 Chat",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "stepfun"
  },
  "stepaudio-2.5-realtime": {
    "id": "stepaudio-2.5-realtime",
    "name": "StepAudio 2.5 Realtime",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "stepfun"
  },
  "stepaudio-2.5-tts": {
    "id": "stepaudio-2.5-tts",
    "name": "StepAudio 2.5 TTS",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "audio-out"
    ],
    "context": {
      "type": "character",
      "total": 1e3,
      "maxOutput": null
    },
    "creatorId": "stepfun"
  },
  "stepaudio-2.5-asr": {
    "id": "stepaudio-2.5-asr",
    "name": "StepAudio 2.5 ASR",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "creatorId": "stepfun"
  },
  "step-3.7-flash": {
    "id": "step-3.7-flash",
    "name": "Step 3.7 Flash",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "releasedAt": "2026-05-29",
    "creatorId": "stepfun"
  },
  "subq-savant-1.5": {
    "id": "subq-savant-1.5",
    "extends": "subq-savant-1.4",
    "overrides": {
      "name": "SubQ Savant 1.5 Early Access"
    },
    "creatorId": "subq"
  },
  "subq-snap-1.3": {
    "id": "subq-snap-1.3",
    "name": "SubQ Snap 1.3",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 393216,
      "maxOutput": 0
    },
    "aliases": [
      "subq-snap-latest"
    ],
    "releasedAt": "2026-12-07",
    "creatorId": "subq"
  },
  "subq-savant-1.4": {
    "id": "subq-savant-1.4",
    "name": "SubQ Savant 1.4 Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 4e6,
      "maxOutput": null
    },
    "aliases": [
      "subq-savant-latest"
    ],
    "releasedAt": "2026-12-02",
    "creatorId": "subq"
  },
  "t-tech/T-Decision-1-27B": {
    "id": "t-tech/T-Decision-1-27B",
    "name": "T-Decision-1 27B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": 0
    },
    "creatorId": "t-tech"
  },
  "t-tech/T-Decision-1-9B": {
    "id": "t-tech/T-Decision-1-9B",
    "extends": "t-tech/T-Decision-1-27B",
    "overrides": {
      "name": "T-Decision-1 9B"
    },
    "creatorId": "t-tech"
  },
  "t-tech/T-Decision-1-4B": {
    "id": "t-tech/T-Decision-1-4B",
    "extends": "t-tech/T-Decision-1-27B",
    "overrides": {
      "name": "T-Decision-1 4B"
    },
    "creatorId": "t-tech"
  },
  "t-tech/T-Decision-1-2B": {
    "id": "t-tech/T-Decision-1-2B",
    "extends": "t-tech/T-Decision-1-27B",
    "overrides": {
      "name": "T-Decision-1 2B"
    },
    "creatorId": "t-tech"
  },
  "t-tech/T-Decision-1-0.8B": {
    "id": "t-tech/T-Decision-1-0.8B",
    "extends": "t-tech/T-Decision-1-27B",
    "overrides": {
      "name": "T-Decision-1 0.8B"
    },
    "creatorId": "t-tech"
  },
  "tbc/mischief-2": {
    "id": "tbc/mischief-2",
    "name": "TBC Mischief 2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-21",
    "creatorId": "tbc"
  },
  "tencent/Joi-C1-Avatar": {
    "id": "tencent/Joi-C1-Avatar",
    "name": "Joi C1-Avatar Turbo",
    "license": "minimax-h3-community",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": [
        "540p",
        "720p"
      ]
    },
    "creatorId": "tencent"
  },
  "tencent/Hy4.1-flash:tee": {
    "id": "tencent/Hy4.1-flash:tee",
    "extends": "tencent/Hy4.1-flash",
    "overrides": {
      "name": "Tencent Hy4.1 Flash (TEE)"
    },
    "creatorId": "tencent"
  },
  "tencent/Hy4.1-flash": {
    "id": "tencent/Hy4.1-flash",
    "name": "Tencent Hy4.1 Flash",
    "license": "tencent-hy-license",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "aliases": [
      "tencent/Hy4.1-flash-INT4"
    ],
    "releasedAt": "2026-12-24",
    "creatorId": "tencent"
  },
  "hy-image-v3.5": {
    "id": "hy-image-v3.5",
    "name": "Hy Image 3.5",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 60,
      "sizes": []
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Embedding-Omni-0.9B": {
    "id": "tencent/WeMM-Embedding-Omni-0.9B",
    "name": "WeMM-Embedding-Omni 0.9B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "audio-in",
      "video-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": null,
      "dimensions": 1024,
      "embeddingType": "multimodal",
      "normalized": true
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Embedding-Omni-3B": {
    "id": "tencent/WeMM-Embedding-Omni-3B",
    "name": "WeMM-Embedding-Omni 3B",
    "extends": "tencent/WeMM-Embedding-Omni-0.9B",
    "overrides": {
      "context": {
        "type": "embedding",
        "total": null,
        "dimensions": 2048,
        "embeddingType": "multimodal",
        "normalized": true
      }
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Embedding-Omni-5B": {
    "id": "tencent/WeMM-Embedding-Omni-5B",
    "name": "WeMM-Embedding-Omni 5B",
    "extends": "tencent/WeMM-Embedding-Omni-0.9B",
    "overrides": {
      "context": {
        "type": "embedding",
        "total": null,
        "dimensions": 2560,
        "embeddingType": "multimodal",
        "normalized": true
      }
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Embedding-Omni-9B": {
    "id": "tencent/WeMM-Embedding-Omni-9B",
    "name": "WeMM-Embedding-Omni 9B",
    "extends": "tencent/WeMM-Embedding-Omni-0.9B",
    "overrides": {
      "context": {
        "type": "embedding",
        "total": null,
        "dimensions": 4096,
        "embeddingType": "multimodal",
        "normalized": true
      }
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Embedding-Omni-35B-A3B": {
    "id": "tencent/WeMM-Embedding-Omni-35B-A3B",
    "name": "WeMM-Embedding-Omni 35B A3B",
    "extends": "tencent/WeMM-Embedding-Omni-0.9B",
    "overrides": {
      "context": {
        "type": "embedding",
        "total": null,
        "dimensions": 2048,
        "embeddingType": "multimodal",
        "normalized": true
      }
    },
    "creatorId": "tencent"
  },
  "hy-mt3-pro": {
    "id": "hy-mt3-pro",
    "name": "Hy-MT3 Pro",
    "aliases": [
      "hy-mt2-pro"
    ],
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-11-25",
    "creatorId": "tencent"
  },
  "hy-mt3-plus": {
    "id": "hy-mt3-plus",
    "name": "Hy-MT3 Plus",
    "aliases": [
      "hy-mt2-plus"
    ],
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-11-25",
    "creatorId": "tencent"
  },
  "hy-mt3-lite": {
    "id": "hy-mt3-lite",
    "name": "Hy-MT3 Lite",
    "aliases": [
      "hy-mt2-lite"
    ],
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-11-25",
    "creatorId": "tencent"
  },
  "tencent/WeMM-Ecom-35B-A3B": {
    "id": "tencent/WeMM-Ecom-35B-A3B",
    "name": "WeMM-Ecom 35B-A3B",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "video-in",
      "txt-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Ecom-9B": {
    "id": "tencent/WeMM-Ecom-9B",
    "extends": "tencent/WeMM-Ecom-35B-A3B",
    "overrides": {
      "name": "WeMM-Ecom 9B"
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Ecom-4B": {
    "id": "tencent/WeMM-Ecom-4B",
    "extends": "tencent/WeMM-Ecom-35B-A3B",
    "overrides": {
      "name": "WeMM-Ecom 4B"
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Ecom-2B": {
    "id": "tencent/WeMM-Ecom-2B",
    "extends": "tencent/WeMM-Ecom-35B-A3B",
    "overrides": {
      "name": "WeMM-Ecom 2B"
    },
    "creatorId": "tencent"
  },
  "tencent/WeMM-Ecom-0.8B": {
    "id": "tencent/WeMM-Ecom-0.8B",
    "extends": "tencent/WeMM-Ecom-35B-A3B",
    "overrides": {
      "name": "WeMM-Ecom 0.8B"
    },
    "creatorId": "tencent"
  },
  "tencent/Hy-MT3-30B-A3B": {
    "id": "tencent/Hy-MT3-30B-A3B",
    "name": "Tencent Hy-MT3 30B A3B",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": null
    },
    "releasedAt": "2026-11-24",
    "creatorId": "tencent"
  },
  "tencent/Hy-MT3-7B": {
    "id": "tencent/Hy-MT3-7B",
    "extends": "tencent/Hy-MT3-30B-A3B",
    "overrides": {
      "name": "Tencent Hy-MT3 7B"
    },
    "releasedAt": "2026-11-24",
    "creatorId": "tencent"
  },
  "tencent/Hy-MT3-1.8B": {
    "id": "tencent/Hy-MT3-1.8B",
    "extends": "tencent/Hy-MT3-30B-A3B",
    "overrides": {
      "name": "Tencent Hy-MT3 1.8B"
    },
    "releasedAt": "2026-11-24",
    "creatorId": "tencent"
  },
  "hy4-flash": {
    "id": "hy4-flash",
    "name": "Tencent Hy4 Flash",
    "license": "tencent-hy-license",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-11-16",
    "creatorId": "tencent"
  },
  "hy-world2-panorama": {
    "id": "hy-world2-panorama",
    "name": "Tencent HY-World 2.1 Panorama",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 1,
      "sizes": []
    },
    "creatorId": "tencent"
  },
  "hy4": {
    "id": "hy4",
    "name": "Tencent Hy4",
    "license": "tencent-hy-license",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-11-04",
    "creatorId": "tencent"
  },
  "hy4-preview": {
    "id": "hy4-preview",
    "name": "Tencent Hy4 Preview",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 65536
    },
    "releasedAt": "2026-08-28",
    "creatorId": "tencent"
  },
  "hy3": {
    "id": "hy3",
    "name": "Tencent Hy3",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 131072
    },
    "releasedAt": "2026-07-06",
    "creatorId": "tencent"
  },
  "hy3-preview": {
    "id": "hy3-preview",
    "extends": "hy3",
    "overrides": {
      "name": "Tencent Hy3 Preview",
      "license": "tencent-hy-community"
    },
    "releasedAt": "2026-04-23",
    "creatorId": "tencent"
  },
  "qvac/VisionPsy2-850M": {
    "id": "qvac/VisionPsy2-850M",
    "name": "VisionPsy2 850M",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "tether"
  },
  "qvac/VisionPsy2-490M": {
    "id": "qvac/VisionPsy2-490M",
    "name": "VisionPsy2 490M",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "creatorId": "tether"
  },
  "thinkingmachines/Inkling-2-Mini-Base": {
    "id": "thinkingmachines/Inkling-2-Mini-Base",
    "name": "Inkling 2 Mini Base",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": null
    },
    "releasedAt": "2026-12-11",
    "creatorId": "thinkingmachines"
  },
  "thinkingmachines/Inkling-2-Mini-Base:peft:262144": {
    "id": "thinkingmachines/Inkling-2-Mini-Base:peft:262144",
    "extends": "thinkingmachines/Inkling-2-Mini-Base",
    "overrides": {
      "name": "Inkling 2 Mini Base (256K training)"
    },
    "releasedAt": "2026-12-11",
    "creatorId": "thinkingmachines"
  },
  "thinkingmachines/Inkling-2-Mini": {
    "id": "thinkingmachines/Inkling-2-Mini",
    "name": "Inkling 2 Mini",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-11-20",
    "creatorId": "thinkingmachines"
  },
  "thinkingmachines/Inkling-2-Small": {
    "id": "thinkingmachines/Inkling-2-Small",
    "name": "Inkling 2 Small",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-11-05",
    "creatorId": "thinkingmachines"
  },
  "thinkingmachines/Inkling-Small:batch": {
    "id": "thinkingmachines/Inkling-Small:batch",
    "extends": "thinkingmachines/Inkling-Small",
    "overrides": {
      "name": "Inkling-Small (Batch)",
      "context": {
        "type": "token",
        "total": 524288,
        "maxOutput": 262144
      }
    },
    "creatorId": "thinkingmachines"
  },
  "thinkingmachines/Inkling-Small": {
    "id": "thinkingmachines/Inkling-Small",
    "name": "Inkling-Small",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-07-30",
    "creatorId": "thinkingmachines"
  },
  "thinkingmachines/Inkling": {
    "id": "thinkingmachines/Inkling",
    "name": "Inkling",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "audio-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": null
    },
    "releasedAt": "2026-07-15",
    "creatorId": "thinkingmachines"
  },
  "ACE-Music/ACE-Music-V1-Flash": {
    "id": "ACE-Music/ACE-Music-V1-Flash",
    "name": "ACE Music V1 Flash",
    "license": "ace-music-v1-flash-community-license",
    "capabilities": [
      "txt-in",
      "audio-in",
      "audio-out"
    ],
    "context": {
      "type": "audio-out",
      "total": null,
      "maxOutput": 600
    },
    "creatorId": "timedomain"
  },
  "BILGEM-AI/Bilge-9B-base": {
    "id": "BILGEM-AI/Bilge-9B-base",
    "name": "Bilge 9B Base",
    "license": "bilge-community-1.0",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "languages": [
      "tr",
      "en"
    ],
    "creatorId": "tubitak"
  },
  "BILGEM-AI/Bilge-gemma3-27b-translate": {
    "id": "BILGEM-AI/Bilge-gemma3-27b-translate",
    "name": "Bilge Gemma 3 27B Translate",
    "license": "gemma",
    "capabilities": [
      "txt-in",
      "txt-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "languages": [
      "tr",
      "en"
    ],
    "creatorId": "tubitak"
  },
  "BILGEM-AI/Bilge-embedding-1B": {
    "id": "BILGEM-AI/Bilge-embedding-1B",
    "name": "Bilge Embedding 1B",
    "license": "bilge-community-1.0",
    "capabilities": [
      "txt-in",
      "vec-out"
    ],
    "context": {
      "type": "embedding",
      "total": null,
      "dimensions": 2048,
      "embeddingType": "text",
      "normalized": true
    },
    "languages": [
      "tr"
    ],
    "creatorId": "tubitak"
  },
  "jev-1.16.0": {
    "id": "jev-1.16.0",
    "name": "Jev 1.16",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": 0
    },
    "aliases": [
      "jev-preview"
    ],
    "releasedAt": "2026-12-16",
    "creatorId": "typesafe"
  },
  "solar-mini-4-5": {
    "id": "solar-mini-4-5",
    "name": "Solar Mini 4.5",
    "extends": "solar-mini-4-5-preview",
    "aliases": [
      "solar-mini-4-5-261203",
      "solar-mini-4"
    ],
    "releasedAt": "2026-12-03",
    "creatorId": "upstage"
  },
  "solar-mini-4-5-preview": {
    "id": "solar-mini-4-5-preview",
    "name": "Solar Mini 4.5 Preview",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": 131072
    },
    "releasedAt": "2026-11-23",
    "creatorId": "upstage"
  },
  "solar-pro-4": {
    "id": "solar-pro-4",
    "name": "Solar Pro 4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 524288,
      "maxOutput": 131072
    },
    "aliases": [
      "solar-pro4",
      "solar-pro-4-260806",
      "solar-pro4-260806",
      "solar-pro-4-contributor",
      "solar-pro-4-260806-contributor"
    ],
    "releasedAt": "2026-08-20",
    "creatorId": "upstage"
  },
  "valendra/sherryomni-1.0": {
    "id": "valendra/sherryomni-1.0",
    "name": "SherryOmni 1.0",
    "license": "mit-and-apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": null
    },
    "languages": [
      "es",
      "en",
      "pt",
      "fr",
      "it",
      "de"
    ],
    "creatorId": "valendra"
  },
  "valendra/sherryomni-1.0-fp8": {
    "id": "valendra/sherryomni-1.0-fp8",
    "extends": "valendra/sherryomni-1.0",
    "overrides": {
      "name": "SherryOmni 1.0 FP8"
    },
    "creatorId": "valendra"
  },
  "valendra/sherryomni-1.0-nvfp4": {
    "id": "valendra/sherryomni-1.0-nvfp4",
    "extends": "valendra/sherryomni-1.0",
    "overrides": {
      "name": "SherryOmni 1.0 NVFP4"
    },
    "creatorId": "valendra"
  },
  "vllm-sr/mobius-1-flash": {
    "id": "vllm-sr/mobius-1-flash",
    "name": "MOBIUS-1 Flash",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 0
    },
    "releasedAt": "2026-12-28",
    "aliases": [
      "vllm-sr/mobius-1-flash-FP8",
      "vllm-sr/mobius-1-flash-INT4"
    ],
    "creatorId": "vllm-sr"
  },
  "vllm-sr/mobius-1": {
    "id": "vllm-sr/mobius-1",
    "name": "MOBIUS-1",
    "license": "apache-2.0",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 65536,
      "maxOutput": 0
    },
    "aliases": [
      "vllm-sr/mobius-1-fp8",
      "vllm-sr/mobius-1-int4"
    ],
    "releasedAt": "2026-12-24",
    "creatorId": "vllm-sr"
  },
  "grok-5-beta": {
    "id": "grok-5-beta",
    "name": "Grok 5 Beta",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 576e3,
      "maxOutput": null
    },
    "creatorId": "xai"
  },
  "grok-4.7": {
    "id": "grok-4.7",
    "name": "Grok 4.7",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "reason",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 5e5,
      "maxOutput": null
    },
    "releasedAt": "2026-09-21",
    "creatorId": "xai"
  },
  "grok-voice-3.0": {
    "id": "grok-voice-3.0",
    "name": "Grok Voice 3.0",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "aliases": [
      "grok-voice-latest"
    ],
    "releasedAt": "2026-10-14",
    "creatorId": "xai"
  },
  "grok-voice-transcribe-2.0": {
    "id": "grok-voice-transcribe-2.0",
    "name": "Grok Voice Transcribe 2.0",
    "license": "proprietary",
    "capabilities": [
      "audio-in",
      "txt-out"
    ],
    "context": {
      "type": "audio-in",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-09-17",
    "creatorId": "xai"
  },
  "grok-imagine-image-2.0": {
    "id": "grok-imagine-image-2.0",
    "name": "Grok Imagine Image 2.0",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": [
        "1k",
        "2k"
      ],
      "qualities": [
        "low",
        "medium",
        "auto"
      ]
    },
    "creatorId": "xai"
  },
  "grok-4.6": {
    "id": "grok-4.6",
    "name": "Grok 4.6",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 5e5,
      "maxOutput": null
    },
    "releasedAt": "2026-08-12",
    "creatorId": "xai"
  },
  "grok-voice-think-fast-2.0": {
    "id": "grok-voice-think-fast-2.0",
    "name": "Grok Voice Think Fast 2.0",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-07-29",
    "creatorId": "xai"
  },
  "grok-4.5": {
    "id": "grok-4.5",
    "name": "Grok 4.5",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 5e5,
      "maxOutput": null
    },
    "aliases": [
      "grok-4.5-latest"
    ],
    "releasedAt": "2026-07-08",
    "creatorId": "xai"
  },
  "grok-4.3": {
    "id": "grok-4.3",
    "name": "Grok 4.3",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "aliases": [
      "grok-4.3-latest",
      "grok-latest"
    ],
    "creatorId": "xai"
  },
  "grok-voice-think-fast-1.0": {
    "id": "grok-voice-think-fast-1.0",
    "name": "Grok Voice Think Fast 1.0",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-04-23",
    "creatorId": "xai"
  },
  "grok-build-0.1": {
    "id": "grok-build-0.1",
    "name": "Grok Build 0.1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": null
    },
    "releasedAt": "2026-05-19",
    "creatorId": "xai"
  },
  "grok-3-beta": {
    "id": "grok-3-beta",
    "name": "Grok 3 Beta",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 131072
    },
    "aliases": [
      "grok-3",
      "grok-3-latest"
    ],
    "releasedAt": "2025-02-18",
    "creatorId": "xai"
  },
  "grok-3-fast-beta": {
    "id": "grok-3-fast-beta",
    "name": "Grok 3 Beta (Fast mode)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 131072
    },
    "releasedAt": "2025-02-18",
    "creatorId": "xai"
  },
  "grok-3-mini-beta": {
    "id": "grok-3-mini-beta",
    "name": "Grok 3 Mini Beta",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 131072
    },
    "aliases": [
      "grok-3-mini",
      "grok-3-mini-latest"
    ],
    "releasedAt": "2025-02-18",
    "creatorId": "xai"
  },
  "grok-3-mini-fast-beta": {
    "id": "grok-3-mini-fast-beta",
    "name": "Grok 3 Mini Beta (Fast mode)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 131072
    },
    "releasedAt": "2025-02-18",
    "creatorId": "xai"
  },
  "grok-2-vision-1212": {
    "id": "grok-2-vision-1212",
    "name": "Grok 2 Vision",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 32768,
      "maxOutput": 32768
    },
    "aliases": [
      "grok-2-vision",
      "grok-2-vision-latest"
    ],
    "releasedAt": "2024-12-12",
    "creatorId": "xai"
  },
  "grok-2-1212": {
    "id": "grok-2-1212",
    "name": "Grok 2",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 131072
    },
    "aliases": [
      "grok-2",
      "grok-2-latest"
    ],
    "releasedAt": "2024-12-12",
    "creatorId": "xai"
  },
  "grok-vision-beta": {
    "id": "grok-vision-beta",
    "name": "Grok Vision Beta",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 8192,
      "maxOutput": 8192
    },
    "creatorId": "xai"
  },
  "grok-beta": {
    "id": "grok-beta",
    "name": "Grok Beta",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 4096
    },
    "creatorId": "xai"
  },
  "grok-4": {
    "id": "grok-4",
    "name": "Grok 4",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "aliases": [
      "grok-4-2025-07-09",
      "grok-4-latest"
    ],
    "creatorId": "xai"
  },
  "grok-4-heavy": {
    "id": "grok-4-heavy",
    "name": "Grok 4 Heavy",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": 65536
    },
    "aliases": [
      "grok-4-heavy-2025-07-09",
      "grok-4-heavy-latest"
    ],
    "creatorId": "xai"
  },
  "grok-code-fast-1": {
    "id": "grok-code-fast-1",
    "name": "Grok Code Fast 1",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 256e3,
      "maxOutput": 1e4
    },
    "releasedAt": "2025-08-28",
    "creatorId": "xai"
  },
  "grok-4-fast": {
    "id": "grok-4-fast",
    "name": "Grok 4 Fast",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 2e6,
      "maxOutput": 3e4
    },
    "releasedAt": "2025-09-19",
    "creatorId": "xai"
  },
  "grok-4-fast-non-reasoning": {
    "id": "grok-4-fast-non-reasoning",
    "name": "Grok 4 Fast (Non-Reasoning)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 2e6,
      "maxOutput": 3e4
    },
    "releasedAt": "2025-09-19",
    "creatorId": "xai"
  },
  "grok-4-1-fast": {
    "id": "grok-4-1-fast",
    "name": "Grok 4.1 Fast",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 2e6,
      "maxOutput": 3e4
    },
    "releasedAt": "2025-11-19",
    "creatorId": "xai"
  },
  "grok-4-1-fast-non-reasoning": {
    "id": "grok-4-1-fast-non-reasoning",
    "name": "Grok 4.1 Fast (Non-Reasoning)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 2e6,
      "maxOutput": 3e4
    },
    "releasedAt": "2025-11-19",
    "creatorId": "xai"
  },
  "grok-4.20-0309-reasoning": {
    "id": "grok-4.20-0309-reasoning",
    "name": "Grok 4.20",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "aliases": [
      "grok-4.20",
      "grok-4.20-reasoning",
      "grok-4.20-reasoning-latest",
      "grok-4.20-beta-latest"
    ],
    "releasedAt": "2026-03-10",
    "creatorId": "xai"
  },
  "grok-4.20-0309-non-reasoning": {
    "id": "grok-4.20-0309-non-reasoning",
    "name": "Grok 4.20 (Non-Reasoning)",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "aliases": [
      "grok-4.20-non-reasoning",
      "grok-4.20-non-reasoning-latest",
      "grok-4.20-beta-latest-non-reasoning"
    ],
    "releasedAt": "2026-03-10",
    "creatorId": "xai"
  },
  "grok-4.20-multi-agent-0309": {
    "id": "grok-4.20-multi-agent-0309",
    "name": "Grok 4.20 Multi-Agent Beta",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason",
      "fn-out",
      "json-out"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": null
    },
    "aliases": [
      "grok-4.20-multi-agent",
      "grok-4.20-multi-agent-latest",
      "grok-4.20-multi-agent-beta-0309"
    ],
    "releasedAt": "2026-03-09",
    "creatorId": "xai"
  },
  "grok-imagine-image": {
    "id": "grok-imagine-image",
    "name": "Grok Imagine Image",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "img-out"
    ],
    "context": {
      "maxOutput": 10,
      "sizes": [
        "1k",
        "2k"
      ]
    },
    "aliases": [
      "grok-imagine-image-2026-03-02"
    ],
    "releasedAt": "2026-01-28",
    "creatorId": "xai"
  },
  "grok-imagine-image-quality": {
    "id": "grok-imagine-image-quality",
    "extends": "grok-imagine-image",
    "overrides": {
      "name": "Grok Imagine Image Quality",
      "aliases": [
        "grok-imagine-image-quality-20260403",
        "grok-imagine-image-quality-latest",
        "grok-imagine-image-pro"
      ]
    },
    "releasedAt": "2026-05-06",
    "creatorId": "xai"
  },
  "grok-imagine-video": {
    "id": "grok-imagine-video",
    "name": "Grok Imagine Video",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": 15,
      "maxOutput": 15
    },
    "releasedAt": "2026-01-28",
    "creatorId": "xai"
  },
  "grok-imagine-video-1.5": {
    "id": "grok-imagine-video-1.5",
    "extends": "grok-imagine-video",
    "overrides": {
      "name": "Grok Imagine Video 1.5",
      "capabilities": [
        "txt-in",
        "img-in",
        "video-out"
      ],
      "aliases": [
        "grok-imagine-video-1.5-preview",
        "grok-imagine-video-1.5-2026-05-30"
      ]
    },
    "releasedAt": "2026-06-16",
    "creatorId": "xai"
  },
  "XiaomiMiMo/MiMo-V2.6-Flash-MOPD": {
    "id": "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
    "extends": "mimo-v2.6-flash",
    "overrides": {
      "name": "Xiaomi MiMo-V2.6-Flash-MOPD"
    },
    "creatorId": "xiaomi"
  },
  "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B": {
    "id": "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B",
    "name": "MiMo V2.6 Distill Qwen 9B",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 262144,
      "maxOutput": null
    },
    "creatorId": "xiaomi"
  },
  "mimo-v2.6-pro": {
    "id": "mimo-v2.6-pro",
    "name": "Xiaomi MiMo-V2.6-Pro",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "json-out",
      "fn-out",
      "reason",
      "audio-in",
      "video-in"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 131072
    },
    "creatorId": "xiaomi"
  },
  "mimo-v2.6-flash": {
    "id": "mimo-v2.6-flash",
    "extends": "mimo-v2.6-pro",
    "overrides": {
      "name": "Xiaomi MiMo-V2.6-Flash"
    },
    "creatorId": "xiaomi"
  },
  "mimo-v2.6-pro-ultraspeed": {
    "id": "mimo-v2.6-pro-ultraspeed",
    "extends": "mimo-v2.6-pro",
    "overrides": {
      "name": "Xiaomi MiMo-V2.6-Pro-Ultraspeed"
    },
    "creatorId": "xiaomi"
  },
  "mimo-v2.5-pro": {
    "id": "mimo-v2.5-pro",
    "name": "Xiaomi MiMo-V2.5-Pro",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1048576,
      "maxOutput": 131072
    },
    "releasedAt": "2026-04-23",
    "creatorId": "xiaomi"
  },
  "mimo-v2.5": {
    "id": "mimo-v2.5",
    "extends": "mimo-v2.5-pro",
    "overrides": {
      "name": "Xiaomi MiMo-V2.5",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "img-in",
        "audio-in",
        "video-in",
        "json-out",
        "fn-out",
        "reason"
      ]
    },
    "releasedAt": "2026-04-23",
    "creatorId": "xiaomi"
  },
  "x2.2": {
    "id": "x2.2",
    "name": "Xmax X2.2",
    "license": "proprietary",
    "capabilities": [
      "txt-in",
      "img-in",
      "video-in",
      "video-out"
    ],
    "context": {
      "type": "token",
      "total": null,
      "maxOutput": null
    },
    "releasedAt": "2026-12-10",
    "creatorId": "xmax"
  },
  "x2.2-flash": {
    "id": "x2.2-flash",
    "extends": "x2.2",
    "overrides": {
      "name": "Xmax X2.2 Flash"
    },
    "releasedAt": "2026-12-10",
    "creatorId": "xmax"
  },
  "accounts/fireworks/routers/glm-5p4-spot": {
    "id": "accounts/fireworks/routers/glm-5p4-spot",
    "extends": "glm-5.4",
    "overrides": {
      "name": "GLM-5.4 Spot (Fireworks)"
    },
    "creatorId": "zai"
  },
  "zai-org/GLM-5.3-Fast": {
    "id": "zai-org/GLM-5.3-Fast",
    "extends": "glm-5.3",
    "overrides": {
      "name": "GLM-5.3 Fast (Baseten)"
    },
    "creatorId": "zai"
  },
  "accounts/fireworks/routers/glm-5p3-flash-ultrafast": {
    "id": "accounts/fireworks/routers/glm-5p3-flash-ultrafast",
    "extends": "glm-5.3-flash",
    "overrides": {
      "name": "GLM-5.3 Flash Ultra-fast (Fireworks)"
    },
    "creatorId": "zai"
  },
  "glm-5.4": {
    "id": "glm-5.4",
    "name": "GLM-5.4",
    "license": "glm-5.4",
    "aliases": [
      "zai-org/GLM-5.4",
      "zai-org/GLM-5.4-BF16"
    ],
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3
    },
    "creatorId": "zai"
  },
  "glm-5.3-flashx-legal": {
    "id": "glm-5.3-flashx-legal",
    "extends": "glm-5.3-flashx",
    "overrides": {
      "name": "GLM-5.3-FlashX-Legal",
      "license": "proprietary"
    },
    "creatorId": "zai"
  },
  "glm-5.3-flashx": {
    "id": "glm-5.3-flashx",
    "extends": "glm-5.3-flash",
    "overrides": {
      "name": "GLM-5.3-FlashX"
    },
    "creatorId": "zai"
  },
  "glm-5.3": {
    "id": "glm-5.3",
    "name": "GLM-5.3",
    "license": "glm-5.3",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-08-18",
    "creatorId": "zai"
  },
  "glm-5.3-flash": {
    "id": "glm-5.3-flash",
    "extends": "glm-5.3",
    "overrides": {
      "name": "GLM-5.3 Flash",
      "license": "mit",
      "capabilities": [
        "chat",
        "txt-in",
        "txt-out",
        "img-in",
        "json-out",
        "fn-out",
        "reason",
        "video-in"
      ]
    },
    "releasedAt": "2026-08-26",
    "creatorId": "zai"
  },
  "glm-5.2": {
    "id": "glm-5.2",
    "name": "GLM-5.2",
    "license": "mit",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "json-out",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 1e6,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-06-16",
    "creatorId": "zai"
  },
  "glm-5.1": {
    "id": "glm-5.1",
    "extends": "glm-5.2",
    "overrides": {
      "name": "GLM-5.1",
      "context": {
        "type": "token",
        "total": 2e5,
        "maxOutput": 128e3
      }
    },
    "releasedAt": "2026-04-07",
    "creatorId": "zai"
  },
  "glm-5v-turbo": {
    "id": "glm-5v-turbo",
    "name": "GLM-5V-Turbo",
    "license": "proprietary",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "img-in",
      "video-in",
      "fn-out",
      "reason"
    ],
    "context": {
      "type": "token",
      "total": 2e5,
      "maxOutput": 128e3
    },
    "releasedAt": "2026-04-01",
    "creatorId": "zai"
  },
  "zyphra/zonos3-small": {
    "id": "zyphra/zonos3-small",
    "name": "ZONOS3-Small",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "audio-in",
      "audio-out",
      "json-out",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 16384,
      "maxOutput": null
    },
    "aliases": [
      "Zyphra/ZONOS3-Small"
    ],
    "releasedAt": "2026-12-22",
    "creatorId": "zyphra"
  },
  "Zyphra/ZAYA1.5-8B-Diffusion": {
    "id": "Zyphra/ZAYA1.5-8B-Diffusion",
    "name": "ZAYA1.5 8B Diffusion",
    "license": "apache-2.0",
    "capabilities": [
      "chat",
      "txt-in",
      "txt-out",
      "reason",
      "fn-out"
    ],
    "context": {
      "type": "token",
      "total": 131072,
      "maxOutput": null
    },
    "languages": [
      "en"
    ],
    "creatorId": "zyphra"
  }
};
var providers = {
  "0g": {
    "id": "0g",
    "name": "0G Private Computer",
    "apiUrl": "https://router-api.0g.ai/v1",
    "apiDocsUrl": "https://pc.0g.ai/models/0gm-2.0",
    "models": [
      {
        "creator": "0g",
        "include": [
          "0gm-2.0"
        ]
      }
    ]
  },
  "alibaba-cloud": {
    "id": "alibaba-cloud",
    "name": "Alibaba Cloud Model Studio Decisions",
    "apiDocsUrl": "https://help.aliyun.com/en/model-studio/decision-model-api",
    "models": [
      {
        "creator": "alibaba-cloud",
        "include": [
          "decision-model"
        ]
      }
    ]
  },
  "alibaba-model-studio": {
    "id": "alibaba-model-studio",
    "name": "Alibaba Cloud Model Studio",
    "apiDocsUrl": "https://help.aliyun.com/en/model-studio/models",
    "models": [
      {
        "creator": "kuaishou",
        "include": [
          "kling-4.5-preview",
          "kling/kling-v4-flash-video-generation",
          "kling/kling-v4-flash-omni-reference-video-generation"
        ],
        "idOverrides": {
          "kling-4.5-preview": "kling/kling-v4.5-preview-video-generation"
        }
      },
      {
        "creator": "alibaba-cloud",
        "include": [
          "happywan",
          "happywan-prime",
          "wan3.0-video",
          "wan3.0-video-prime",
          "happyoyster-1.5-adventure",
          "happyshrimp-2.0"
        ]
      },
      {
        "creator": "qwen",
        "include": [
          "qwen-image-3.5",
          "qwen-image-3.0",
          "qwen-image-3.0-pro",
          "qwen4-max",
          "qwen3.8-omni-flash",
          "qwen3.7-plus",
          "qwen3.8-flash",
          "qwen3.7-text-embedding",
          "qwen-audio-3.1-understanding"
        ]
      },
      {
        "creator": "kimi",
        "include": [
          "kimi-k3.1-pro"
        ]
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4-Pro-0813",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4-Pro-0813": "deepseek-v4-pro-0813",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "deepseek-v4.1-flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek-v4.1-flash-1214"
        }
      }
    ]
  },
  "antdigital": {
    "id": "antdigital",
    "name": "Ant Digital DTMaaS",
    "apiUrl": "https://maas-api.antdigital.com/v1",
    "apiDocsUrl": "https://maas.antdigital.com/models",
    "models": [
      {
        "creator": "antgroup",
        "include": [
          "lingdt-decision-fast-1.0",
          "lingsante-medguard-4b"
        ]
      }
    ]
  },
  "antgroup": {
    "id": "antgroup",
    "name": "Ant Ling",
    "apiUrl": "https://api.ant-ling.com/v1",
    "apiDocsUrl": "https://developer.ant-ling.com/en/docs/api-reference/chat/openai",
    "pricing": {},
    "models": [
      {
        "creator": "antgroup",
        "include": "all",
        "exclude": [
          "inclusionAI/LLaDA3.0-Air-Preview",
          "inclusionAI/GroovaMusic",
          "inclusionAI/LLaDA3.0-Live",
          "inclusionAI/Duo-1.2-causal-base",
          "inclusionAI/Duo-1.2-distill",
          "inclusionAI/DT-OCR-1.0",
          "inclusionAI/Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1",
          "inclusionAI/Uni-Merge-Qwen3.5-0.8B-General-10in1",
          "inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1",
          "inclusionAI/Agent-Venus-35BA3B",
          "inclusionAI/Agent-Venus-125BA6B",
          "inclusionAI/LemonDecider-4B-preview",
          "inclusionAI/Skill-Venus-Embedding-0.6B",
          "inclusionAI/SingVL_S1_27B",
          "inclusionAI/ZwZ2-27B-Qwen3.8",
          "lingdt-decision-fast-1.0",
          "lingsante-medguard-4b",
          "inclusionAI/Ming-Image-0.2-Design",
          "inclusionAI/LingSante-3.1-air-VL",
          "inclusionAI/LingSante-3.1-flash"
        ],
        "idOverrides": {
          "inclusionAI/Ling-3.3-flash": "Ling-3.3-flash",
          "inclusionAI/Ling-3.2-air": "Ling-3.2-air"
        }
      }
    ]
  },
  "anthropic": {
    "id": "anthropic",
    "name": "Anthropic",
    "apiUrl": "https://api.anthropic.com/v1",
    "apiDocsUrl": "https://docs.anthropic.com/en/api",
    "pricing": {},
    "models": [
      {
        "creator": "anthropic",
        "include": "all",
        "exclude": [
          "claude-opus-5-6:batch",
          "claude-sonnet-5-6:batch",
          "claude-sonnet-4-5-20250929",
          "claude-opus-4-1-20250805",
          "claude-opus-4-20250514",
          "claude-sonnet-4-20250514"
        ]
      }
    ]
  },
  "assemblyai": {
    "id": "assemblyai",
    "name": "AssemblyAI",
    "apiUrl": "https://api.assemblyai.com",
    "apiDocsUrl": "https://www.assemblyai.com/docs/getting-started/models",
    "models": [
      {
        "creator": "assemblyai",
        "include": [
          "assemblyai-stt-3-7",
          "assemblyai-stt-3-7-realtime",
          "assemblyai-stt-3-7-realtime-agent",
          "universal-3-6-pro"
        ]
      }
    ]
  },
  "aws": {
    "id": "aws",
    "name": "Amazon Web Services",
    "apiUrl": "https://bedrock-runtime.us-east-1.amazonaws.com",
    "apiDocsUrl": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html",
    "pricing": {},
    "models": [
      {
        "creator": "aws",
        "include": "all",
        "exclude": [
          "amazon.rerank-v1:0"
        ],
        "idOverrides": {
          "amazon.ergo-1.0": "us.amazon.ergo-1.0"
        }
      }
    ]
  },
  "azure": {
    "id": "azure",
    "name": "Azure",
    "apiUrl": "",
    "apiDocsUrl": "https://learn.microsoft.com/en-us/azure/ai-services/openai/reference",
    "pricing": {},
    "models": [
      {
        "creator": "microsoft",
        "include": [
          "Microsoft-Decision-1.1"
        ]
      },
      {
        "creator": "anthropic",
        "include": [
          "claude-opus-5-6",
          "claude-sonnet-5-6"
        ]
      },
      {
        "creator": "openai",
        "include": [
          "gpt-live-1.2"
        ]
      },
      {
        "creator": "meta",
        "include": [
          "muse-wonder-1.0",
          "muse-spark-1.3",
          "muse-ember-1.1"
        ]
      }
    ]
  },
  "azure-speech": {
    "id": "azure-speech",
    "name": "Azure Speech",
    "apiDocsUrl": "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-transcribe",
    "models": [
      {
        "creator": "microsoft",
        "include": [
          "MAI-Transcribe-2.5"
        ]
      }
    ]
  },
  "baidu": {
    "id": "baidu",
    "name": "Baidu Qianfan",
    "apiUrl": "https://api.baiduqianfan.ai/v1",
    "apiDocsUrl": "https://intl.cloud.baidu.com/en/doc/qianfan/s/7m95lyy43-intl-en",
    "pricing": {},
    "models": [
      {
        "creator": "baidu",
        "include": "all",
        "exclude": [
          "baidu/ERNIE-4.5-21B-A3B-Thinking",
          "baidu/ERNIE-5.5-Flash-Base",
          "ernie-light-dt-1.0",
          "ernie-wizshot-me"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-v4-pro",
          "deepseek-v4-flash"
        ]
      }
    ]
  },
  "baidu-qianfan-cn": {
    "id": "baidu-qianfan-cn",
    "name": "Baidu Qianfan (China)",
    "apiUrl": "https://qianfan.baidubce.com/v2",
    "apiDocsUrl": "https://cloud.baidu.com/doc/qianfan-docs/s/7m95lyy43",
    "pricing": {},
    "models": [
      {
        "creator": "baidu",
        "include": [
          "ernie-5.5-flash-preview",
          "ernie-light-dt-1.0",
          "ernie-wizshot-me"
        ]
      }
    ]
  },
  "baseten": {
    "id": "baseten",
    "name": "Baseten",
    "apiUrl": "https://inference.baseten.co/v1",
    "apiDocsUrl": "https://www.baseten.co/resources/changelog/bison-1-and-groundhog-1-available-on-baseten/",
    "pricing": {},
    "models": [
      {
        "creator": "nvidia",
        "include": [
          "nvidia/nemotron-3.5-super-vl-120b-a12b"
        ],
        "idOverrides": {
          "nvidia/nemotron-3.5-super-vl-120b-a12b": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B"
        }
      },
      {
        "creator": "baseten",
        "include": [
          "decision-models/baseten-bison-latest",
          "decision-models/baseten-groundhog-latest"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": "deepseek-ai/DeepSeek-V4.1-Flash-1017-Fast"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4",
          "zai-org/GLM-5.3-Fast"
        ],
        "idOverrides": {
          "glm-5.4": "zai-org/GLM-5.4"
        }
      }
    ]
  },
  "beatapi": {
    "id": "beatapi",
    "name": "BeatAPI",
    "apiUrl": "https://api.beatapi.io/v1",
    "apiDocsUrl": "https://docs.beatapi.io/api-reference/video-api/seedance-2-6",
    "models": [
      {
        "creator": "bytedance",
        "include": [
          "doubao-seedance-2-6-261215",
          "dreamina-seedance-2-6-flash-261215"
        ],
        "idOverrides": {
          "doubao-seedance-2-6-261215": "seedance-2.6",
          "dreamina-seedance-2-6-flash-261215": "seedance-2.6-flash"
        }
      }
    ]
  },
  "bedrock-eu": {
    "id": "bedrock-eu",
    "name": "Amazon Bedrock EU",
    "apiDocsUrl": "https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-fable-5-2.html",
    "models": [
      {
        "creator": "anthropic",
        "include": [
          "claude-fable-5-2"
        ],
        "idOverrides": {
          "claude-fable-5-2": "eu.anthropic.claude-fable-5-2"
        }
      }
    ]
  },
  "bedrock-global": {
    "id": "bedrock-global",
    "name": "Amazon Bedrock Global",
    "apiUrl": "https://bedrock-runtime.us-east-1.amazonaws.com",
    "apiDocsUrl": "https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-moonshot-ai-kimi-k3-2-flash.html",
    "models": [
      {
        "creator": "kimi",
        "include": [
          "k3.2-flash"
        ],
        "idOverrides": {
          "k3.2-flash": "global.moonshotai.kimi-k3.2-flash"
        }
      }
    ]
  },
  "bedrock-india": {
    "id": "bedrock-india",
    "name": "Amazon Bedrock India",
    "apiDocsUrl": "https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-sonnet-5-6.html",
    "models": [
      {
        "creator": "anthropic",
        "include": [
          "claude-sonnet-5-6"
        ],
        "idOverrides": {
          "claude-sonnet-5-6": "in.anthropic.claude-sonnet-5-6"
        }
      }
    ]
  },
  "bedrock": {
    "id": "bedrock",
    "name": "AWS Bedrock",
    "apiUrl": "https://bedrock-runtime.us-east-1.amazonaws.com",
    "apiDocsUrl": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html",
    "pricing": {},
    "models": [
      {
        "creator": "kimi",
        "include": [
          "k3.2-flash"
        ],
        "idOverrides": {
          "k3.2-flash": "us.moonshotai.kimi-k3.2-flash"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4"
        ],
        "idOverrides": {
          "glm-5.4": "us.zai.glm-5.4"
        }
      },
      {
        "creator": "cohere",
        "include": [
          "embed-english-v3.0",
          "embed-multilingual-v3.0"
        ],
        "idOverrides": {
          "embed-english-v3.0": "cohere.embed-english-v3",
          "embed-multilingual-v3.0": "cohere.embed-multilingual-v3"
        }
      },
      {
        "creator": "aws",
        "include": "all",
        "exclude": [
          "amazon.rerank-v1:0"
        ],
        "idOverrides": {
          "amazon.ergo-1.0": "us.amazon.ergo-1.0"
        }
      },
      {
        "creator": "openai",
        "include": [
          "gpt-6.3-astra",
          "gpt-6.2-astra",
          "gpt-6.2-sol"
        ],
        "idPrefix": "us.openai."
      },
      {
        "creator": "anthropic",
        "include": [
          "claude-opus-5-6",
          "claude-sonnet-5-6",
          "claude-mythos-5-2",
          "claude-fable-5-2",
          "claude-haiku-5-5",
          "claude-sonnet-4-5-20250929",
          "claude-sonnet-5-5",
          "claude-opus-5-5",
          "claude-opus-5"
        ],
        "idOverrides": {
          "claude-opus-5-6": "global.anthropic.claude-opus-5-6",
          "claude-sonnet-5-6": "global.anthropic.claude-sonnet-5-6",
          "claude-mythos-5-2": "anthropic.claude-mythos-5-2",
          "claude-sonnet-4-5-20250929": "us.anthropic.claude-sonnet-4-5-20250929-v1:0",
          "claude-fable-5-2": "anthropic.claude-fable-5-2",
          "claude-opus-5": "anthropic.claude-opus-5",
          "claude-opus-5-5": "anthropic.claude-opus-5-5",
          "claude-sonnet-5-5": "anthropic.claude-sonnet-5-5",
          "claude-haiku-5-5": "anthropic.claude-haiku-5-5"
        }
      }
    ]
  },
  "bedrock-rerank": {
    "id": "bedrock-rerank",
    "name": "Amazon Bedrock Rerank",
    "apiUrl": "https://bedrock-agent-runtime.us-west-2.amazonaws.com",
    "apiDocsUrl": "https://docs.aws.amazon.com/bedrock/latest/userguide/rerank-supported.html",
    "models": [
      {
        "creator": "aws",
        "include": [
          "amazon.rerank-v1:0"
        ]
      }
    ]
  },
  "black-forest-labs": {
    "id": "black-forest-labs",
    "name": "Black Forest Labs",
    "apiUrl": "https://api.bfl.ai/v1",
    "apiDocsUrl": "https://docs.bfl.ml/quick_start/introduction"
  },
  "byteplus-ark": {
    "id": "byteplus-ark",
    "name": "BytePlus ModelArk",
    "apiUrl": "https://ark.ap-southeast.bytepluses.com/api/v3",
    "apiDocsUrl": "https://docs.byteplus.com/en/docs/ModelArk/seedream-5-5",
    "pricing": {},
    "models": [
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214",
          "deepseek-v4-1-flash-economy-261214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek-v4-1-flash-261214"
        }
      },
      {
        "creator": "bytedance",
        "include": [
          "doubao-seedance-2-6-261215",
          "doubao-seed-audio-1-5-261128",
          "doubao-seedance-2-5-flash-261115",
          "doubao-seedream-5-5-261028"
        ],
        "idOverrides": {
          "doubao-seedance-2-6-261215": "dreamina-seedance-2-6-261215",
          "doubao-seed-audio-1-5-261128": "dola-seed-audio-1-5-261128",
          "doubao-seedream-5-5-261028": "dola-seedream-5-5-261028",
          "doubao-seedance-2-5-flash-261115": "dreamina-seedance-2-5-flash-261115"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4"
        ],
        "idOverrides": {
          "glm-5.4": "glm-5-4-261123"
        }
      }
    ]
  },
  "cerebras": {
    "id": "cerebras",
    "name": "Cerebras",
    "apiUrl": "https://api.cerebras.ai/v1",
    "apiDocsUrl": "https://inference-docs.cerebras.ai/models/overview",
    "models": [
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Small"
        ],
        "idOverrides": {
          "thinkingmachines/Inkling-2-Small": "inkling-2-small"
        }
      }
    ]
  },
  "chutes": {
    "id": "chutes",
    "name": "Chutes",
    "apiUrl": "https://llm.chutes.ai/v1",
    "apiDocsUrl": "https://llm.chutes.ai/v1/models",
    "models": [
      {
        "creator": "meta",
        "include": [
          "meta-models/Muse-Glimmer-1.5-30B:tee"
        ],
        "idOverrides": {
          "meta-models/Muse-Glimmer-1.5-30B:tee": "meta/Muse-Glimmer-1.5-30B-TEE"
        }
      },
      {
        "creator": "tencent",
        "include": [
          "tencent/Hy4.1-flash:tee"
        ],
        "idOverrides": {
          "tencent/Hy4.1-flash:tee": "tencent/Hy4.1-Flash-TEE"
        }
      }
    ]
  },
  "cloudflare-workers-ai": {
    "id": "cloudflare-workers-ai",
    "name": "Cloudflare Workers AI",
    "apiDocsUrl": "https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/",
    "models": [
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "@cf/deepseek-ai/deepseek-v4.1-flash-1214"
        }
      },
      {
        "creator": "cloudflare",
        "include": [
          "@cf/cloudflare/clef-2"
        ]
      },
      {
        "creator": "meta",
        "include": [
          "muse-ember-1.1"
        ],
        "idPrefix": "meta/"
      },
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Small"
        ],
        "idOverrides": {
          "thinkingmachines/Inkling-2-Small": "@cf/thinkingmachines/inkling-2-small"
        }
      },
      {
        "creator": "minimax",
        "include": [
          "MiniMax-H3",
          "MiniMax-H3-Max",
          "MiniMax-H3-Image",
          "MiniMax-H3-Image-Highspeed",
          "MiniMax-H3-Highspeed",
          "MiniMax-H3-Lite"
        ],
        "idOverrides": {
          "MiniMax-H3": "minimax/h3",
          "MiniMax-H3-Max": "minimax/h3-max",
          "MiniMax-H3-Image": "minimax/h3-image",
          "MiniMax-H3-Image-Highspeed": "minimax/h3-image-highspeed",
          "MiniMax-H3-Highspeed": "minimax/h3-highspeed",
          "MiniMax-H3-Lite": "minimax/h3-lite"
        }
      }
    ]
  },
  "cohere": {
    "id": "cohere",
    "name": "Cohere",
    "apiUrl": "https://api.cohere.ai/v1",
    "apiDocsUrl": "https://docs.cohere.com/reference",
    "pricing": {},
    "models": [
      {
        "creator": "cohere",
        "include": "all",
        "exclude": [
          "CohereLabs/North-Micro-Vision-Instruct"
        ]
      }
    ]
  },
  "computrix": {
    "id": "computrix",
    "name": "Computrix",
    "apiUrl": "https://maas-api.computrix.ai/v1",
    "apiDocsUrl": "https://github.com/inclusionAI/LingSante-MedGuard#single-api-call",
    "models": [
      {
        "creator": "antgroup",
        "include": [
          "lingsante-medguard-4b"
        ]
      }
    ]
  },
  "databricks": {
    "id": "databricks",
    "name": "Databricks Unity Gateway",
    "apiDocsUrl": "https://docs.databricks.com/aws/en/release-notes/product/2026/december#amazon-ergo-10-is-now-available-on-unity-gateway",
    "models": [
      {
        "creator": "google",
        "include": [
          "gemini-helium"
        ],
        "idOverrides": {
          "gemini-helium": "system.ai.gemini-helium"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-fast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "system.ai.deepseek-v4-1-flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-fast": "system.ai.deepseek-v4-1-flash-1214-fast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "system.ai.deepseek-v4-1-flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": "system.ai.deepseek-v4-1-flash-1017-fast"
        }
      },
      {
        "creator": "anthropic",
        "include": [
          "claude-opus-5-6",
          "claude-sonnet-5-6"
        ],
        "idOverrides": {
          "claude-opus-5-6": "system.ai.claude-opus-5-6",
          "claude-sonnet-5-6": "system.ai.claude-sonnet-5-6"
        }
      },
      {
        "creator": "aws",
        "include": [
          "amazon.ergo-1.0"
        ],
        "idOverrides": {
          "amazon.ergo-1.0": "system.ai.amazon-ergo-1-0"
        }
      }
    ]
  },
  "deepgram": {
    "id": "deepgram",
    "name": "Deepgram",
    "apiUrl": "https://api.deepgram.com",
    "apiDocsUrl": "https://developers.deepgram.com/docs/models-languages-overview",
    "models": [
      {
        "creator": "deepgram",
        "include": [
          "nova-3",
          "nova-3-medical",
          "flux-general-en-v1.0",
          "flux-general-multi-v1.0",
          "flux-general-en-v1.5",
          "flux-general-multi-v1.5"
        ]
      }
    ]
  },
  "deepinfra-decisions": {
    "id": "deepinfra-decisions",
    "name": "DeepInfra Decisions",
    "apiUrl": "https://api.deepinfra.com/v1",
    "apiDocsUrl": "https://deepinfra.com/blog/nvidia-nemotron-3-5-decision-release",
    "models": [
      {
        "creator": "nvidia",
        "include": [
          "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4"
        ]
      }
    ]
  },
  "deepinfra": {
    "id": "deepinfra",
    "name": "DeepInfra",
    "apiUrl": "https://api.deepinfra.com/v1/openai",
    "apiDocsUrl": "https://deepinfra.com/inclusionAI/LingSante-3.1-air-VL/api",
    "models": [
      {
        "creator": "salesforce",
        "include": [
          "salesforce-sovereign-intelligence/SOV-Omni-1-Mini"
        ]
      },
      {
        "creator": "tencent",
        "include": [
          "tencent/Hy4.1-flash"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ]
      },
      {
        "creator": "antgroup",
        "include": [
          "inclusionAI/Ling-3.3-flash",
          "inclusionAI/LingSante-3.1-air-VL",
          "Ling-3.2-flash"
        ],
        "idOverrides": {
          "Ling-3.2-flash": "inclusionAI/Ling-3.2-flash"
        }
      }
    ]
  },
  "deepseek": {
    "id": "deepseek",
    "name": "DeepSeek",
    "apiUrl": "https://api.deepseek.com/v1",
    "apiDocsUrl": "https://platform.deepseek.com/docs",
    "pricing": {},
    "models": [
      {
        "creator": "deepseek",
        "include": [
          "deepseek-flash",
          "deepseek-v4-pro"
        ]
      }
    ]
  },
  "elevenlabs": {
    "id": "elevenlabs",
    "name": "ElevenLabs",
    "apiUrl": "https://api.elevenlabs.io/v1",
    "apiDocsUrl": "https://elevenlabs.io/docs/api-reference/speech-to-speech/convert",
    "models": [
      {
        "creator": "elevenlabs",
        "include": [
          "eleven_voice_changer_v2",
          "eleven_lipsync_v1"
        ]
      }
    ]
  },
  "fal": {
    "id": "fal",
    "name": "fal",
    "apiUrl": "https://queue.fal.run",
    "apiDocsUrl": "https://fal.ai/models/tbc/mischief/mischief-2/image-to-video/api",
    "models": [
      {
        "creator": "qwen",
        "include": [
          "qwen-image-3.5",
          "alibaba/qwen-image-3.5/text-to-image"
        ],
        "idOverrides": {
          "qwen-image-3.5": "alibaba/qwen-image-3.5/edit"
        }
      },
      {
        "creator": "krea",
        "include": [
          "image/krea/krea-2/medium",
          "image/krea/krea-2/large",
          "krea/v2/medium/turbo/image-to-image"
        ],
        "idOverrides": {
          "image/krea/krea-2/medium": "krea/v2/medium/image-to-image",
          "image/krea/krea-2/large": "krea/v2/large/image-to-image"
        }
      },
      {
        "creator": "tbc",
        "include": [
          "tbc/mischief-2"
        ],
        "idOverrides": {
          "tbc/mischief-2": "tbc/mischief/mischief-2/image-to-video"
        }
      }
    ]
  },
  "fireworks-ai": {
    "id": "fireworks-ai",
    "name": "Fireworks AI",
    "apiUrl": "https://api.fireworks.ai/inference/v1",
    "apiDocsUrl": "https://fireworks.ai/models/deepseek-ai/deepseek-v4p1-flash-1214",
    "models": [
      {
        "creator": "zai",
        "include": [
          "accounts/fireworks/routers/glm-5p4-spot",
          "glm-5.4",
          "accounts/fireworks/routers/glm-5p3-flash-ultrafast"
        ],
        "idOverrides": {
          "glm-5.4": "accounts/fireworks/models/glm-5p4"
        }
      },
      {
        "creator": "minimax",
        "include": [
          "MiniMax-M3.1-Flash",
          "accounts/fireworks/routers/minimax-m3p1-flash-spot"
        ],
        "idOverrides": {
          "MiniMax-M3.1-Flash": "accounts/fireworks/models/minimax-m3p1-flash"
        }
      },
      {
        "creator": "meta",
        "include": [
          "meta-models/Muse-Spark-Open-816B-A42B",
          "accounts/fireworks/routers/muse-spark-open-ultrafast"
        ],
        "idOverrides": {
          "meta-models/Muse-Spark-Open-816B-A42B": "accounts/fireworks/models/muse-spark-open"
        }
      },
      {
        "creator": "kimi",
        "include": [
          "accounts/fireworks/routers/kimi-k3p1-pro-ultrafast",
          "accounts/fireworks/routers/kimi-k3p1-pro-flex",
          "accounts/fireworks/routers/kimi-k3p2-flash-flex",
          "accounts/fireworks/routers/kimi-k3p2-flash-spot",
          "kimi-k3.1-pro",
          "k3.2-flash"
        ],
        "idOverrides": {
          "kimi-k3.1-pro": "accounts/fireworks/models/kimi-k3p1-pro",
          "k3.2-flash": "accounts/fireworks/models/kimi-k3p2-flash"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-ultrafast",
          "accounts/fireworks/routers/deepseek-v4p1-flash-1214-spot",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": "accounts/fireworks/routers/deepseek-v4p1-flash-1017-ultrafast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-ultrafast": "accounts/fireworks/routers/deepseek-v4p1-flash-1214-ultrafast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "accounts/fireworks/models/deepseek-v4p1-flash-1214"
        }
      }
    ]
  },
  "fish-audio": {
    "id": "fish-audio",
    "name": "Fish Audio",
    "apiUrl": "https://api.fish.audio/v1",
    "apiDocsUrl": "https://docs.fish.audio/api-reference/introduction",
    "pricing": {},
    "models": [
      {
        "creator": "fish-audio",
        "include": [
          "realtime-1-mini",
          "s2.1-pro",
          "drama-3",
          "s3-pro",
          "transcribe-2-pro",
          "transcribe-stream-2"
        ]
      }
    ]
  },
  "fortytwo": {
    "id": "fortytwo",
    "name": "Fortytwo",
    "apiUrl": "https://api.fortytwo.network/v1",
    "apiDocsUrl": "https://docs.fortytwo.network/docs/models",
    "models": [
      {
        "creator": "fortytwo",
        "include": [
          "fortytwo/laser-blue"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek/deepseek-v4.1-flash-1214"
        }
      },
      {
        "creator": "qwen",
        "include": [
          "qwen4-35b-a3b"
        ],
        "idOverrides": {
          "qwen4-35b-a3b": "qwen/qwen4-35b-a3b"
        }
      }
    ]
  },
  "general-reasoning": {
    "id": "general-reasoning",
    "name": "General Reasoning",
    "apiUrl": "https://api.gr.inc/v1",
    "apiDocsUrl": "https://www.gr.inc/releases/relic#api",
    "models": [
      {
        "creator": "general-reasoning",
        "include": [
          "relic-y2k-20b-chat"
        ]
      }
    ]
  },
  "google-enterprise": {
    "id": "google-enterprise",
    "name": "Gemini Enterprise Agent Platform",
    "apiUrl": "https://aiplatform.googleapis.com/v1",
    "apiDocsUrl": "https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/overview",
    "pricing": {},
    "models": [
      {
        "creator": "anthropic",
        "include": [
          "claude-opus-5-6",
          "claude-sonnet-5-6"
        ]
      },
      {
        "creator": "openai",
        "include": [
          "gpt-6.3-astra"
        ]
      },
      {
        "creator": "google",
        "include": [
          "gemini-helium",
          "gemini-4-neon-cyber-permissive",
          "gemini-3.8-live",
          "gemini-nano-banana-3",
          "gemini-transcribe-1",
          "gemini-transcribe-live-1",
          "gemini-decision-2"
        ]
      },
      {
        "creator": "meta",
        "include": [
          "muse-ember-1.1"
        ]
      }
    ]
  },
  "google": {
    "id": "google",
    "name": "Google",
    "apiUrl": "https://generativelanguage.googleapis.com/v1",
    "apiDocsUrl": "https://ai.google.dev/docs",
    "pricing": {},
    "models": [
      {
        "creator": "google",
        "include": "all",
        "exclude": [
          "gemini-helium:batch",
          "google/embeddinggemma-biomed",
          "google/embeddinggemma-2",
          "gemini-3-pro-preview",
          "gemini-4-argon",
          "gemini-3.1-flash-lite-preview",
          "gemini-omni-1.1-flash",
          "gemini-2.5-pro",
          "gemini-2.5-flash",
          "gemini-2.5-pro-preview-06-05",
          "gemini-2.5-flash-preview-09-2025",
          "gemini-2.5-flash-lite-preview-09-2025",
          "gemini-2.0-flash",
          "gemini-2.0-flash-lite",
          "gemini-embedding-2-preview",
          "gemini-3.1-flash-image-preview",
          "gemini-3-pro-image-preview",
          "imagen-3.0-generate-002",
          "imagen-4.0-generate-001",
          "imagen-4.0-ultra-generate-001",
          "imagen-4.0-fast-generate-001",
          "veo-2.0-generate-001",
          "veo-3.0-generate-preview",
          "veo-3.0-generate-001",
          "veo-3.0-fast-generate-001",
          "veo-3.1-generate-preview",
          "veo-3.1-fast-generate-preview",
          "veo-3.1-lite-generate-preview",
          "gemini-omni-flash-preview",
          "gemini-4-neon:batch",
          "gemini-4-neon-cyber-permissive"
        ]
      }
    ]
  },
  "grok": {
    "id": "grok",
    "name": "Grok API",
    "apiUrl": "https://api.grok.com/v1",
    "apiDocsUrl": "https://docs.grok.com/developers/grok-5-beta",
    "models": [
      {
        "creator": "xai",
        "include": [
          "grok-5-beta"
        ]
      }
    ]
  },
  "groq": {
    "id": "groq",
    "name": "Groq",
    "apiUrl": "https://api.groq.com/openai/v1",
    "apiDocsUrl": "https://console.groq.com/docs/api-reference",
    "pricing": {},
    "models": [
      {
        "creator": "meta",
        "include": [
          "llama-3.1-8b-instant",
          "llama-3.3-70b-versatile",
          "meta-llama/llama-4-maverick-17b-128e-instruct",
          "meta-llama/llama-4-scout-17b-16e-instruct",
          "meta-llama/llama-prompt-guard-2-22m",
          "meta-llama/llama-prompt-guard-2-86m"
        ]
      },
      {
        "creator": "openai",
        "include": [
          "gpt-oss-120b",
          "gpt-oss-20b",
          "whisper-1"
        ]
      }
    ]
  },
  "hugging-face": {
    "id": "hugging-face",
    "name": "Hugging Face Inference Providers",
    "apiUrl": "https://router.huggingface.co/v1",
    "apiDocsUrl": "https://huggingface.co/docs/inference-providers/routing",
    "models": [
      {
        "creator": "zai",
        "include": [
          "glm-5.4"
        ],
        "idOverrides": {
          "glm-5.4": "zai-org/GLM-5.4"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ]
      },
      {
        "creator": "qwen",
        "include": [
          "Qwen/Qwen3.8-27B"
        ]
      }
    ]
  },
  "inworld-audio": {
    "id": "inworld-audio",
    "name": "Inworld Speech",
    "apiUrl": "https://api.inworld.ai",
    "apiDocsUrl": "https://docs.inworld.ai/models",
    "models": [
      {
        "creator": "inworld",
        "include": [
          "inworld/inworld-stt-1.5",
          "inworld-tts-2",
          "inworld-tts-2-flash"
        ]
      }
    ]
  },
  "inworld": {
    "id": "inworld",
    "name": "Inworld Inference",
    "apiUrl": "https://api.inworld.ai/v1",
    "apiDocsUrl": "https://docs.inworld.ai/router/responses",
    "models": [
      {
        "creator": "meta",
        "include": [
          "meta-models/Muse-Glimmer-1.5-30B"
        ],
        "idOverrides": {
          "meta-models/Muse-Glimmer-1.5-30B": "inworld/models/muse-glimmer-1.5"
        }
      }
    ]
  },
  "juice": {
    "id": "juice",
    "name": "Juice",
    "apiUrl": "https://api.tryjuice.ai/v1",
    "apiDocsUrl": "https://tryjuice.ai/platform/docs/generations",
    "models": [
      {
        "creator": "magicpath",
        "include": [
          "juice-1"
        ]
      }
    ]
  },
  "kimi-code": {
    "id": "kimi-code",
    "name": "Kimi Code",
    "apiUrl": "https://api.kimi.ai/coding/",
    "apiDocsUrl": "https://www.kimi.com/code/docs/en/third-party-tools/claude-code.html",
    "models": [
      {
        "creator": "kimi",
        "include": [
          "k3.2-flash"
        ]
      }
    ]
  },
  "kimi": {
    "id": "kimi",
    "name": "Moonshot AI",
    "apiUrl": "https://api.moonshot.ai/v1",
    "apiDocsUrl": "https://platform.moonshot.ai/docs",
    "pricing": {},
    "models": [
      {
        "creator": "kimi",
        "include": [
          "k3.2-flash",
          "kimi-k3.1-pro",
          "kimi-k3",
          "kimi-k2.7-code",
          "kimi-k2.6"
        ],
        "idOverrides": {
          "k3.2-flash": "kimi-k3.2-flash"
        }
      }
    ]
  },
  "kling-ai": {
    "id": "kling-ai",
    "name": "Kling AI",
    "apiUrl": "https://api-singapore.klingai.com",
    "apiDocsUrl": "https://docs.qingque.cn/d/home/eZQBGBxcjuYxcvVEF5y4g768H?identityId=2W41rGHryho",
    "models": [
      {
        "creator": "kuaishou",
        "include": [
          "kling-4.5-preview"
        ]
      }
    ]
  },
  "krafton": {
    "id": "krafton",
    "name": "KRAFTON Raon",
    "apiUrl": "https://raon-api.krafton.ai/v1",
    "apiDocsUrl": "https://raon-mini.krafton.ai/en/docs/models",
    "models": [
      {
        "creator": "krafton",
        "include": [
          "raon-1-mini"
        ]
      }
    ]
  },
  "krea": {
    "id": "krea",
    "name": "Krea",
    "apiUrl": "https://api.krea.ai/generate",
    "apiDocsUrl": "https://www.krea.ai/app/api/models/image/krea/krea-3/api",
    "models": [
      {
        "creator": "krea",
        "include": [
          "image/krea/krea-2/medium",
          "image/krea/krea-2/large",
          "image/krea/krea-3"
        ]
      }
    ]
  },
  "lgai": {
    "id": "lgai",
    "name": "EXAONE API Platform",
    "apiUrl": "https://api.exaone.ai/v1",
    "apiDocsUrl": "https://docs.exaone.ai/en/docs/overview",
    "pricing": {}
  },
  "liquid-decisions": {
    "id": "liquid-decisions",
    "name": "Liquid AI Decisions",
    "apiUrl": "https://api.liquid.ai/decisions/v1",
    "apiDocsUrl": "https://www.liquid.ai/blog/d1-2",
    "models": [
      {
        "creator": "liquid",
        "include": [
          "d1.3-ultra",
          "d1.2",
          "d1.2-ultra"
        ]
      }
    ]
  },
  "liquid": {
    "id": "liquid",
    "name": "Liquid AI",
    "apiUrl": "https://api.liquid.ai/openai/v1",
    "apiDocsUrl": "https://docs.liquid.ai/api/overview",
    "pricing": {},
    "models": [
      {
        "creator": "liquid",
        "include": "all",
        "exclude": [
          "d1.3-ultra",
          "d1.3",
          "d1.2",
          "d1.2-ultra"
        ]
      }
    ]
  },
  "livekit": {
    "id": "livekit",
    "name": "LiveKit Inference",
    "apiDocsUrl": "https://docs.livekit.io/agents/models/decision/",
    "models": [
      {
        "creator": "google",
        "include": [
          "gemini-decision-2"
        ],
        "idOverrides": {
          "gemini-decision-2": "google/gemini-decision-2"
        }
      },
      {
        "creator": "microsoft",
        "include": [
          "Microsoft-Decision-1.1"
        ],
        "idOverrides": {
          "Microsoft-Decision-1.1": "microsoft/decision-1"
        }
      },
      {
        "creator": "openai",
        "include": [
          "gpt-6-luna"
        ],
        "idOverrides": {
          "gpt-6-luna": "openai/gpt-6-luna-decisions"
        }
      }
    ]
  },
  "llm-gateway": {
    "id": "llm-gateway",
    "name": "LLM Gateway",
    "apiUrl": "https://api.llmgateway.io/v1",
    "apiDocsUrl": "https://llmgateway.io/models/deepseek-v4-pro-0813",
    "models": [
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4-Pro-0813",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "deepseek-v4.1-flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek-v4.1-flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": "deepseek-v4.1-flash-1017-ultrafast",
          "deepseek-ai/DeepSeek-V4-Pro-0813": "deepseek-v4-pro-0813"
        }
      }
    ]
  },
  "ltx": {
    "id": "ltx",
    "name": "LTX API",
    "apiUrl": "https://api.ltx.io/v2",
    "apiDocsUrl": "https://docs.ltx.io/welcome/",
    "models": [
      {
        "creator": "lightricks",
        "include": [
          "video-alpha-gen",
          "video-layout-to-render",
          "video-to-video-hdr"
        ]
      }
    ]
  },
  "meituan": {
    "id": "meituan",
    "name": "LongCat",
    "apiUrl": "https://api.longcat.chat/openai/v1",
    "apiDocsUrl": "https://longcat.chat/platform/docs/",
    "pricing": {},
    "models": [
      {
        "creator": "meituan",
        "include": [
          "LongCat-2.5"
        ]
      }
    ]
  },
  "meta": {
    "id": "meta",
    "name": "Meta Model API",
    "apiUrl": "https://api.meta.ai/v1",
    "apiDocsUrl": "https://dev.meta.ai/docs/",
    "pricing": {},
    "models": [
      {
        "creator": "meta",
        "include": [
          "muse-realtime-voice-1.0",
          "muse-image-2.0",
          "muse-video-2.0",
          "muse-ember-1.1",
          "muse-ember-1.0",
          "muse-wonder-1.0",
          "muse-spark-1.3",
          "muse-image-1.0",
          "muse-voice-transcribe-1.0",
          "muse-spark-1.1",
          "muse-spark-1.2"
        ]
      }
    ]
  },
  "minimax": {
    "id": "minimax",
    "name": "MiniMax",
    "apiUrl": "https://api.minimax.io/v1",
    "apiDocsUrl": "https://platform.minimax.io/docs/api-reference/api-overview",
    "pricing": {},
    "models": [
      {
        "creator": "minimax",
        "include": "all",
        "exclude": [
          "accounts/fireworks/routers/minimax-m3p1-flash-spot"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "DeepSeek-Flash"
        }
      }
    ]
  },
  "mistral": {
    "id": "mistral",
    "name": "Mistral",
    "apiUrl": "https://api.mistral.ai/v1",
    "apiDocsUrl": "https://docs.mistral.ai/",
    "pricing": {},
    "models": [
      {
        "creator": "mistral",
        "include": "all",
        "exclude": [
          "voxtral-mini-transcribe-3-1:batch",
          "voxtral-small-transcribe-3-1:batch",
          "mistral-ocr-4-0",
          "mistralai/Mistral-Multimodal-Embed-1B"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1017"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "deepseek-v4-1-flash-1017"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.3",
          "glm-5.3-flash"
        ],
        "idOverrides": {
          "glm-5.3": "zai-glm-5-3",
          "glm-5.3-flash": "zai-glm-5-3-flash"
        }
      }
    ]
  },
  "nace-ai": {
    "id": "nace-ai",
    "name": "Nace.AI Drex",
    "apiUrl": "https://console.nace.ai/v1",
    "apiDocsUrl": "https://console.nace.ai/docs/drex/reference/models",
    "models": [
      {
        "creator": "nace-ai",
        "include": [
          "drex-max-v2.5",
          "drex-max-v2"
        ]
      }
    ]
  },
  "near-ai": {
    "id": "near-ai",
    "name": "NEAR AI Cloud",
    "apiUrl": "https://cloud-api.near.ai/v1",
    "apiDocsUrl": "https://near.ai/models/levanto/sage2",
    "models": [
      {
        "creator": "levanto",
        "include": [
          "levanto/sage2"
        ]
      }
    ]
  },
  "nipux": {
    "id": "nipux",
    "name": "Nipux",
    "apiUrl": "https://api.nipux.com/v1",
    "apiDocsUrl": "https://app.nipux.com/docs",
    "models": [
      {
        "creator": "nipux",
        "include": [
          "blitz-1"
        ]
      }
    ]
  },
  "novita": {
    "id": "novita",
    "name": "Novita AI",
    "apiUrl": "https://api.novita.ai/openai",
    "apiDocsUrl": "https://blogs.novita.ai/deepseek-v4-1-flash-1214-on-novita-ai/",
    "models": [
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek/deepseek-v4.1-flash-1214"
        }
      }
    ]
  },
  "nvidia": {
    "id": "nvidia",
    "name": "NVIDIA NIM",
    "apiUrl": "https://integrate.api.nvidia.com/v1",
    "apiDocsUrl": "https://docs.api.nvidia.com/nim/reference/llm-apis",
    "pricing": {},
    "models": [
      {
        "creator": "nvidia",
        "include": "all",
        "exclude": [
          "nvidia/Nemotron-Labs-Cascade-3-30B-A3B",
          "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16",
          "nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4",
          "nvidia/nemotron-3.5-decision-8b:free",
          "nvidia/Nemotron-Labs-Agent-Context-Aware-Rerank-4B",
          "nvidia/NVIDIA-Nemotron-3.5-Bolt-E2B-BF16",
          "nvidia/nemotron-3.5-rerank-1b",
          "nvidia/Nemotron-Labs-Image-30B-A3B",
          "nvidia/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB",
          "nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16"
        ]
      }
    ]
  },
  "nvidia-retrieval": {
    "id": "nvidia-retrieval",
    "name": "NVIDIA NIM Retrieval",
    "apiUrl": "https://ai.api.nvidia.com/v1/retrieval",
    "apiDocsUrl": "https://build.nvidia.com/nvidia/nemotron-3_5-rerank-1b/apireference",
    "pricing": {},
    "models": [
      {
        "creator": "nvidia",
        "include": [
          "nvidia/nemotron-3.5-rerank-1b"
        ]
      }
    ]
  },
  "ollama-cloud": {
    "id": "ollama-cloud",
    "name": "Ollama Cloud",
    "apiUrl": "https://ollama.com/api",
    "apiDocsUrl": "https://docs.ollama.com/cloud",
    "models": [
      {
        "creator": "nvidia",
        "include": [
          "nvidia/nemotron-3.5-super-vl-120b-a12b"
        ],
        "idOverrides": {
          "nvidia/nemotron-3.5-super-vl-120b-a12b": "nemotron-3.5-super:cloud"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "deepseek-v4.1-flash:1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek-v4.1-flash:1214"
        }
      },
      {
        "creator": "aws",
        "include": [
          "amazon.ergo-1.0"
        ],
        "idOverrides": {
          "amazon.ergo-1.0": "ergo"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4"
        ]
      },
      {
        "creator": "tencent",
        "include": [
          "hy4"
        ]
      },
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Small"
        ],
        "idOverrides": {
          "thinkingmachines/Inkling-2-Small": "inkling-2-small"
        }
      }
    ]
  },
  "ollama": {
    "id": "ollama",
    "name": "Ollama",
    "models": [
      {
        "creator": "mistral",
        "include": [
          "mistral-5-nano",
          "mistral-5-flash"
        ]
      },
      {
        "creator": "meta",
        "include": [
          "meta-models/Muse-Glimmer-1.5-30B"
        ],
        "idOverrides": {
          "meta-models/Muse-Glimmer-1.5-30B": "muse-glimmer-1.5"
        }
      },
      {
        "creator": "nvidia",
        "include": [
          "nvidia/nemotron-3.5-decision-8b",
          "nvidia/nemotron-3.5-super-vl-120b-a12b"
        ],
        "idOverrides": {
          "nvidia/nemotron-3.5-decision-8b": "nemotron-3.5-decision:8b",
          "nvidia/nemotron-3.5-super-vl-120b-a12b": "nemotron-3.5-super"
        }
      },
      {
        "creator": "cloudflare",
        "include": [
          "@cf/cloudflare/clef-2"
        ],
        "idOverrides": {
          "@cf/cloudflare/clef-2": "clef-2"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "deepseek-v4.1-flash:763b-a16b-1017-mxfp8",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek-v4.1-flash:763b-a16b-1214-mxfp8"
        }
      },
      {
        "creator": "recursive",
        "include": [
          "RecursiveSI/flint-v1.1"
        ],
        "idOverrides": {
          "RecursiveSI/flint-v1.1": "flint-1.1"
        }
      },
      {
        "creator": "allenai",
        "include": [
          "allenai/Molmo3-4B",
          "allenai/Molmo3-8B",
          "allenai/molmoweb2_2B",
          "allenai/molmoweb2_4B",
          "allenai/molmoweb2_9B",
          "allenai/molmoweb2_27B"
        ],
        "idOverrides": {
          "allenai/Molmo3-4B": "molmo3:4b",
          "allenai/Molmo3-8B": "molmo3:8b",
          "allenai/molmoweb2_2B": "molmoweb2:2b",
          "allenai/molmoweb2_4B": "molmoweb2:4b",
          "allenai/molmoweb2_9B": "molmoweb2:9b",
          "allenai/molmoweb2_27B": "molmoweb2:27b"
        }
      },
      {
        "creator": "qwen",
        "include": [
          "qwen4-35b-a3b"
        ],
        "idOverrides": {
          "qwen4-35b-a3b": "qwen4:35b-a3b"
        }
      },
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Mini"
        ],
        "idOverrides": {
          "thinkingmachines/Inkling-2-Mini": "inkling-2-mini"
        }
      },
      {
        "creator": "openbmb",
        "include": [
          "openbmb/MiniCPM5-2B"
        ],
        "idOverrides": {
          "openbmb/MiniCPM5-2B": "openbmb/minicpm5-2b"
        }
      },
      {
        "creator": "xiaomi",
        "include": [
          "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B"
        ],
        "idOverrides": {
          "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B": "mimo-v2.6"
        }
      }
    ]
  },
  "openai": {
    "id": "openai",
    "name": "OpenAI",
    "apiUrl": "https://api.openai.com/v1",
    "apiDocsUrl": "https://platform.openai.com/docs/api-reference",
    "pricing": {},
    "models": [
      {
        "creator": "openai",
        "include": "all",
        "exclude": [
          "gpt-6.3-astra:batch",
          "gpt-6.3-astra-fast",
          "gpt-oss-120b",
          "gpt-oss-20b",
          "o4-mini",
          "o4-mini-2025-04-16",
          "computer-use-preview-2025-03-11",
          "gpt-image-1-mini",
          "gpt-image-1.5",
          "gpt-image-1"
        ]
      }
    ]
  },
  "openbmb-global": {
    "id": "openbmb-global",
    "name": "MiniCPM Open Platform (Global)",
    "apiUrl": "https://api.modelbest.ai/v1",
    "apiDocsUrl": "https://platform.modelbest.ai/console/docs/api/o5_5",
    "models": [
      {
        "creator": "openbmb",
        "include": [
          "MiniCPM-o-5.5"
        ]
      }
    ]
  },
  "openbmb": {
    "id": "openbmb",
    "name": "MiniCPM Open Platform",
    "apiUrl": "https://api.modelbest.cn/v1",
    "apiDocsUrl": "https://platform.modelbest.cn/console/docs",
    "models": [
      {
        "creator": "openbmb",
        "include": [
          "MiniCPM5-15B-A2.5B",
          "MiniCPM-o-5.5"
        ]
      }
    ]
  },
  "openrouter": {
    "id": "openrouter",
    "name": "OpenRouter",
    "apiUrl": "https://openrouter.ai/api/v1",
    "apiDocsUrl": "https://openrouter.ai/docs/api",
    "pricing": {},
    "models": [
      {
        "creator": "sourceful",
        "include": [
          "sourceful/riverflow-v2.7-pro"
        ]
      },
      {
        "creator": "resemble-ai",
        "include": [
          "ResembleAI/chatterbox",
          "ResembleAI/chatterbox-turbo"
        ],
        "idOverrides": {
          "ResembleAI/chatterbox": "resembleai/chatterbox-multilingual",
          "ResembleAI/chatterbox-turbo": "resembleai/chatterbox-turbo"
        }
      },
      {
        "creator": "tbc",
        "include": [
          "tbc/mischief-2"
        ]
      },
      {
        "creator": "inworld",
        "include": [
          "inworld/inworld-stt-1.5",
          "inworld-tts-2",
          "inworld-tts-2-flash"
        ],
        "idOverrides": {
          "inworld-tts-2": "inworld/inworld-tts-2",
          "inworld-tts-2-flash": "inworld/inworld-tts-2-flash"
        }
      },
      {
        "creator": "subq",
        "include": [
          "subq-savant-1.5",
          "subq-snap-1.3"
        ],
        "idPrefix": "subquadratic/"
      },
      {
        "creator": "shanghai-innovation-institute",
        "include": [
          "nex-agi/Nex-IC"
        ],
        "idOverrides": {
          "nex-agi/Nex-IC": "nex-agi/nex-ic"
        }
      },
      {
        "creator": "prime-intellect",
        "include": [
          "PrimeIntellect/INTELLECT-4",
          "PrimeIntellect/INTELLECT-4-free"
        ],
        "idOverrides": {
          "PrimeIntellect/INTELLECT-4": "prime-intellect/intellect-4",
          "PrimeIntellect/INTELLECT-4-free": "prime-intellect/intellect-4:free"
        }
      },
      {
        "creator": "levanto",
        "include": [
          "levanto/sage2"
        ]
      },
      {
        "creator": "typesafe",
        "include": [
          "jev-1.16.0"
        ],
        "idOverrides": {
          "jev-1.16.0": "typesafe/jev-1.16"
        }
      },
      {
        "creator": "langchain",
        "include": [
          "raven-1"
        ],
        "idOverrides": {
          "raven-1": "langchain/raven-1"
        }
      },
      {
        "creator": "magicpath",
        "include": [
          "juice-1"
        ],
        "idOverrides": {
          "juice-1": "juice/juice-1"
        }
      },
      {
        "creator": "nace-ai",
        "include": [
          "drex-max-v2"
        ],
        "idOverrides": {
          "drex-max-v2": "nace-ai/drex-max-v2"
        }
      },
      {
        "creator": "cloudflare",
        "include": [
          "@cf/cloudflare/clef-2"
        ],
        "idOverrides": {
          "@cf/cloudflare/clef-2": "cloudflare/clef-2"
        }
      },
      {
        "creator": "alibaba-cloud",
        "include": [
          "happywan",
          "happywan-prime"
        ],
        "idPrefix": "alibaba/"
      },
      {
        "creator": "assemblyai",
        "include": [
          "assemblyai/assemblyai-tts-1-1"
        ]
      },
      {
        "creator": "black-forest-labs",
        "include": [
          "flux-3.1-image",
          "flux-3.1-video",
          "flux-tools/video-upscale-v2"
        ],
        "idOverrides": {
          "flux-3.1-image": "black-forest-labs/flux-3-1-image",
          "flux-3.1-video": "black-forest-labs/flux-3-1-video",
          "flux-tools/video-upscale-v2": "black-forest-labs/flux-video-upscale"
        }
      },
      {
        "creator": "recursive",
        "include": [
          "RecursiveSI/flint-v1.1"
        ],
        "idOverrides": {
          "RecursiveSI/flint-v1.1": "recursive/flint-v1.1:free"
        }
      },
      {
        "creator": "openai",
        "include": [
          "gpt-live-1.2",
          "gpt-6.3-astra",
          "gpt-6.3-astra:batch",
          "gpt-6.2-astra",
          "gpt-6.2-sol",
          "gpt-image-2.6-sunburst",
          "gpt-image-2.6-flare",
          "gpt-6-luna",
          "gpt-6-sol",
          "gpt-6.1-sol",
          "gpt-6.1-terra",
          "gpt-6-astra",
          "gpt-5.6-sol",
          "gpt-5.6-terra",
          "gpt-5.6-luna",
          "gpt-5.5",
          "gpt-5.5-pro",
          "gpt-5.3-codex",
          "gpt-5",
          "gpt-5.1",
          "gpt-5.2",
          "gpt-5.2-pro",
          "gpt-5.4",
          "gpt-5.4-pro",
          "gpt-5.4-mini",
          "gpt-5.4-nano",
          "gpt-5-nano",
          "gpt-5-mini",
          "gpt-oss-120b",
          "gpt-oss-20b"
        ],
        "idPrefix": "openai/"
      },
      {
        "creator": "anthropic",
        "include": [
          "claude-opus-5-6",
          "claude-sonnet-5-6",
          "claude-fable-5-2",
          "claude-haiku-5-5",
          "claude-sonnet-5-5",
          "claude-opus-5-5",
          "claude-fable-5-1",
          "claude-opus-5",
          "claude-fable-5",
          "claude-sonnet-5",
          "claude-opus-4-8",
          "claude-opus-4-7",
          "claude-sonnet-4-5-20250929",
          "claude-haiku-4-5-20251001",
          "claude-opus-4-5-20251101",
          "claude-opus-4-6",
          "claude-opus-4-1-20250805",
          "claude-sonnet-4-6",
          "claude-opus-5-6:batch",
          "claude-sonnet-5-6:batch"
        ],
        "idPrefix": "anthropic/",
        "idOverrides": {
          "claude-opus-5-6": "anthropic/claude-opus-5.6",
          "claude-sonnet-5-6": "anthropic/claude-sonnet-5.6",
          "claude-fable-5-2": "anthropic/claude-fable-5.2",
          "claude-fable-5-1": "anthropic/claude-fable-5.1",
          "claude-opus-4-8": "anthropic/claude-opus-4.8",
          "claude-opus-4-7": "anthropic/claude-opus-4.7",
          "claude-sonnet-4-5-20250929": "anthropic/claude-sonnet-4.5",
          "claude-haiku-4-5-20251001": "anthropic/claude-haiku-4.5",
          "claude-opus-4-5-20251101": "anthropic/claude-opus-4.5",
          "claude-opus-4-6": "anthropic/claude-opus-4.6",
          "claude-opus-4-1-20250805": "anthropic/claude-opus-4.1",
          "claude-sonnet-4-6": "anthropic/claude-sonnet-4.6",
          "claude-opus-5-5": "anthropic/claude-opus-5.5",
          "claude-sonnet-5-5": "anthropic/claude-sonnet-5.5",
          "claude-haiku-5-5": "anthropic/claude-haiku-5.5",
          "claude-opus-5-6:batch": "anthropic/claude-opus-5.6:batch",
          "claude-sonnet-5-6:batch": "anthropic/claude-sonnet-5.6:batch"
        }
      },
      {
        "creator": "google",
        "include": [
          "gemini-helium",
          "gemini-helium:batch",
          "gemini-4-neon",
          "gemini-4-neon:batch",
          "gemini-decision-1",
          "gemini-decision-2",
          "lyria-4",
          "gemini-4-carbon",
          "gemini-4-hydrogen",
          "gemini-omni-1.2-flash",
          "gemini-omni-1.1-flash",
          "gemini-nano-banana-3",
          "gemini-nano-banana-2.1",
          "gemini-4-argon",
          "gemini-3.8-flash",
          "gemini-3.7-flash",
          "gemini-3.6-flash",
          "gemini-3.5-flash-lite",
          "gemini-3.5-flash",
          "gemini-3.1-flash-lite",
          "gemini-3-flash-preview",
          "gemini-3.1-pro-preview",
          "gemini-3.1-flash-image",
          "gemini-3.1-flash-lite-image",
          "gemini-3-pro-image",
          "lyria-3-clip-preview",
          "lyria-3-pro-preview",
          "gemini-2.5-flash-lite",
          "gemini-2.5-flash-preview-tts",
          "gemini-2.5-pro-preview-tts",
          "gemma-3-4b-it",
          "gemma-3-12b-it",
          "gemma-3-27b-it",
          "gemini-2.5-flash-image"
        ],
        "idPrefix": "google/",
        "idOverrides": {
          "gemini-2.5-flash-preview-tts": "google/gemini-2.5-flash-tts",
          "gemini-2.5-pro-preview-tts": "google/gemini-2.5-pro-tts"
        }
      },
      {
        "creator": "meta",
        "include": [
          "muse-image-2.0",
          "muse-video-2.0",
          "meta-models/Muse-Spark-Open-816B-A42B",
          "muse-ember-1.1",
          "muse-ember-1.0",
          "muse-wonder-1.0",
          "muse-spark-1.1",
          "muse-spark-1.2",
          "muse-spark-1.3",
          "meta-models/Muse-Glimmer-1.5-30B",
          "meta-models/Muse-Glimmer-1.5-30B:tee",
          "meta-models/Muse-Glimmer-30B",
          "meta-llama/llama-guard-4-12b"
        ],
        "idPrefix": "meta/",
        "idOverrides": {
          "meta-models/Muse-Glimmer-1.5-30B": "meta/muse-glimmer-1.5",
          "meta-models/Muse-Glimmer-1.5-30B:tee": "meta/muse-glimmer-1.5:tee",
          "meta-models/Muse-Glimmer-30B": "meta/muse-glimmer-30b",
          "muse-image-2.0": "meta/muse-image-2",
          "muse-video-2.0": "meta/muse-video-2",
          "muse-ember-1.0": "meta/muse-ember",
          "muse-wonder-1.0": "meta/muse-wonder",
          "meta-models/Muse-Spark-Open-816B-A42B": "meta/muse-spark-open",
          "meta-llama/llama-guard-4-12b": "meta-llama/llama-guard-4-12b"
        }
      },
      {
        "creator": "nvidia",
        "include": [
          "nvidia/nemotron-3.5-decision-8b",
          "nvidia/nemotron-3.5-super-vl-120b-a12b",
          "nvidia/nemotron-3.5-lightning-30b-a3b",
          "nvidia/nemotron-3-ultra-550b-a55b",
          "nvidia/nemotron-3-super-120b-a12b",
          "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning"
        ],
        "idOverrides": {
          "nvidia/nemotron-3.5-lightning-30b-a3b": "nvidia/nemotron-3.5-lightning",
          "nvidia/nemotron-3.5-super-vl-120b-a12b": "nvidia/nemotron-3.5-super-vl",
          "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free"
        }
      },
      {
        "creator": "qwen",
        "include": [
          "qwen4-max",
          "qwen4-35b-a3b",
          "qwen-audio-3.1-tts-plus",
          "qwen-audio-3.1-tts-flash",
          "qwen-audio-3.1-tts-next",
          "qwen-audio-3.1-asr-flash",
          "qwen-audio-3.1-asr-flash-filetrans",
          "qwen3.8-omni-flash",
          "qwen3.8-max-0902",
          "qwen3.8-flash",
          "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
          "Qwen/Qwen3.8-27B",
          "Qwen/Qwen3.6-35B-A3B",
          "Qwen/Qwen3.8-2.4T-A95B"
        ],
        "idPrefix": "qwen/",
        "idOverrides": {
          "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice": "qwen/qwen3-tts-1.7b",
          "Qwen/Qwen3.6-35B-A3B": "qwen/qwen3.6-35b-a3b",
          "Qwen/Qwen3.8-27B": "qwen/qwen3.8-27b",
          "Qwen/Qwen3.8-2.4T-A95B": "qwen/qwen3.8-2.4t-a95b"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4-Pro-0813",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214:batch",
          "deepseek-v4-pro",
          "deepseek-flash",
          "deepseek-v4-flash-vision-exp"
        ],
        "idPrefix": "deepseek/",
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4-Pro-0813": "deepseek/deepseek-v4-pro-0813",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017": "deepseek/deepseek-v4.1-flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek/deepseek-v4.1-flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214:batch": "deepseek/deepseek-v4.1-flash-1214:batch",
          "deepseek-flash": "deepseek/deepseek-v4.1-flash"
        }
      },
      {
        "creator": "antgroup",
        "include": [
          "inclusionAI/Ling-3.2-air",
          "Ling-3.2-flash",
          "lingdt-decision-fast-1.0",
          "inclusionAI/LingSante-3.1-air-VL",
          "Ling-3.1-flash"
        ],
        "idOverrides": {
          "inclusionAI/Ling-3.2-air": "inclusionai/ling-3.2-air",
          "Ling-3.2-flash": "inclusionai/ling-3.2-flash",
          "lingdt-decision-fast-1.0": "antdigital/lingdt-decision-fast-1.0:free",
          "inclusionAI/LingSante-3.1-air-VL": "inclusionai/lingsante-3.1-air-vl",
          "Ling-3.1-flash": "inclusionai/ling-3.1-flash"
        }
      },
      {
        "creator": "liquid",
        "include": [
          "d1.3-ultra",
          "d1.3",
          "d1.2",
          "lfm3-1.7b"
        ],
        "idOverrides": {
          "lfm3-1.7b": "liquid/lfm-3-1.7b",
          "d1.3-ultra": "liquid/d1.3-ultra",
          "d1.3": "liquid/d1.3",
          "d1.2": "liquid/d1.2"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4",
          "glm-5.3-flashx",
          "glm-5.3",
          "glm-5.3-flash",
          "glm-5.3-flashx-legal"
        ],
        "idPrefix": "z-ai/"
      },
      {
        "creator": "microsoft",
        "include": [
          "azure-llm-speech",
          "MAI-Transcribe-2.5"
        ],
        "idPrefix": "microsoft/",
        "idOverrides": {
          "MAI-Transcribe-2.5": "microsoft/mai-transcribe-2.5"
        }
      },
      {
        "creator": "scaledown",
        "include": [
          "toolcall",
          "toolcall-fast"
        ],
        "idOverrides": {
          "toolcall": "scaledown/toolcall:free",
          "toolcall-fast": "scaledown/toolcall-fast"
        }
      },
      {
        "creator": "tencent",
        "include": [
          "hy-world2-panorama",
          "hy4-flash",
          "hy4",
          "tencent/Hy4.1-flash",
          "tencent/Hy4.1-flash:tee"
        ],
        "idPrefix": "tencent/",
        "idOverrides": {
          "hy-world2-panorama": "tencent/hy-world-2.1-panorama",
          "tencent/Hy4.1-flash": "tencent/hy4.1-flash",
          "tencent/Hy4.1-flash:tee": "tencent/hy4.1-flash:tee"
        }
      },
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Mini",
          "thinkingmachines/Inkling-2-Small",
          "thinkingmachines/Inkling-Small:batch"
        ],
        "idOverrides": {
          "thinkingmachines/Inkling-2-Mini": "thinkingmachines/inkling-2-mini",
          "thinkingmachines/Inkling-2-Small": "thinkingmachines/inkling-2-small",
          "thinkingmachines/Inkling-Small:batch": "thinkingmachines/inkling-small:batch"
        }
      },
      {
        "creator": "baseten",
        "include": [
          "decision-models/baseten-bison-latest",
          "decision-models/baseten-groundhog-latest"
        ],
        "idOverrides": {
          "decision-models/baseten-bison-latest": "baseten/bison-1",
          "decision-models/baseten-groundhog-latest": "baseten/groundhog-1"
        }
      },
      {
        "creator": "radixark",
        "include": [
          "RadixArk/DaisyRose-27B"
        ],
        "idOverrides": {
          "RadixArk/DaisyRose-27B": "radixark/daisyrose-27b"
        }
      },
      {
        "creator": "xai",
        "include": [
          "grok-4.7",
          "grok-4.6"
        ],
        "idPrefix": "x-ai/"
      },
      {
        "creator": "minimax",
        "include": [
          "MiniMax-M4",
          "MiniMax-H3-Image",
          "MiniMax-H3-Image-Highspeed",
          "MiniMax-M3.1-Flash"
        ],
        "idOverrides": {
          "MiniMax-M4": "minimax/minimax-m4",
          "MiniMax-H3-Image": "minimax/minimax-h3-image",
          "MiniMax-H3-Image-Highspeed": "minimax/minimax-h3-image-highspeed",
          "MiniMax-M3.1-Flash": "minimax/minimax-m3.1-flash"
        }
      },
      {
        "creator": "mistral",
        "include": [
          "voxtral-mini-transcribe-3-1",
          "voxtral-small-transcribe-3-1",
          "voxtral-mini-tts-3-1",
          "voxtral-mini-transcribe-3-1:batch",
          "voxtral-small-transcribe-3-1:batch",
          "mistral-5-nano",
          "mistral-5-flash",
          "mistral-large-4",
          "mistral-medium-3-5",
          "mistral-small-2603",
          "mistral-large-2512",
          "ministral-14b-2512",
          "ministral-8b-2512",
          "ministral-3b-2512"
        ],
        "idOverrides": {
          "voxtral-mini-transcribe-3-1": "mistralai/voxtral-mini-transcribe-3-1",
          "voxtral-small-transcribe-3-1": "mistralai/voxtral-small-transcribe-3-1",
          "voxtral-mini-tts-3-1": "mistralai/voxtral-mini-tts-3-1",
          "voxtral-mini-transcribe-3-1:batch": "mistralai/voxtral-mini-transcribe-3-1:batch",
          "voxtral-small-transcribe-3-1:batch": "mistralai/voxtral-small-transcribe-3-1:batch",
          "mistral-5-nano": "mistralai/mistral-5-nano",
          "mistral-5-flash": "mistralai/mistral-5-flash",
          "mistral-large-4": "mistralai/mistral-large-4-0",
          "mistral-medium-3-5": "mistralai/mistral-medium-3-5",
          "mistral-small-2603": "mistralai/mistral-small-2603",
          "mistral-large-2512": "mistralai/mistral-large-2512",
          "ministral-14b-2512": "mistralai/ministral-14b-2512",
          "ministral-8b-2512": "mistralai/ministral-8b-2512",
          "ministral-3b-2512": "mistralai/ministral-3b-2512"
        }
      },
      {
        "creator": "upstage",
        "include": [
          "solar-mini-4-5-preview",
          "solar-pro-4"
        ],
        "idOverrides": {
          "solar-mini-4-5-preview": "upstage/solar-mini-4-5",
          "solar-pro-4": "upstage/solar-pro-4-contributor"
        }
      },
      {
        "creator": "xiaomi",
        "include": [
          "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
          "mimo-v2.6-pro-ultraspeed",
          "mimo-v2.6-flash",
          "mimo-v2.6-pro"
        ],
        "idPrefix": "xiaomi/",
        "idOverrides": {
          "XiaomiMiMo/MiMo-V2.6-Flash-MOPD": "xiaomi/mimo-v2.6-flash-mopd"
        }
      },
      {
        "creator": "stepfun",
        "include": [
          "step-5",
          "stepaudio-3-asr-max",
          "stepaudio-3-tts"
        ],
        "idPrefix": "stepfun/"
      },
      {
        "creator": "kimi",
        "include": [
          "kimi-k3.1-pro",
          "k3.2-flash"
        ],
        "idPrefix": "moonshotai/",
        "idOverrides": {
          "k3.2-flash": "moonshotai/kimi-k3.2-flash"
        }
      },
      {
        "creator": "aws",
        "include": [
          "amazon.rerank-v1:0",
          "amazon.ergo-1.0",
          "amazon.nova-2-lite-v1:0"
        ],
        "idOverrides": {
          "amazon.rerank-v1:0": "amazon/rerank-v1",
          "amazon.ergo-1.0": "amazon/ergo-1.0",
          "amazon.nova-2-lite-v1:0": "amazon/nova-2-lite-v1"
        }
      },
      {
        "creator": "cohere",
        "include": [
          "cohere-transcribe-2.0",
          "cohere-transcribe-2.0-nano",
          "embed-v5.0-pro",
          "embed-v5.0-fast",
          "rerank-v5.0-pro",
          "rerank-v5.0-fast",
          "embed-english-v3.0",
          "embed-multilingual-v3.0",
          "command-a-plus-05-2026",
          "command-a-03-2025",
          "command-r7b-12-2024",
          "command-r-08-2024",
          "command-r-plus-08-2024"
        ],
        "idOverrides": {
          "cohere-transcribe-2.0": "cohere/transcribe-2",
          "cohere-transcribe-2.0-nano": "cohere/transcribe-2-nano",
          "embed-v5.0-pro": "cohere/embed-5-pro",
          "embed-v5.0-fast": "cohere/embed-5-fast",
          "rerank-v5.0-pro": "cohere/rerank-5-pro",
          "rerank-v5.0-fast": "cohere/rerank-5-fast",
          "embed-english-v3.0": "cohere/embed-english-v3.0",
          "embed-multilingual-v3.0": "cohere/embed-multilingual-v3.0",
          "command-a-plus-05-2026": "cohere/command-a-plus",
          "command-a-03-2025": "cohere/command-a",
          "command-r7b-12-2024": "cohere/command-r7b-12-2024",
          "command-r-08-2024": "cohere/command-r-08-2024",
          "command-r-plus-08-2024": "cohere/command-r-plus-08-2024"
        }
      },
      {
        "creator": "baidu",
        "include": [
          "ernie-light-dt-1.0"
        ],
        "idOverrides": {
          "ernie-light-dt-1.0": "baidu/ernie-light-dt-1.0-intl"
        }
      },
      {
        "creator": "bytedance",
        "include": [
          "dreamina-seedance-2-6-flash-261215",
          "doubao-seedance-2-6-261215",
          "doubao-seed-audio-1-5-261128",
          "doubao-seed-tts-3.0",
          "doubao-seedance-2-5-flash-261115",
          "doubao-seedream-5-5-261028"
        ],
        "idOverrides": {
          "dreamina-seedance-2-6-flash-261215": "bytedance/seedance-2.6-flash",
          "doubao-seedance-2-6-261215": "bytedance/seedance-2.6",
          "doubao-seed-audio-1-5-261128": "bytedance-seed/seed-audio-1-5",
          "doubao-seed-tts-3.0": "bytedance-seed/seed-tts-3-0",
          "doubao-seedream-5-5-261028": "bytedance-seed/seedream-5-5",
          "doubao-seedance-2-5-flash-261115": "bytedance/seedance-2.5-flash"
        }
      },
      {
        "creator": "perplexity",
        "include": [
          "guardian-1-decider",
          "pplx-decider-v1.3",
          "pplx-decider-flash-v1.3",
          "perplexity-ai/pplx-embed-v2-context-9b",
          "perplexity-ai/pplx-embed-v2-context-0.6b"
        ],
        "idOverrides": {
          "guardian-1-decider": "perplexity/guardian-1-decider",
          "pplx-decider-v1.3": "perplexity/pplx-decider-v1.3:free",
          "pplx-decider-flash-v1.3": "perplexity/pplx-decider-flash-v1.3:free",
          "perplexity-ai/pplx-embed-v2-context-9b": "perplexity/pplx-embed-v2-context-9b",
          "perplexity-ai/pplx-embed-v2-context-0.6b": "perplexity/pplx-embed-v2-context-0.6b"
        }
      },
      {
        "creator": "heygen",
        "include": [
          "heygen-decision-1",
          "heygen-decision-1-turbo"
        ],
        "idOverrides": {
          "heygen-decision-1": "heygen/heygen-decision-1",
          "heygen-decision-1-turbo": "heygen/heygen-decision-1-turbo"
        }
      },
      {
        "creator": "recraft",
        "include": [
          "recraftv4_1_flash_v2"
        ],
        "idOverrides": {
          "recraftv4_1_flash_v2": "recraft/recraft-v4.1-flash-v2"
        }
      }
    ]
  },
  "oracle": {
    "id": "oracle",
    "name": "Oracle Cloud",
    "apiUrl": "https://ai.oraclecloud.com",
    "apiDocsUrl": "https://docs.oracle.com/en-us/iaas/Content/generative-ai/overview.htm",
    "pricing": {}
  },
  "perplexity-orchestrator": {
    "id": "perplexity-orchestrator",
    "name": "Perplexity Orchestrator",
    "apiUrl": "https://api.perplexity.ai/orchestrator/v1",
    "apiDocsUrl": "https://docs.perplexity.ai/docs/orchestrator/models",
    "models": [
      {
        "creator": "perplexity",
        "include": [
          "perplexity/hydra-1-flash"
        ]
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "perplexity/deepseek-v4.1-flash-1214"
        }
      }
    ]
  },
  "perplexity": {
    "id": "perplexity",
    "name": "Perplexity",
    "apiUrl": "https://api.perplexity.ai/v1",
    "apiDocsUrl": "https://docs.perplexity.ai/docs/decisions/quickstart",
    "models": [
      {
        "creator": "perplexity",
        "include": [
          "guardian-1-decider",
          "perplexity/hydra-1-flash",
          "pplx-decider-v1.3",
          "pplx-decider-flash-v1.3"
        ]
      }
    ]
  },
  "prime-intellect": {
    "id": "prime-intellect",
    "name": "Prime Intellect",
    "apiUrl": "https://api.pinference.ai/api/v1",
    "apiDocsUrl": "https://docs.primeintellect.ai/inference",
    "models": [
      {
        "creator": "prime-intellect",
        "include": [
          "PrimeIntellect/INTELLECT-4",
          "PrimeIntellect/INTELLECT-4-free"
        ]
      }
    ]
  },
  "qiniu": {
    "id": "qiniu",
    "name": "Qiniu AI",
    "apiUrl": "https://api.qnaigc.com/v1",
    "apiDocsUrl": "https://www.qiniu.com/ai/model/sensenova/sensenova-6.9-flash",
    "models": [
      {
        "creator": "sensetime",
        "include": [
          "sensenova-6.9-flash"
        ],
        "idPrefix": "sensenova/"
      }
    ]
  },
  "qwen-cloud": {
    "id": "qwen-cloud",
    "name": "QwenCloud",
    "apiUrl": "https://ap-southeast-1.maas.qwencloudapi.com/compatible-mode/v1",
    "apiDocsUrl": "https://docs.qwencloud.com/models/qwen4-35b-a3b",
    "models": [
      {
        "creator": "qwen",
        "include": [
          "qwen4-35b-a3b",
          "qwen3.7-text-embedding",
          "qwen-image-3.5",
          "qwen-audio-4-live",
          "qwen-audio-4-tts",
          "qwen-audio-4-asr",
          "qwen-audio-4-asr-streaming"
        ]
      }
    ]
  },
  "qwen": {
    "id": "qwen",
    "name": "Qwen",
    "apiUrl": "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "apiDocsUrl": "https://help.aliyun.com/zh/model-studio/developer-reference/",
    "pricing": {},
    "models": [
      {
        "creator": "qwen",
        "include": "all",
        "exclude": [
          "qwen-audio-4-live",
          "qwen-audio-4-tts",
          "qwen-audio-4-asr",
          "qwen-audio-4-asr-streaming",
          "qwen3.7-text-embedding",
          "qwen-audio-3.1-understanding",
          "qwen-image-3.0-pro",
          "qwen-audio-3.1-asr-flash",
          "qwen-audio-3.1-asr-flash-filetrans",
          "qwen-audio-3.1-tts-next",
          "qwen-image-3.5",
          "alibaba/qwen-image-3.5/text-to-image",
          "qwen-image-3.0",
          "qwen-audio-3.1-tts-plus",
          "qwen-audio-3.1-tts-flash",
          "goodwin71/Qwen-Audio-Jev-Base",
          "goodwin71/Qwen-Audio-Jev-Tiny",
          "qwen4-max-preview",
          "Qwen/Qwen3.8-2.4T-A95B",
          "Qwen/Qwen3.8-27B",
          "Qwen/Qwen3.6-35B-A3B",
          "Qwen/Qwen3.8-Flash-Next",
          "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
        ]
      }
    ]
  },
  "qwen-speech": {
    "id": "qwen-speech",
    "name": "Qwen Model Studio Speech",
    "apiDocsUrl": "https://www.alibabacloud.com/help/en/model-studio/models",
    "models": [
      {
        "creator": "qwen",
        "include": [
          "qwen-audio-4-live",
          "qwen-audio-4-tts",
          "qwen-audio-4-asr",
          "qwen-audio-4-asr-streaming",
          "qwen-audio-3.1-tts-plus",
          "qwen-audio-3.1-tts-flash",
          "qwen-audio-3.1-tts-next",
          "qwen-audio-3.1-asr-flash",
          "qwen-audio-3.1-asr-flash-filetrans"
        ]
      }
    ]
  },
  "qwen-token-plan": {
    "id": "qwen-token-plan",
    "name": "Qwen Token Plan",
    "apiUrl": "https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1",
    "apiDocsUrl": "https://www.alibabacloud.com/help/en/model-studio/token-plan-product-updates",
    "pricing": {},
    "models": [
      {
        "creator": "qwen",
        "include": [
          "qwen-image-3.5",
          "qwen4-max"
        ]
      }
    ]
  },
  "recraft": {
    "id": "recraft",
    "name": "Recraft",
    "apiUrl": "https://external.api.recraft.ai/v1",
    "apiDocsUrl": "https://www.recraft.ai/docs",
    "models": [
      {
        "creator": "recraft",
        "include": [
          "recraftv2",
          "recraftv4_1_flash_v2"
        ]
      }
    ]
  },
  "runware": {
    "id": "runware",
    "name": "Runware",
    "apiUrl": "https://api.runware.ai/v1",
    "apiDocsUrl": "https://runware.ai/docs/tools/compatible-apis",
    "models": [
      {
        "creator": "lightricks",
        "include": [
          "video-alpha-gen",
          "video-layout-to-render",
          "video-to-video-hdr"
        ],
        "idOverrides": {
          "video-alpha-gen": "lightricks:ltx@alpha-gen",
          "video-layout-to-render": "lightricks:ltx@layout-to-render",
          "video-to-video-hdr": "lightricks:ltx@sdr-to-hdr"
        }
      },
      {
        "creator": "minimax",
        "include": [
          "MiniMax-M4",
          "MiniMax-M4-Highspeed"
        ],
        "idOverrides": {
          "MiniMax-M4": "minimax:m4@0",
          "MiniMax-M4-Highspeed": "minimax:m4@highspeed"
        }
      },
      {
        "creator": "aws",
        "include": [
          "amazon.ergo-1.0"
        ],
        "idOverrides": {
          "amazon.ergo-1.0": "amazon:ergo@0"
        }
      },
      {
        "creator": "fish-audio",
        "include": [
          "drama-3"
        ],
        "idOverrides": {
          "drama-3": "fishaudio:drama@3"
        }
      },
      {
        "creator": "google",
        "include": [
          "gemini-3.8-flash-lite-tts",
          "gemini-transcribe-1",
          "lyria-4"
        ],
        "idOverrides": {
          "gemini-3.8-flash-lite-tts": "google:gemini@3.8-flash-lite-tts",
          "gemini-transcribe-1": "google:gemini-transcribe@1",
          "lyria-4": "google:lyria@4"
        }
      },
      {
        "creator": "qwen",
        "include": [
          "qwen-image-3.5",
          "qwen-audio-3.1-asr-flash-filetrans",
          "qwen-audio-3.1-tts-flash",
          "qwen-audio-3.1-tts-next",
          "qwen-audio-4-tts",
          "qwen-audio-4-asr"
        ],
        "idOverrides": {
          "qwen-image-3.5": "alibaba:qwen-image@3.5",
          "qwen-audio-3.1-asr-flash-filetrans": "alibaba:qwen-audio@3.1-asr-flash-filetrans",
          "qwen-audio-3.1-tts-flash": "alibaba:qwen-audio@3.1-tts-flash",
          "qwen-audio-3.1-tts-next": "alibaba:qwen-audio@3.1-tts-next",
          "qwen-audio-4-tts": "alibaba:qwen-audio@4-tts",
          "qwen-audio-4-asr": "alibaba:qwen-audio@4-asr"
        }
      },
      {
        "creator": "shengshu",
        "include": [
          "viduq4-preview"
        ],
        "idOverrides": {
          "viduq4-preview": "vidu:q4@preview"
        }
      }
    ]
  },
  "runway": {
    "id": "runway",
    "name": "Runway Dev",
    "apiUrl": "https://api.dev.runwayml.com/v1",
    "apiDocsUrl": "https://docs.dev.runwayml.com/guides/models/",
    "models": [
      {
        "creator": "kuaishou",
        "include": [
          "kling-4.5-preview",
          "kling/kling-v4-flash-omni-reference-video-generation"
        ],
        "idOverrides": {
          "kling-4.5-preview": "kling_4_5",
          "kling/kling-v4-flash-omni-reference-video-generation": "kling_4_flash"
        }
      },
      {
        "creator": "bytedance",
        "include": [
          "doubao-seedance-2-6-261215"
        ],
        "idOverrides": {
          "doubao-seedance-2-6-261215": "seedance2_6"
        }
      },
      {
        "creator": "alibaba-cloud",
        "include": [
          "happywan-prime"
        ],
        "idOverrides": {
          "happywan-prime": "happywan_prime"
        }
      },
      {
        "creator": "krea",
        "include": [
          "image/krea/krea-3"
        ],
        "idOverrides": {
          "image/krea/krea-3": "krea_image_3"
        }
      },
      {
        "creator": "fish-audio",
        "include": [
          "s2.1-pro",
          "drama-3"
        ],
        "idOverrides": {
          "s2.1-pro": "fish_s2_1_pro",
          "drama-3": "fish_drama_3"
        }
      }
    ]
  },
  "sakana": {
    "id": "sakana",
    "name": "Sakana AI",
    "apiUrl": "https://api.sakana.ai/v1",
    "apiDocsUrl": "https://console.sakana.ai/get-started",
    "models": [
      {
        "creator": "sakana",
        "include": [
          "fugu-max-v2.0"
        ]
      }
    ]
  },
  "sand-ai-china": {
    "id": "sand-ai-china",
    "name": "Sand AI China",
    "apiUrl": "https://api.sandai.cn",
    "apiDocsUrl": "https://platform.sandai.cn/docs/api-reference/",
    "models": [
      {
        "creator": "sand-ai",
        "include": [
          "magi-2",
          "magi-2-5"
        ]
      }
    ]
  },
  "sand-ai": {
    "id": "sand-ai",
    "name": "Sand AI",
    "apiUrl": "https://api.sand.ai",
    "apiDocsUrl": "https://platform.sand.ai/docs/api-reference",
    "models": [
      {
        "creator": "sand-ai",
        "include": [
          "magi-2"
        ]
      }
    ]
  },
  "sarvam": {
    "id": "sarvam",
    "name": "Sarvam AI",
    "apiUrl": "https://api.sarvam.ai/v1",
    "apiDocsUrl": "https://docs.sarvam.ai/api/token-factory/chat-completions",
    "pricing": {},
    "models": [
      {
        "creator": "sarvam",
        "include": [
          "sarvam-105b",
          "sarvam-105b-conversations"
        ]
      }
    ]
  },
  "scaledown": {
    "id": "scaledown",
    "name": "ScaleDown",
    "apiUrl": "https://api.scaledown.ai/v1",
    "apiDocsUrl": "https://docs.scaledown.ai/api-reference/toolcall",
    "pricing": {},
    "models": [
      {
        "creator": "scaledown",
        "include": [
          "toolcall"
        ]
      }
    ]
  },
  "sensetime": {
    "id": "sensetime",
    "name": "SenseTime Token Plan",
    "apiUrl": "https://token.sensetime.com/api/v1",
    "apiDocsUrl": "https://token.sensetime.com/docs/guides/llm/overview",
    "models": [
      {
        "creator": "sensetime",
        "include": [
          "sensenova-6.9-flash"
        ]
      }
    ]
  },
  "spero": {
    "id": "spero",
    "name": "Spero",
    "apiUrl": "https://api.spero.audio/v1",
    "apiDocsUrl": "https://spero.audio/docs",
    "models": [
      {
        "creator": "patientdesk",
        "include": [
          "odesa-1-pro",
          "odesa-1-fast",
          "odesa-1-mini"
        ]
      }
    ]
  },
  "stepfun": {
    "id": "stepfun",
    "name": "StepFun",
    "apiUrl": "https://api.stepfun.ai/v1",
    "apiDocsUrl": "https://platform.stepfun.com/docs/zh/api-reference/chat/chat-completion-create",
    "pricing": {}
  },
  "subq": {
    "id": "subq",
    "name": "SubQ API",
    "apiUrl": "https://api.subq.ai/v1",
    "apiDocsUrl": "https://docs.subq.ai/using-the-api/models/",
    "models": [
      {
        "creator": "subq",
        "include": [
          "subq-snap-1.3",
          "subq-savant-1.4",
          "subq-savant-1.5"
        ]
      }
    ]
  },
  "tencent": {
    "id": "tencent",
    "name": "Tencent TokenHub",
    "apiUrl": "https://tokenhub.tencentmaas.com/v1",
    "apiDocsUrl": "https://cloud.tencent.com/document/product/1823/130078",
    "pricing": {},
    "models": [
      {
        "creator": "tencent",
        "include": "all",
        "exclude": [
          "tencent/Joi-C1-Avatar",
          "tencent/WeMM-Embedding-Omni-0.9B",
          "tencent/WeMM-Embedding-Omni-3B",
          "tencent/WeMM-Embedding-Omni-5B",
          "tencent/WeMM-Embedding-Omni-9B",
          "tencent/WeMM-Embedding-Omni-35B-A3B",
          "tencent/WeMM-Ecom-35B-A3B",
          "tencent/WeMM-Ecom-9B",
          "tencent/WeMM-Ecom-4B",
          "tencent/WeMM-Ecom-2B",
          "tencent/WeMM-Ecom-0.8B",
          "tencent/Hy-MT3-30B-A3B",
          "tencent/Hy-MT3-7B",
          "tencent/Hy-MT3-1.8B",
          "hy4-flash",
          "tencent/Hy4.1-flash:tee"
        ],
        "idOverrides": {
          "tencent/Hy4.1-flash": "hy4-flash"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-flash",
          "deepseek-v4-flash-vision-exp",
          "deepseek-v4-pro",
          "deepseek-v4-flash"
        ],
        "idOverrides": {
          "deepseek-v4-flash-vision-exp": "deepseek/deepseek-v4-flash-vision-exp",
          "deepseek-flash": "deepseek/deepseek-flash",
          "deepseek-v4-flash": "deepseek/deepseek-v4-flash"
        }
      },
      {
        "creator": "kimi",
        "include": [
          "kimi-k3.1-pro",
          "kimi-k3",
          "kimi-k2.7-code",
          "kimi-k2.6"
        ]
      },
      {
        "creator": "minimax",
        "include": [
          "MiniMax-M3.1-Flash",
          "MiniMax-M3",
          "MiniMax-M2.7"
        ],
        "idOverrides": {
          "MiniMax-M3": "minimax-m3",
          "MiniMax-M3.1-Flash": "minimax-m3.1-flash",
          "MiniMax-M2.7": "minimax-m2.7"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.3-flashx",
          "glm-5.3",
          "glm-5.3-flash",
          "glm-5.2",
          "glm-5.1"
        ]
      }
    ]
  },
  "thinkingmachines": {
    "id": "thinkingmachines",
    "name": "Tinker",
    "apiDocsUrl": "https://tinker-docs.thinkingmachines.ai/tinker/",
    "pricing": {},
    "models": [
      {
        "creator": "thinkingmachines",
        "include": "all",
        "exclude": [
          "thinkingmachines/Inkling-Small:batch"
        ]
      }
    ]
  },
  "together": {
    "id": "together",
    "name": "Together AI",
    "apiUrl": "https://api.together.xyz/v1",
    "apiDocsUrl": "https://docs.together.ai/docs/inference/chat/overview",
    "pricing": {
      "deepseek-ai/DeepSeek-V4.1-Flash-1017-spot": {
        "type": "token",
        "input": 0.2,
        "output": 0.8,
        "input_cached": 4e-3
      }
    },
    "models": [
      {
        "creator": "kimi",
        "include": [
          "kimi-k3.1-pro",
          "kimi-k3"
        ],
        "idOverrides": {
          "kimi-k3.1-pro": "moonshotai/Kimi-K3.1-Pro",
          "kimi-k3": "moonshotai/Kimi-K3"
        }
      },
      {
        "creator": "stepfun",
        "include": [
          "step-5"
        ],
        "idOverrides": {
          "step-5": "stepfun-ai/Step-5"
        }
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1017",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1017-spot",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-fast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-spot"
        ]
      },
      {
        "creator": "tencent",
        "include": [
          "hy4"
        ],
        "idOverrides": {
          "hy4": "tencent/Hy4"
        }
      },
      {
        "creator": "qwen",
        "include": [
          "qwen4-max",
          "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
        ],
        "idOverrides": {
          "qwen4-max": "Qwen/Qwen4-Max",
          "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice": "Qwen/Qwen3-TTS-12Hz-1.7B"
        }
      },
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Small"
        ]
      }
    ]
  },
  "typesafe": {
    "id": "typesafe",
    "name": "TypeSafe AI",
    "apiUrl": "https://api.typesafe.ai/v1",
    "apiDocsUrl": "https://docs.typesafe.ai/models",
    "models": [
      {
        "creator": "typesafe",
        "include": [
          "jev-1.16.0"
        ]
      }
    ]
  },
  "upstage": {
    "id": "upstage",
    "name": "Upstage",
    "apiUrl": "https://api.upstage.ai/v1",
    "apiDocsUrl": "https://console.upstage.ai/docs",
    "pricing": {},
    "models": [
      {
        "creator": "upstage",
        "include": "all",
        "exclude": [
          "solar-mini-4-5-preview"
        ]
      }
    ]
  },
  "vercel-ai-gateway": {
    "id": "vercel-ai-gateway",
    "name": "Vercel AI Gateway",
    "apiUrl": "https://ai-gateway.vercel.sh/v1",
    "apiDocsUrl": "https://vercel.com/docs/ai-gateway/sdks-and-apis/openai-chat-completions",
    "models": [
      {
        "creator": "inworld",
        "include": [
          "inworld/inworld-stt-1.5"
        ]
      },
      {
        "creator": "assemblyai",
        "include": [
          "assemblyai-stt-3-7",
          "assemblyai-stt-3-7-realtime",
          "assemblyai-stt-3-7-realtime-agent",
          "universal-3-6-pro"
        ],
        "idOverrides": {
          "assemblyai-stt-3-7": "assemblyai/stt-3.7",
          "assemblyai-stt-3-7-realtime": "assemblyai/stt-3.7-realtime",
          "assemblyai-stt-3-7-realtime-agent": "assemblyai/stt-3.7-realtime-agent",
          "universal-3-6-pro": "assemblyai/universal-3.6-pro-realtime"
        }
      },
      {
        "creator": "deepgram",
        "include": [
          "nova-3",
          "nova-3-medical",
          "flux-general-en-v1.0",
          "flux-general-multi-v1.0",
          "flux-tts",
          "aura-2"
        ],
        "idPrefix": "deepgram/",
        "idOverrides": {
          "flux-general-en-v1.0": "deepgram/flux-general-en",
          "flux-general-multi-v1.0": "deepgram/flux-general-multi"
        }
      },
      {
        "creator": "subq",
        "include": [
          "subq-savant-1.5"
        ],
        "idPrefix": "subquadratic/"
      },
      {
        "creator": "anthropic",
        "include": [
          "claude-opus-5-6",
          "claude-sonnet-5-6",
          "claude-opus-5-6:batch",
          "claude-sonnet-5-6:batch"
        ],
        "idOverrides": {
          "claude-opus-5-6": "anthropic/claude-opus-5.6",
          "claude-sonnet-5-6": "anthropic/claude-sonnet-5.6",
          "claude-opus-5-6:batch": "anthropic/claude-opus-5.6-batch",
          "claude-sonnet-5-6:batch": "anthropic/claude-sonnet-5.6-batch"
        }
      },
      {
        "creator": "bytedance",
        "include": [
          "doubao-seedance-2-6-261215",
          "dreamina-seedance-2-6-flash-261215"
        ],
        "idOverrides": {
          "doubao-seedance-2-6-261215": "bytedance/seedance-2.6",
          "dreamina-seedance-2-6-flash-261215": "bytedance/seedance-2.6-flash"
        }
      },
      {
        "creator": "langchain",
        "include": [
          "raven-1"
        ],
        "idPrefix": "langchain/"
      },
      {
        "creator": "mistral",
        "include": [
          "mistral-5-nano",
          "mistral-5-flash",
          "voxtral-mini-transcribe-3-1",
          "voxtral-small-transcribe-3-1",
          "voxtral-mini-transcribe-realtime-3-1",
          "voxtral-mini-tts-3-1"
        ],
        "idPrefix": "mistral/",
        "idOverrides": {
          "voxtral-mini-transcribe-3-1": "mistral/voxtral-mini-transcribe-3.1",
          "voxtral-small-transcribe-3-1": "mistral/voxtral-small-transcribe-3.1",
          "voxtral-mini-transcribe-realtime-3-1": "mistral/voxtral-mini-transcribe-realtime-3.1",
          "voxtral-mini-tts-3-1": "mistral/voxtral-mini-tts-3.1"
        }
      },
      {
        "creator": "typesafe",
        "include": [
          "jev-1.16.0"
        ],
        "idPrefix": "typesafe-ai/"
      },
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-ultrafast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214-ultrafast": "deepseek/deepseek-v4.1-flash-1214-ultrafast",
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek/deepseek-v4.1-flash-1214"
        }
      },
      {
        "creator": "openai",
        "include": [
          "gpt-6.3-astra",
          "gpt-6.3-astra-fast"
        ],
        "idPrefix": "openai/"
      },
      {
        "creator": "alibaba-cloud",
        "include": [
          "happywan",
          "happywan-prime"
        ],
        "idPrefix": "alibaba/"
      },
      {
        "creator": "google",
        "include": [
          "gemini-helium",
          "gemini-live-1",
          "gemini-live-duplex-1",
          "gemini-nano-banana-3",
          "gemini-transcribe-1",
          "gemini-transcribe-live-1"
        ],
        "idPrefix": "google/"
      },
      {
        "creator": "meta",
        "include": [
          "meta-models/Muse-Glimmer-1.5-30B",
          "muse-realtime-voice-1.0",
          "muse-image-2.0",
          "muse-video-2.0",
          "muse-ember-1.1"
        ],
        "idPrefix": "meta/",
        "idOverrides": {
          "meta-models/Muse-Glimmer-1.5-30B": "meta/muse-glimmer-1.5"
        }
      },
      {
        "creator": "kuaishou",
        "include": [
          "kling-4.5-preview"
        ],
        "idPrefix": "klingai/"
      },
      {
        "creator": "black-forest-labs",
        "include": [
          "flux-3.1-image",
          "flux-3.1-video"
        ],
        "idPrefix": "bfl/"
      },
      {
        "creator": "minimax",
        "include": [
          "MiniMax-M4"
        ],
        "idOverrides": {
          "MiniMax-M4": "minimax/minimax-m4"
        }
      },
      {
        "creator": "microsoft",
        "include": [
          "MAI-Transcribe-2.5"
        ],
        "idOverrides": {
          "MAI-Transcribe-2.5": "microsoft/mai-transcribe-2.5"
        }
      },
      {
        "creator": "fish-audio",
        "include": [
          "s3-pro",
          "transcribe-2-pro"
        ],
        "idPrefix": "fish-audio/"
      },
      {
        "creator": "aws",
        "include": [
          "amazon.ergo-1.0"
        ],
        "idOverrides": {
          "amazon.ergo-1.0": "amazon/ergo-1.0"
        }
      },
      {
        "creator": "zai",
        "include": [
          "glm-5.4"
        ],
        "idPrefix": "zai/"
      },
      {
        "creator": "scaledown",
        "include": [
          "toolcall"
        ],
        "idPrefix": "scaledown/"
      },
      {
        "creator": "stepfun",
        "include": [
          "step-5"
        ],
        "idPrefix": "stepfun/"
      },
      {
        "creator": "thinkingmachines",
        "include": [
          "thinkingmachines/Inkling-2-Small"
        ],
        "idOverrides": {
          "thinkingmachines/Inkling-2-Small": "thinkingmachines/inkling-2-small"
        }
      },
      {
        "creator": "qwen",
        "include": [
          "qwen4-max",
          "qwen4-35b-a3b"
        ],
        "idOverrides": {
          "qwen4-max": "alibaba/qwen4-max",
          "qwen4-35b-a3b": "alibaba/qwen4-35b-a3b"
        }
      },
      {
        "creator": "nace-ai",
        "include": [
          "drex-max-v2.5",
          "drex-max-v2"
        ],
        "idPrefix": "nace-ai/"
      },
      {
        "creator": "kimi",
        "include": [
          "k3.2-flash"
        ],
        "idOverrides": {
          "k3.2-flash": "moonshotai/kimi-k3.2-flash"
        }
      },
      {
        "creator": "tencent",
        "include": [
          "hy4-flash",
          "tencent/Hy4.1-flash"
        ],
        "idOverrides": {
          "hy4-flash": "tencent/hy4-flash",
          "tencent/Hy4.1-flash": "tencent/hy4.1-flash"
        }
      },
      {
        "creator": "perplexity",
        "include": [
          "pplx-decider-v1.3",
          "pplx-decider-flash-v1.3"
        ],
        "idOverrides": {
          "pplx-decider-v1.3": "perplexity/pplx-decider-v1.3",
          "pplx-decider-flash-v1.3": "perplexity/pplx-decider-flash-v1.3"
        }
      }
    ]
  },
  "vidu": {
    "id": "vidu",
    "name": "Vidu",
    "apiUrl": "https://api.vidu.com/ent/v2",
    "apiDocsUrl": "https://platform.vidu.com/docs/api-reference/video-models/vidu-q4-preview/text-to-video",
    "models": [
      {
        "creator": "shengshu",
        "include": [
          "viduq4-preview"
        ]
      }
    ]
  },
  "vllm-sr": {
    "id": "vllm-sr",
    "name": "Semantic Router Labs System One",
    "apiUrl": "https://app.vllm-sr.ai/v1",
    "apiDocsUrl": "https://app.vllm-sr.ai/docs",
    "models": [
      {
        "creator": "vllm-sr",
        "include": [
          "vllm-sr/mobius-1-flash",
          "vllm-sr/mobius-1"
        ]
      }
    ]
  },
  "volcano-ark": {
    "id": "volcano-ark",
    "name": "Volcano Ark",
    "apiUrl": "https://ark.cn-beijing.volces.com/api/v3",
    "apiDocsUrl": "https://console.volcengine.com/ark/region:cn-beijing/docs/seedream-5-5",
    "pricing": {},
    "models": [
      {
        "creator": "deepseek",
        "include": [
          "deepseek-ai/DeepSeek-V4.1-Flash-1214",
          "deepseek-v4-1-flash-economy-261214"
        ],
        "idOverrides": {
          "deepseek-ai/DeepSeek-V4.1-Flash-1214": "deepseek-v4-1-flash-261214"
        }
      },
      {
        "creator": "bytedance",
        "include": [
          "doubao-seed-evolving",
          "doubao-seedance-2-6-261215",
          "doubao-seed-2-2-turbo-261215",
          "coze-2-2-turbo-261215",
          "doubao-seed-audio-1-5-261128",
          "doubao-seedance-2-5-flash-261115",
          "doubao-seedream-5-5-261028"
        ]
      }
    ]
  },
  "volcengine-voice": {
    "id": "volcengine-voice",
    "name": "Volcengine Doubao Voice",
    "apiUrl": "https://voice.cn-beijing.volces.com/api/v3",
    "apiDocsUrl": "https://docs.volcengine.com/docs/doubao-voice/seed-tts-3-0-intro?lang=zh",
    "models": [
      {
        "creator": "bytedance",
        "include": [
          "doubao-seed-tts-3.0"
        ]
      }
    ]
  },
  "xai": {
    "id": "xai",
    "name": "X.AI",
    "apiUrl": "https://api.x.ai/v1",
    "apiDocsUrl": "https://docs.x.ai/developers",
    "pricing": {},
    "models": [
      {
        "creator": "xai",
        "include": "all",
        "exclude": [
          "grok-5-beta",
          "grok-imagine-image-quality",
          "grok-code-fast-1",
          "grok-build-0.1",
          "grok-4-fast-non-reasoning",
          "grok-4-1-fast-non-reasoning"
        ]
      }
    ]
  },
  "xiaomi": {
    "id": "xiaomi",
    "name": "Xiaomi MiMo",
    "apiUrl": "https://api.xiaomimimo.com/v1",
    "apiDocsUrl": "https://mimo.mi.com/docs/en-US/quick-start/summary/first-api-call",
    "pricing": {},
    "models": [
      {
        "creator": "xiaomi",
        "include": "all",
        "exclude": [
          "XiaomiMiMo/MiMo-V2.6-Flash-MOPD",
          "XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B",
          "mimo-v2.5-pro",
          "mimo-v2.5"
        ]
      }
    ]
  },
  "xmax": {
    "id": "xmax",
    "name": "Xmax AI",
    "apiUrl": "https://api.xmax.ai/open/api/v1",
    "apiDocsUrl": "https://platform.xmax.ai/docs/capabilities/realtime-video"
  },
  "zai": {
    "id": "zai",
    "name": "Z.ai",
    "apiUrl": "https://api.z.ai/api/paas/v4",
    "apiDocsUrl": "https://docs.z.ai/guides/overview/overview",
    "pricing": {},
    "models": [
      {
        "creator": "zai",
        "include": "all",
        "exclude": [
          "accounts/fireworks/routers/glm-5p4-spot",
          "accounts/fireworks/routers/glm-5p3-flash-ultrafast",
          "zai-org/GLM-5.3-Fast"
        ]
      }
    ]
  },
  "zenmux": {
    "id": "zenmux",
    "name": "ZenMux",
    "apiUrl": "https://zenmux.ai/api/v1",
    "apiDocsUrl": "https://zenmux.ai/docs/guide/quickstart",
    "models": [
      {
        "creator": "antgroup",
        "include": [
          "inclusionAI/Ling-3.2-air"
        ],
        "idOverrides": {
          "inclusionAI/Ling-3.2-air": "inclusionai/ling-3.2-air"
        }
      },
      {
        "creator": "tencent",
        "include": [
          "hy4-flash"
        ],
        "idOverrides": {
          "hy4-flash": "tencent/hy4-flash"
        }
      }
    ]
  },
  "zyphra": {
    "id": "zyphra",
    "name": "Zyphra Inference Cloud",
    "apiUrl": "https://api.zyphracloud.com/api/v1",
    "apiDocsUrl": "https://www.zyphra.com/models/zonos3-small#api-usage",
    "models": [
      {
        "creator": "zyphra",
        "include": [
          "zyphra/zonos3-small"
        ],
        "idOverrides": {
          "zyphra/zonos3-small": "zyphra/ZONOS3-Small"
        }
      }
    ]
  }
};
var organizations = {
  "river-ai": {
    "name": "River AI",
    "websiteUrl": "https://river.ai/",
    "country": "USA",
    "founded": 2026
  },
  "nipux": {
    "name": "Nipux",
    "websiteUrl": "https://www.nipux.com/",
    "country": "CAN",
    "founded": 2025
  },
  "ajax": {
    "name": "Ajax (PewDiePie)",
    "websiteUrl": "https://data.pewdiepie.com/",
    "country": "SWE",
    "founded": 2026
  },
  "lightricks": {
    "name": "Lightricks",
    "websiteUrl": "https://www.lightricks.com/",
    "country": "ISR",
    "founded": 2013
  },
  "ecogpt": {
    "name": "EcoGPT",
    "websiteUrl": "https://ecogpt.com/",
    "country": "USA",
    "founded": 2026
  },
  "china-telecom": {
    "name": "China Telecom TeleAI",
    "websiteUrl": "https://www.teleai.com.cn/product/AboutTeleAI_en",
    "country": "CHN",
    "founded": 2024
  },
  "agnes-ai": {
    "name": "Agnes AI",
    "websiteUrl": "https://agnes-ai.com/",
    "country": "SGP",
    "founded": 2024
  },
  "shengshu": {
    "name": "ShengShu Technology",
    "websiteUrl": "https://www.vidu.com/",
    "country": "CHN",
    "founded": 2023
  },
  "simeron": {
    "name": "Simeron Technologies",
    "websiteUrl": "https://simeron.ai",
    "country": "GRC",
    "founded": 2020
  },
  "laion": {
    "name": "LAION",
    "websiteUrl": "https://laion.ai/",
    "country": "DEU",
    "founded": 2021
  },
  "sand-ai": {
    "name": "Sand.ai",
    "websiteUrl": "https://sand.ai/",
    "country": "CHN",
    "founded": 2024
  },
  "loyal": {
    "name": "Loyal AI",
    "websiteUrl": "https://loyal.ai/",
    "country": "USA",
    "founded": 2026
  },
  "everworld": {
    "name": "EverWorld",
    "websiteUrl": "https://everworld.games/en/",
    "country": "CHN",
    "founded": 2026
  },
  "fortytwo": {
    "name": "Fortytwo",
    "websiteUrl": "https://fortytwo.network",
    "country": "ARE",
    "founded": 2024
  },
  "llm-jp": {
    "name": "LLM-jp",
    "websiteUrl": "https://llm-jp.nii.ac.jp/en/",
    "country": "JPN",
    "founded": 2023
  },
  "valendra": {
    "name": "Valendra Tech",
    "websiteUrl": "https://valendra.tech/en",
    "country": "ESP",
    "founded": 2025
  },
  "vllm-sr": {
    "name": "Semantic Router Labs",
    "websiteUrl": "https://vllm-sr.ai",
    "country": "USA",
    "founded": 2026
  },
  "pulse": {
    "name": "Pulse",
    "websiteUrl": "https://www.runpulse.com",
    "country": "USA",
    "founded": 2024
  },
  "sourceful": {
    "name": "Sourceful",
    "websiteUrl": "https://www.sourceful.com",
    "country": "GBR",
    "founded": 2020
  },
  "resemble-ai": {
    "name": "Resemble AI",
    "websiteUrl": "https://www.resemble.ai",
    "country": "CAN",
    "founded": 2019
  },
  "neuphonic": {
    "name": "Neuphonic",
    "websiteUrl": "https://www.neuphonic.com",
    "country": "GBR",
    "founded": 2024
  },
  "tbc": {
    "name": "The Biological Computing Co.",
    "websiteUrl": "https://www.tbc.co",
    "country": "USA",
    "founded": 2022
  },
  "inworld": {
    "name": "Inworld AI",
    "websiteUrl": "https://inworld.ai",
    "country": "USA",
    "founded": 2021
  },
  "deepgram": {
    "name": "Deepgram",
    "websiteUrl": "https://deepgram.com",
    "country": "USA",
    "founded": 2015
  },
  "apus": {
    "name": "APUS AI",
    "websiteUrl": "https://www.apusai.com",
    "country": "CHN",
    "founded": 2014
  },
  "xmax": {
    "name": "Xmax AI",
    "websiteUrl": "https://xmax.ai",
    "country": "CHN",
    "founded": 2024
  },
  "prime-intellect": {
    "name": "Prime Intellect",
    "websiteUrl": "https://www.primeintellect.ai",
    "country": "USA",
    "founded": 2023
  },
  "general-reasoning": {
    "name": "General Reasoning",
    "websiteUrl": "https://www.gr.inc",
    "country": "GBR",
    "founded": 2025
  },
  "krea": {
    "name": "Krea",
    "websiteUrl": "https://www.krea.ai",
    "country": "USA",
    "founded": 2022
  },
  "sabi": {
    "name": "Sabi",
    "websiteUrl": "https://www.sabi.com",
    "country": "USA",
    "founded": 2024
  },
  "levanto": {
    "name": "Levanto Labs",
    "websiteUrl": "https://levanto.ai",
    "country": "USA",
    "founded": 2026
  },
  "typesafe": {
    "name": "TypeSafe AI",
    "websiteUrl": "https://typesafe.ai",
    "country": "USA",
    "founded": 2024
  },
  "langchain": {
    "name": "LangChain",
    "websiteUrl": "https://www.langchain.com",
    "country": "USA",
    "founded": 2023
  },
  "sandflow": {
    "name": "Sandflow",
    "websiteUrl": "https://sandflow.ai",
    "country": "FRA",
    "founded": 2023
  },
  "shanghai-innovation-institute": {
    "name": "Shanghai Innovation Institute (OpenMOSS)",
    "websiteUrl": "https://openmoss.ai",
    "country": "CHN",
    "founded": 2024
  },
  "tubitak": {
    "name": "T\xDCB\u0130TAK B\u0130LGEM",
    "websiteUrl": "https://bilge.gov.tr",
    "country": "TUR",
    "founded": 1963
  },
  "cloudflare": {
    "name": "Cloudflare",
    "websiteUrl": "https://www.cloudflare.com",
    "country": "USA",
    "founded": 2009
  },
  "kakao": {
    "name": "Kakao",
    "websiteUrl": "https://www.kakaocorp.com",
    "country": "KOR",
    "founded": 1995
  },
  "timedomain": {
    "name": "TimeDomain (ACE Music)",
    "websiteUrl": "https://acemusic.ai",
    "country": "USA",
    "founded": 2024
  },
  "patientdesk": {
    "name": "PatientDesk AI (Spero)",
    "websiteUrl": "https://spero.audio",
    "country": "USA",
    "founded": 2025
  },
  "parakeet": {
    "name": "Parakeet Inc.",
    "websiteUrl": "https://parakeet-inc.com",
    "country": "JPN",
    "founded": 2022
  },
  "kanzhun": {
    "name": "Kanzhun (Nanbeige LLM Lab)",
    "websiteUrl": "https://ir.zhipin.com/",
    "country": "CHN",
    "founded": 2014
  },
  "ideogram": {
    "name": "Ideogram",
    "websiteUrl": "https://ideogram.ai",
    "country": "CAN",
    "founded": 2023
  },
  "zyphra": {
    "name": "Zyphra",
    "websiteUrl": "https://zyphra.com",
    "country": "USA",
    "founded": 2021
  },
  "0g": {
    "name": "0G Foundation",
    "websiteUrl": "https://0g.ai",
    "country": "CYM",
    "founded": 2023
  },
  "assemblyai": {
    "name": "AssemblyAI",
    "websiteUrl": "https://www.assemblyai.com",
    "country": "USA",
    "founded": 2017
  },
  "databricks": {
    "name": "Databricks",
    "websiteUrl": "https://www.databricks.com",
    "country": "USA",
    "founded": 2013
  },
  "subq": {
    "name": "Subquadratic",
    "websiteUrl": "https://subq.ai",
    "country": "USA",
    "founded": 2026
  },
  "bharatgen": {
    "name": "BharatGen",
    "websiteUrl": "https://bharatgen.com",
    "country": "IND",
    "founded": 2024
  },
  "amini": {
    "name": "Amini",
    "websiteUrl": "https://www.amini.ai",
    "country": "KEN",
    "founded": 2022
  },
  "decagon": {
    "name": "Decagon",
    "websiteUrl": "https://decagon.ai",
    "country": "USA",
    "founded": 2023
  },
  "prismml": {
    "name": "PrismML",
    "websiteUrl": "https://prismml.com",
    "country": "USA",
    "founded": 2025
  },
  "sensetime": {
    "name": "SenseTime",
    "websiteUrl": "https://www.sensetime.com",
    "country": "CHN",
    "founded": 2014
  },
  "sber": {
    "name": "Sber",
    "websiteUrl": "https://www.sberbank.com",
    "country": "RUS",
    "founded": 1841
  },
  "alibaba-cloud": {
    "name": "Alibaba Cloud",
    "websiteUrl": "https://www.alibabacloud.com",
    "country": "CHN",
    "founded": 2009
  },
  "aleph-alpha": {
    "name": "Aleph Alpha",
    "websiteUrl": "https://aleph-alpha.com",
    "country": "DEU",
    "founded": 2019
  },
  "jetbrains": {
    "name": "JetBrains",
    "websiteUrl": "https://www.jetbrains.com",
    "country": "CZE",
    "founded": 2e3
  },
  "illuin": {
    "name": "ILLUIN Technology",
    "websiteUrl": "https://www.illuin.tech",
    "country": "FRA",
    "founded": 2017
  },
  "krafton": {
    "name": "KRAFTON",
    "websiteUrl": "https://www.krafton.com",
    "country": "KOR",
    "founded": 2007
  },
  "openai": {
    "name": "OpenAI",
    "websiteUrl": "https://openai.com",
    "country": "USA",
    "founded": 2015
  },
  "anthropic": {
    "name": "Anthropic",
    "websiteUrl": "https://anthropic.com",
    "country": "USA",
    "founded": 2021
  },
  "meta": {
    "name": "Meta",
    "websiteUrl": "https://ai.meta.com",
    "country": "USA",
    "founded": 2004
  },
  "mistral": {
    "name": "Mistral AI",
    "websiteUrl": "https://mistral.ai",
    "country": "FRA",
    "founded": 2023
  },
  "cohere": {
    "name": "Cohere",
    "websiteUrl": "https://cohere.com",
    "country": "CAN",
    "founded": 2019
  },
  "deepseek": {
    "name": "DeepSeek",
    "websiteUrl": "https://deepseek.com",
    "country": "CHN",
    "founded": 2023
  },
  "google": {
    "name": "Google",
    "websiteUrl": "https://ai.google.dev",
    "country": "USA",
    "founded": 1998
  },
  "xai": {
    "name": "X.AI",
    "websiteUrl": "https://x.ai",
    "country": "USA",
    "founded": 2023
  },
  "groq": {
    "name": "Groq",
    "websiteUrl": "https://groq.com",
    "country": "USA",
    "founded": 2016
  },
  "qwen": {
    "name": "Qwen",
    "websiteUrl": "https://qwenlm.ai",
    "country": "CHN",
    "founded": 2023
  },
  "sarvam": {
    "name": "Sarvam AI",
    "websiteUrl": "https://www.sarvam.ai",
    "country": "IND",
    "founded": 2023
  },
  "soket": {
    "name": "Soket AI",
    "websiteUrl": "https://soket.ai",
    "country": "IND",
    "founded": 2019
  },
  "kimi": {
    "name": "Moonshot AI",
    "websiteUrl": "https://www.moonshot.ai",
    "country": "CHN",
    "founded": 2023
  },
  "minimax": {
    "name": "MiniMax",
    "websiteUrl": "https://www.minimax.io",
    "country": "CHN",
    "founded": 2022
  },
  "baidu": {
    "name": "Baidu",
    "websiteUrl": "https://www.baidu.com",
    "country": "CHN",
    "founded": 2e3
  },
  "nvidia": {
    "name": "NVIDIA",
    "websiteUrl": "https://www.nvidia.com",
    "country": "USA",
    "founded": 1993
  },
  "stepfun": {
    "name": "StepFun",
    "websiteUrl": "https://www.stepfun.com",
    "country": "CHN",
    "founded": 2023
  },
  "tencent": {
    "name": "Tencent",
    "websiteUrl": "https://www.tencent.com",
    "country": "CHN",
    "founded": 1998
  },
  "upstage": {
    "name": "Upstage",
    "websiteUrl": "https://www.upstage.ai",
    "country": "KOR",
    "founded": 2020
  },
  "xiaomi": {
    "name": "Xiaomi",
    "websiteUrl": "https://www.mi.com",
    "country": "CHN",
    "founded": 2010
  },
  "zai": {
    "name": "Z.ai",
    "websiteUrl": "https://z.ai",
    "country": "CHN",
    "founded": 2019
  },
  "azure": {
    "name": "Azure",
    "websiteUrl": "https://azure.microsoft.com/en-us/products/ai-services/openai-service",
    "country": "USA",
    "founded": 1975
  },
  "tether": {
    "name": "Tether",
    "websiteUrl": "https://qvac.tether.io",
    "country": "SLV",
    "founded": 2014
  },
  "allenai": {
    "name": "Allen Institute for AI",
    "websiteUrl": "https://allenai.org",
    "country": "USA",
    "founded": 2014
  },
  "black-forest-labs": {
    "name": "Black Forest Labs",
    "websiteUrl": "https://bfl.ai",
    "country": "DEU",
    "founded": 2024
  },
  "fish-audio": {
    "name": "Fish Audio",
    "websiteUrl": "https://fish.audio",
    "country": "USA",
    "founded": 2025
  },
  "elevenlabs": {
    "name": "ElevenLabs",
    "websiteUrl": "https://elevenlabs.io",
    "country": "USA",
    "founded": 2022
  },
  "recursive": {
    "name": "Recursive Superintelligence",
    "websiteUrl": "https://recursive.com",
    "country": "USA",
    "founded": 2025
  },
  "microsoft": {
    "name": "Microsoft",
    "websiteUrl": "https://www.microsoft.com",
    "country": "USA",
    "founded": 1975
  },
  "scaledown": {
    "name": "ScaleDown",
    "websiteUrl": "https://scaledown.ai",
    "country": "USA",
    "founded": 2024
  },
  "t-tech": {
    "name": "T-Tech",
    "websiteUrl": "https://t-tech.dev",
    "country": "RUS",
    "founded": 2006
  },
  "aws": {
    "name": "Amazon Web Services",
    "websiteUrl": "https://aws.amazon.com",
    "country": "USA",
    "founded": 2006
  },
  "bedrock": {
    "name": "AWS Bedrock",
    "websiteUrl": "https://aws.amazon.com/bedrock",
    "country": "USA",
    "founded": 2023
  },
  "oracle": {
    "name": "Oracle Cloud",
    "websiteUrl": "https://www.oracle.com/cloud/ai-services",
    "country": "USA",
    "founded": 1977
  },
  "openrouter": {
    "name": "OpenRouter",
    "websiteUrl": "https://openrouter.ai",
    "country": "USA",
    "founded": 2023
  },
  "thinkingmachines": {
    "name": "Thinking Machines Lab",
    "websiteUrl": "https://thinkingmachines.ai",
    "country": "USA",
    "founded": 2025
  },
  "antgroup": {
    "name": "Ant Group",
    "websiteUrl": "https://www.antgroup.com/en/home",
    "country": "CHN",
    "founded": 2e3
  },
  "meituan": {
    "name": "Meituan",
    "websiteUrl": "https://www.meituan.com/en-US",
    "country": "CHN",
    "founded": 2010
  },
  "openbmb": {
    "name": "OpenBMB",
    "websiteUrl": "https://www.openbmb.cn",
    "country": "CHN",
    "founded": 2021
  },
  "bytedance": {
    "name": "ByteDance",
    "websiteUrl": "https://www.bytedance.com",
    "country": "CHN",
    "founded": 2012
  },
  "lgai": {
    "name": "LG AI Research",
    "websiteUrl": "https://www.lgresearch.ai",
    "country": "KOR",
    "founded": 2020
  },
  "liquid": {
    "name": "Liquid AI",
    "websiteUrl": "https://www.liquid.ai",
    "country": "USA",
    "founded": 2023
  },
  "baseten": {
    "name": "Baseten",
    "websiteUrl": "https://www.baseten.co",
    "country": "USA",
    "founded": 2019
  },
  "radixark": {
    "name": "RadixArk",
    "websiteUrl": "https://www.radixark.com",
    "country": "USA",
    "founded": 2026
  },
  "together": {
    "name": "Together AI",
    "websiteUrl": "https://www.together.ai",
    "country": "USA",
    "founded": 2022
  },
  "perplexity": {
    "name": "Perplexity",
    "websiteUrl": "https://www.perplexity.ai",
    "country": "USA",
    "founded": 2022
  },
  "recraft": {
    "name": "Recraft",
    "websiteUrl": "https://www.recraft.ai",
    "country": "GBR",
    "founded": 2022
  },
  "heygen": {
    "name": "HeyGen",
    "websiteUrl": "https://www.heygen.com",
    "country": "USA",
    "founded": 2020
  },
  "salesforce": {
    "name": "Salesforce",
    "websiteUrl": "https://www.salesforce.com",
    "country": "USA",
    "founded": 1999
  },
  "ibm": {
    "name": "IBM",
    "websiteUrl": "https://www.ibm.com",
    "country": "USA",
    "founded": 1911
  },
  "kittenml": {
    "name": "KittenML",
    "websiteUrl": "https://kittenml.com",
    "country": "USA",
    "founded": 2025
  },
  "internlm": {
    "name": "Shanghai Artificial Intelligence Laboratory",
    "websiteUrl": "https://www.shlab.org.cn",
    "country": "CHN",
    "founded": 2020
  },
  "nace-ai": {
    "name": "Nace.AI",
    "websiteUrl": "https://www.nace.ai",
    "country": "USA",
    "founded": 2024
  },
  "kuaishou": {
    "name": "Kuaishou Technology",
    "websiteUrl": "https://www.kuaishou.com",
    "country": "CHN",
    "founded": 2011
  },
  "sakana": {
    "name": "Sakana AI",
    "websiteUrl": "https://sakana.ai",
    "country": "JPN",
    "founded": 2023
  },
  "magicpath": {
    "name": "MagicPath",
    "websiteUrl": "https://www.magicpath.ai",
    "country": "USA",
    "founded": 2025
  }
};

// src/types/modelCollection.ts
var ModelCollection = class _ModelCollection extends Array {
  // Static data stores - accessible from Model
  static providersData = {};
  static orgsData = {};
  static modelSources = {};
  /** Create a new ModelCollection from an array of models */
  constructor(models3 = []) {
    super();
    if (models3.length > 0) {
      this.push(...models3);
    }
    Object.setPrototypeOf(this, _ModelCollection.prototype);
  }
  /** Set the shared providers data */
  static setProviders(providers2) {
    _ModelCollection.providersData = providers2;
  }
  /** Set the shared creators data */
  static setOrgs(orgs) {
    _ModelCollection.orgsData = orgs;
  }
  /** Filter models by one or more capabilities (all must be present) */
  can(...capabilities) {
    return this.filter((model) => capabilities.every((cap) => model.capabilities.includes(cap)));
  }
  /** 
   * Fluent capability filters for better readability 
   * Each method filters models by a specific capability
   */
  // Basic capabilities
  canChat() {
    return this.can("chat");
  }
  canReason() {
    return this.can("reason");
  }
  // Text capabilities
  canRead() {
    return this.can("txt-in");
  }
  canWrite() {
    return this.can("txt-out");
  }
  // Image capabilities
  canSee() {
    return this.can("img-in");
  }
  canGenerateImages() {
    return this.can("img-out");
  }
  // Audio capabilities
  canHear() {
    return this.can("audio-in");
  }
  canSpeak() {
    return this.can("audio-out");
  }
  // Output capabilities
  canOutputJSON() {
    return this.can("json-out");
  }
  canCallFunctions() {
    return this.can("fn-out");
  }
  canGenerateEmbeddings() {
    return this.can("vec-out");
  }
  /** Filter models by one or more languages (all must be supported) */
  know(...languages) {
    return this.filter((model) => languages.every((lang) => model.languages?.includes(lang)));
  }
  /** Override array filter to return ModelCollection */
  filter(predicate) {
    const filtered = Array.from(this).filter(predicate);
    return new _ModelCollection(filtered);
  }
  /** Override array slice to return ModelCollection */
  slice(start, end) {
    const sliced = Array.from(this).slice(start, end);
    return new _ModelCollection(sliced);
  }
  /** Find a model by its ID or alias */
  id(modelId) {
    return this.find(
      (model) => model.id === modelId || model.aliases?.includes(modelId)
    );
  }
  /** Resolve a canonical model ID or alias to the ID required by a provider. */
  resolveModelIdForProvider(modelId, providerId) {
    return this.id(modelId)?.idFor(providerId);
  }
  /** Find a canonical model from an ID returned by a provider. */
  fromProviderId(providerId, providerModelId) {
    if (typeof providerModelId !== "string") return void 0;
    return this.find((model) => model.idFor(providerId) === providerModelId);
  }
  /** Get models available from a specific provider */
  fromProvider(provider) {
    return this.filter((model) => model.idFor(provider) !== void 0);
  }
  /** Get models available from a specific creator */
  fromCreator(creator) {
    return this.filter((model) => model.creatorId === creator);
  }
  /** Filter models by minimum context window size */
  withMinContext(tokens) {
    return this.filter((model) => {
      const context = model.context;
      if (context?.type !== "token" && context?.type !== "character") {
        return false;
      }
      if (context.total == null) {
        return false;
      }
      return context.total >= tokens;
    });
  }
  /** Get all providers from all models in the collection deduplicated */
  get providers() {
    const providerIds = [...new Set(this.flatMap((model) => model.providerIds))];
    const providers2 = [];
    for (const id of providerIds) {
      const provider = _ModelCollection.providersData[id];
      const organization = _ModelCollection.orgsData[id];
      providers2.push({
        ...organization,
        ...provider,
        id,
        pricing: provider.pricing ?? {}
      });
    }
    return providers2;
  }
  /** Get all orgs from all models in the collection deduplicated */
  get orgs() {
    const creatorIds = [...new Set(this.map((model) => model.creatorId).filter((id) => id !== void 0))];
    return creatorIds.map((id) => _ModelCollection.orgsData[id] ? { ..._ModelCollection.orgsData[id], id } : void 0).filter((c) => c !== void 0);
  }
  /** Organizations that create models in this collection. */
  get creators() {
    return this.orgs;
  }
  /** Providers that expose models in this collection. */
  get activeProviders() {
    return this.providers;
  }
  /** Get a specific provider by ID */
  getProvider(id) {
    const provider = _ModelCollection.providersData[id];
    if (!provider) return void 0;
    const organization = _ModelCollection.orgsData[id];
    return {
      ...organization,
      ...provider,
      id,
      pricing: provider.pricing ?? {}
    };
  }
  /** Get a specific creator by ID */
  getCreator(id) {
    const organization = _ModelCollection.orgsData[id];
    return organization ? { ...organization, id } : void 0;
  }
  /** Get providers for a specific model */
  getProvidersForModel(modelId) {
    const model = this.id(modelId);
    if (!model || !model.providerIds) return [];
    return model.providerIds.map((id) => this.getProvider(id)).filter((p) => p !== void 0);
  }
  /** Get creator for a specific model */
  getCreatorForModel(modelId) {
    const model = this.id(modelId);
    if (!model || !model.creatorId) return void 0;
    return this.getCreator(model.creatorId);
  }
};

// src/types/model.ts
var Model = class _Model {
  // Reference to the source data
  source;
  constructor(source) {
    this.source = source;
  }
  // Basic property getters (direct from source)
  get id() {
    return this.source.id;
  }
  get extends() {
    return this.source.extends;
  }
  get overrides() {
    return this.source.overrides;
  }
  // Helper method to resolve a property through the inheritance chain
  resolveProperty(propertyName) {
    if (this.source[propertyName] !== void 0) {
      return this.source[propertyName];
    }
    if (this.source.overrides && propertyName in this.source.overrides) {
      return this.source.overrides[propertyName];
    }
    if (this.source.extends) {
      const baseSource = ModelCollection.modelSources[this.source.extends];
      if (baseSource) {
        const baseModel = new _Model(baseSource);
        return baseModel.resolveProperty(propertyName);
      }
    }
    return void 0;
  }
  // Enhanced property getters (with inheritance resolution)
  get name() {
    return this.resolveProperty("name") || this.id;
  }
  // The array of capabilities - accessed through capabilities property
  get capabilities() {
    return this.resolveProperty("capabilities") || [];
  }
  get context() {
    return this.resolveProperty("context");
  }
  get license() {
    return this.resolveProperty("license");
  }
  get languages() {
    return this.resolveProperty("languages");
  }
  get aliases() {
    return this.source.aliases ?? this.source.overrides?.aliases;
  }
  get releasedAt() {
    return this.source.releasedAt ?? this.source.overrides?.releasedAt;
  }
  get providerIds() {
    return Object.keys(ModelCollection.providersData).filter((id) => this.idFor(id) !== void 0);
  }
  /** Resolve the canonical model ID at the provider boundary. */
  idFor(providerId) {
    const creator = this.creatorId;
    if (!creator || !Object.prototype.hasOwnProperty.call(ModelCollection.providersData, providerId)) return void 0;
    const provider = ModelCollection.providersData[providerId];
    for (const entry of provider.models ?? []) {
      if (entry.creator !== creator) continue;
      const included = entry.include === "all" ? !entry.exclude?.includes(this.id) : entry.include.includes(this.id);
      if (included) return entry.idOverrides?.[this.id] ?? `${entry.idPrefix ?? ""}${this.id}`;
      if (providerId === creator) return void 0;
    }
    return providerId === creator ? this.id : void 0;
  }
  get providers() {
    const providers2 = [];
    for (const id of this.providerIds) {
      const provider = ModelCollection.providersData[id];
      const organization = ModelCollection.orgsData[id];
      providers2.push({
        ...organization,
        ...provider,
        id,
        pricing: provider.pricing ?? {}
      });
    }
    return providers2;
  }
  get creatorId() {
    return this.resolveProperty("creatorId");
  }
  get creator() {
    const id = this.creatorId;
    const organization = id ? ModelCollection.orgsData[id] : void 0;
    return organization && id ? { ...organization, id } : void 0;
  }
  /**
   * Check if model has all specified capabilities
   * Uses same API pattern as ModelCollection.can() but returns boolean
   */
  can(...capabilities) {
    return capabilities.every((cap) => this.capabilities.includes(cap));
  }
  // Basic capabilities
  canChat() {
    return this.capabilities.includes("chat");
  }
  canReason() {
    return this.capabilities.includes("reason");
  }
  // Text capabilities
  canRead() {
    return this.capabilities.includes("txt-in");
  }
  canWrite() {
    return this.capabilities.includes("txt-out");
  }
  // Image capabilities
  canSee() {
    return this.capabilities.includes("img-in");
  }
  canGenerateImages() {
    return this.capabilities.includes("img-out");
  }
  // Audio capabilities
  canHear() {
    return this.capabilities.includes("audio-in");
  }
  canSpeak() {
    return this.capabilities.includes("audio-out");
  }
  // Output capabilities
  canOutputJSON() {
    return this.capabilities.includes("json-out");
  }
  canCallFunctions() {
    return this.capabilities.includes("fn-out");
  }
  canGenerateEmbeddings() {
    return this.capabilities.includes("vec-out");
  }
};

// src/aimodels.ts
var AIModels = class _AIModels extends ModelCollection {
  // Singleton instance
  static _instance;
  /**
   * @private
   * Private constructor used only by the static instance getter.
   * Users should import the pre-configured instance from the package.
   */
  constructor(models3) {
    super(models3);
    Object.setPrototypeOf(this, _AIModels.prototype);
  }
  /**
  * Add data to the static data containers
  * @param data Object containing model sources, providers, and organizations to add
  */
  static addStaticData({
    models: models3 = {},
    providers: providers2 = {},
    orgs = {}
  }) {
    ModelCollection.modelSources = {
      ...ModelCollection.modelSources,
      ...models3
    };
    _AIModels.instance.length = 0;
    _AIModels.instance.push(...Object.values(ModelCollection.modelSources).map((source) => new Model(source)));
    ModelCollection.providersData = {
      ...ModelCollection.providersData,
      ...providers2
    };
    ModelCollection.orgsData = {
      ...ModelCollection.orgsData,
      ...orgs
    };
  }
  static get instance() {
    if (!_AIModels._instance) {
      _AIModels._instance = new _AIModels([]);
    }
    return _AIModels._instance;
  }
  /** 
   * Override to return all providers directly without filtering through models.
   * We want to return all known providers here.
   */
  get providers() {
    return Object.values(ModelCollection.providersData).map((provider) => ({
      ...ModelCollection.orgsData[provider.id],
      ...provider,
      id: provider.id,
      pricing: provider.pricing ?? {}
    }));
  }
  /** Providers that currently expose at least one catalog model. */
  get activeProviders() {
    return super.providers;
  }
  /**
   * Override to return all creators directly without filtering through models.
   * We want to return all known creators here.
   */
  get orgs() {
    return Object.entries(ModelCollection.orgsData).map(([id, organization]) => ({
      ...organization,
      id
    }));
  }
  /** All known organizations, including providers that are not model creators. */
  get organizations() {
    return this.orgs;
  }
  /** Organizations that create at least one model in this catalog. */
  get creators() {
    const creatorIds = [...new Set(this.map((model) => model.creatorId).filter(Boolean))];
    return creatorIds.map((id) => ModelCollection.orgsData[id] ? { ...ModelCollection.orgsData[id], id } : void 0).filter((organization) => organization !== void 0);
  }
};
var models2 = AIModels.instance;

// src/index.ts
AIModels.addStaticData({
  models,
  providers,
  orgs: organizations
});
export {
  AIModels,
  Model,
  ModelCollection,
  models2 as models
};
