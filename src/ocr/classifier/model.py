"""MobileNet V3 Small — shared backbone + RankHead (13) + SuitHead (4)."""
from __future__ import annotations

import torch
import torch.nn as nn

RANK_CLASSES = ["2", "3", "4", "5", "6", "7", "8", "9",
                "T", "J", "Q", "K", "A"]
SUIT_CLASSES = ["c", "d", "h", "s"]

MODEL_VERSION = "mobilenet_v3_small"


class CardMobileNetV3Small(nn.Module):
    def __init__(self, pretrained: bool = False):
        super().__init__()
        from torchvision.models import MobileNet_V3_Small_Weights, mobilenet_v3_small

        weights = MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
        base = mobilenet_v3_small(weights=weights)
        self.register_buffer(
            "_mean",
            torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1),
            persistent=False,
        )
        self.register_buffer(
            "_std",
            torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1),
            persistent=False,
        )
        self.features = base.features
        self.avgpool = base.avgpool
        in_features = base.classifier[0].in_features
        self.shared = nn.Sequential(
            nn.Linear(in_features, 512),
            nn.Hardswish(inplace=True),
            nn.Dropout(0.2),
        )
        self.rank_head = nn.Linear(512, len(RANK_CLASSES))
        self.suit_head = nn.Linear(512, len(SUIT_CLASSES))

    def forward(self, x: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        x = (x - self._mean) / self._std
        f = self.features(x)
        f = self.avgpool(f)
        f = torch.flatten(f, 1)
        f = self.shared(f)
        return self.rank_head(f), self.suit_head(f)


def load_model(ckpt) -> CardMobileNetV3Small:
    net = CardMobileNetV3Small()
    net.load_state_dict(torch.load(ckpt, map_location="cpu", weights_only=True))
    return net.eval()
