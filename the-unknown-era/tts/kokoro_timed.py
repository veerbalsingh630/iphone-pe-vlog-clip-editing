"""Load Kokoro v1.0 (kokoro-v1.0.onnx) with its internal phoneme-duration
tensor exposed as an extra "duration" output.

The weights and the audio graph are untouched: we only add an Identity node
that copies the duration predictor's per-token frame counts
(/encoder/Gather_output_0) to a graph output, so kokoro-onnx's create_timed()
can report when every phoneme is spoken. This is what drives subtitle sync.
"""
import os

import onnx
import onnxruntime as ort
from onnx import TensorProto, helper
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(HERE, "models", "kokoro-v1.0.onnx")
VOICES = os.path.join(HERE, "models", "voices-v1.0.bin")
DURATION_TENSOR = "/encoder/Gather_output_0"


def load_kokoro() -> Kokoro:
    model = onnx.load(MODEL)
    graph = model.graph
    if "duration" not in {o.name for o in graph.output}:
        graph.node.append(
            helper.make_node("Identity", [DURATION_TENSOR], ["duration"], name="expose_duration")
        )
        graph.output.append(
            helper.make_tensor_value_info("duration", TensorProto.INT64, ["num_tokens"])
        )
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = os.cpu_count() or 4
    sess = ort.InferenceSession(model.SerializeToString(), opts, providers=["CPUExecutionProvider"])
    sess._model_path = MODEL  # used only for config validation / logging
    kokoro = Kokoro.from_session(sess, VOICES)
    assert kokoro.has_timings, "duration output was not exposed"
    return kokoro
