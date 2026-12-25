"""
Makes the smallest model that the embedding runtime takes for the real one: the same inputs, output, tokenizer and
384 numbers for each word, but no weights. Its vectors depend on the words and mean nothing.

    pip install onnx && python3 src/tests/fixtures/tiny-model/make.py
"""

import json
import pathlib

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper

folder = pathlib.Path(__file__).parent / "Xenova" / "all-MiniLM-L6-v2"
(folder / "onnx").mkdir(parents=True, exist_ok=True)


def write(name, content):
    (folder / name).write_text(json.dumps(content, indent="\t") + "\n")


def number(name, value):
    return numpy_helper.from_array(np.array(value), name)


# Every token becomes sin((id + 1) * 0.37 * n) for n from 1 to 384.
nodes = [
    helper.make_node("Cast", ["input_ids"], ["ids"], to=TensorProto.FLOAT),
    helper.make_node("Unsqueeze", ["ids", "last"], ["column"]),
    helper.make_node("Add", ["column", "one"], ["from_one"]),
    helper.make_node("Range", ["one", "end", "one"], ["steps"]),
    helper.make_node("Mul", ["steps", "pace"], ["paces"]),
    helper.make_node("Mul", ["from_one", "paces"], ["angles"]),
    helper.make_node("Sin", ["angles"], ["last_hidden_state"]),
]
graph = helper.make_graph(
    nodes,
    "tiny",
    [
        helper.make_tensor_value_info(name, TensorProto.INT64, ["batch", "length"])
        for name in ("input_ids", "attention_mask", "token_type_ids")
    ],
    [helper.make_tensor_value_info("last_hidden_state", TensorProto.FLOAT, ["batch", "length", 384])],
    [
        number("last", np.array([-1], dtype=np.int64)),
        number("one", np.float32(1)),
        number("end", np.float32(385)),
        number("pace", np.float32(0.37)),
    ],
)
model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)], ir_version=9)
onnx.checker.check_model(model)
onnx.save(model, folder / "onnx" / "model.onnx")

letters = "abcdefghijklmnopqrstuvwxyz"
vocabulary = ["[PAD]", "[UNK]", "[CLS]", "[SEP]", "[MASK]", *letters, *(f"##{letter}" for letter in letters)]
special = {token: vocabulary.index(token) for token in vocabulary[:5]}


def token(name):
    return {"SpecialToken": {"id": name, "type_id": 0}}


write(
    "tokenizer.json",
    {
        "version": "1.0",
        "truncation": None,
        "padding": None,
        "added_tokens": [
            {
                "id": index,
                "content": name,
                "single_word": False,
                "lstrip": False,
                "rstrip": False,
                "normalized": False,
                "special": True,
            }
            for name, index in special.items()
        ],
        "normalizer": {
            "type": "BertNormalizer",
            "clean_text": True,
            "handle_chinese_chars": True,
            "strip_accents": None,
            "lowercase": True,
        },
        "pre_tokenizer": {"type": "BertPreTokenizer"},
        "post_processor": {
            "type": "TemplateProcessing",
            "single": [token("[CLS]"), {"Sequence": {"id": "A", "type_id": 0}}, token("[SEP]")],
            "pair": [token("[CLS]"), {"Sequence": {"id": "A", "type_id": 0}}, token("[SEP]")],
            "special_tokens": {
                name: {"id": name, "ids": [special[name]], "tokens": [name]} for name in ("[CLS]", "[SEP]")
            },
        },
        "decoder": {"type": "WordPiece", "prefix": "##", "cleanup": True},
        "model": {
            "type": "WordPiece",
            "unk_token": "[UNK]",
            "continuing_subword_prefix": "##",
            "max_input_chars_per_word": 100,
            "vocab": {name: index for index, name in enumerate(vocabulary)},
        },
    },
)
write(
    "tokenizer_config.json",
    {
        "tokenizer_class": "BertTokenizer",
        "model_max_length": 512,
        "do_lower_case": True,
        "pad_token": "[PAD]",
        "unk_token": "[UNK]",
        "cls_token": "[CLS]",
        "sep_token": "[SEP]",
        "mask_token": "[MASK]",
    },
)
write("config.json", {"model_type": "bert", "architectures": ["BertModel"], "hidden_size": 384})
