"""Run only the standalone intent module from the pinned public AIDRIN wheel."""
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import zipimport

WHEEL_SHA256 = "6398f35ce884d7fca45eb59e0b1d2c3b243957ee02a5299361d9ddce43380c83"


def compare(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != WHEEL_SHA256:
        raise ValueError("Expected the published AIDRIN 2026.11.1 Python wheel")
    loader = zipimport.zipimporter(str(path / "aidrin"))
    spec = loader.find_spec("intent")
    module = importlib.util.module_from_spec(spec)
    loader.exec_module(module)
    # Both DAIMS clinic examples share these column types. The function
    # accepts types and column count, not the underlying subject identifiers.
    profile = dict(
        columns=4,
        numerical=["systolic_bp"],
        categorical=["visit_type", "follow_up", "visit_id"],
    )
    for intent in ["training", "benchmarking", "exploration"]:
        suggestions = module.recommend_metrics([intent], profile)
        yield intent, {
            level: [v["metric"] for v in suggestions if v["priority"] == level]
            for level in ("critical", "recommended")
        }


if __name__ == "__main__":
    print(json.dumps(dict(compare(Path(sys.argv[1]))), indent=2))
