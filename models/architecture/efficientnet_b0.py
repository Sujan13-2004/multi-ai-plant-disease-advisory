"""
Component 3: EfficientNet-B0 Architecture for Plant Disease Classification (PRJ-17).

Specifications:
- Base Architecture: torchvision.models.efficientnet_b0
- Input Dimensions: 3 x 224 x 224 (RGB)
- Normalization: ImageNet standard (mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
- Classifier Head: Dropout(0.2) -> Linear(in_features=1280, out_features=38)
- Device Support: Automatic CPU / CUDA selection
- Exact Class Alignment: Synchronized with datasets/metadata/class_to_idx.json
"""

import json
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple, Union

import torch
import torch.nn as nn
from torchvision import models, transforms
from torchvision.models import EfficientNet_B0_Weights

logger = logging.getLogger(__name__)

# Standard ImageNet normalization parameters for EfficientNet-B0
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]
DEFAULT_INPUT_SIZE = (3, 224, 224)
NUM_PLANTVILLAGE_CLASSES = 38


class PlantDiseaseEfficientNetB0(nn.Module):
    """
    PyTorch EfficientNet-B0 classifier tailored for the 38-class PlantVillage dataset.
    Replaces the default ImageNet 1000-class linear head with a 38-class classification head.
    """

    def __init__(
        self,
        num_classes: int = NUM_PLANTVILLAGE_CLASSES,
        pretrained: bool = False,
        dropout_rate: float = 0.2
    ):
        """
        Initializes the EfficientNet-B0 architecture.

        Args:
            num_classes: Number of disease target classes (default: 38).
            pretrained: Whether to initialize with ImageNet-1K pretrained weights.
            dropout_rate: Dropout probability in the classification head (default: 0.2).
        """
        super().__init__()
        self.num_classes = num_classes
        self.dropout_rate = dropout_rate
        self.input_size = DEFAULT_INPUT_SIZE
        self.is_weights_loaded = False
        self.weights_path: Optional[str] = None

        # Instantiate torchvision backbone
        weights = None
        if pretrained:
            try:
                weights = EfficientNet_B0_Weights.DEFAULT
                self.backbone = models.efficientnet_b0(weights=weights)
                logger.info("Initialized EfficientNet-B0 with ImageNet-1K pretrained weights.")
            except Exception as e:
                err_msg = (
                    f"Failed to load ImageNet pretrained weights ({e}). "
                    "Pretrained weights (EfficientNet_B0_Weights.DEFAULT) are required for transfer learning. "
                    "Training cannot continue with randomly initialized weights without ImageNet pretraining. "
                    "Please verify internet connectivity or ensure weights are cached."
                )
                logger.error(err_msg)
                raise RuntimeError(err_msg) from e
        else:
            self.backbone = models.efficientnet_b0(weights=None)

        # In_features for EfficientNet-B0 final layer is always 1280
        in_features = self.backbone.classifier[1].in_features
        if in_features != 1280:
            raise ValueError(f"Expected in_features=1280 for EfficientNet-B0, got {in_features}")

        # Replace 1000-class classifier with custom 38-class head
        self.backbone.classifier = nn.Sequential(
            nn.Dropout(p=self.dropout_rate, inplace=True),
            nn.Linear(in_features=in_features, out_features=self.num_classes, bias=True)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Executes model forward pass.

        Args:
            x: Input tensor of shape (batch_size, 3, 224, 224).

        Returns:
            torch.Tensor: Unnormalized class logits of shape (batch_size, num_classes).
        """
        if x.ndim != 4:
            raise ValueError(f"Expected 4D input tensor (B, C, H, W), got shape {tuple(x.shape)}")
        if x.shape[1] != 3:
            raise ValueError(f"Expected 3 channels (RGB), got {x.shape[1]} channels")

        return self.backbone(x)

    def extract_features(self, x: torch.Tensor) -> torch.Tensor:
        """
        Extracts pooled feature representation before the final linear layer.

        Args:
            x: Input tensor of shape (batch_size, 3, 224, 224).

        Returns:
            torch.Tensor: Flattened feature embeddings of shape (batch_size, 1280).
        """
        features = self.backbone.features(x)
        pooled = self.backbone.avgpool(features)
        return torch.flatten(pooled, 1)

    def load_weights(
        self,
        weights_path: Union[str, Path],
        device: Optional[torch.device] = None
    ) -> bool:
        """
        Loads trained model checkpoint weights into the architecture safely.

        Args:
            weights_path: Path to the .pth or .pt checkpoint file.
            device: Target torch device (CPU or CUDA).

        Returns:
            bool: True if weights loaded successfully.
        """
        weights_path = Path(weights_path)
        if not weights_path.exists():
            raise FileNotFoundError(f"Checkpoint file not found: {weights_path}")

        if device is None:
            device = get_device()

        try:
            checkpoint = torch.load(weights_path, map_location=device, weights_only=True)
            # Support both direct state_dict and checkpoint dictionaries
            if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
                state_dict = checkpoint["state_dict"]
            elif isinstance(checkpoint, dict) and "model_state_dict" in checkpoint:
                state_dict = checkpoint["model_state_dict"]
            else:
                state_dict = checkpoint

            # Strip potential 'module.' prefixes if trained with DataParallel
            cleaned_state_dict = {}
            for k, v in state_dict.items():
                name = k[7:] if k.startswith("module.") else k
                cleaned_state_dict[name] = v

            self.load_state_dict(cleaned_state_dict, strict=True)
            self.is_weights_loaded = True
            self.weights_path = str(weights_path)
            self.to(device)
            self.eval()
            logger.info(f"Loaded trained weights from: {weights_path} onto {device}")
            return True
        except Exception as e:
            logger.error(f"Failed to load checkpoint from {weights_path}: {e}")
            raise


# ==============================================================================
# Helper & Utility Functions
# ==============================================================================

def get_device(preferred_device: Optional[str] = None) -> torch.device:
    """
    Selects optimal execution device (CUDA GPU if available, otherwise CPU).

    Args:
        preferred_device: Optional explicit device string ('cpu', 'cuda', 'cuda:0').

    Returns:
        torch.device: The resolved PyTorch device.
    """
    if preferred_device:
        return torch.device(preferred_device)
    if torch.cuda.is_available():
        return torch.device("cuda")
    return torch.device("cpu")


def create_efficientnet_b0(
    num_classes: int = NUM_PLANTVILLAGE_CLASSES,
    pretrained: bool = False,
    dropout_rate: float = 0.2,
    device: Optional[torch.device] = None
) -> PlantDiseaseEfficientNetB0:
    """
    Factory function to instantiate and place the model on the target device.

    Args:
        num_classes: Output class count (default: 38).
        pretrained: Whether to initialize with ImageNet weights.
        dropout_rate: Dropout rate in classifier head (default: 0.2).
        device: Target execution device.

    Returns:
        PlantDiseaseEfficientNetB0: Initialized model instance.
    """
    if device is None:
        device = get_device()

    model = PlantDiseaseEfficientNetB0(
        num_classes=num_classes,
        pretrained=pretrained,
        dropout_rate=dropout_rate
    )
    return model.to(device)


def load_model(
    weights_path: Optional[Union[str, Path]] = None,
    num_classes: int = NUM_PLANTVILLAGE_CLASSES,
    device: Optional[torch.device] = None
) -> PlantDiseaseEfficientNetB0:
    """
    Loads an EfficientNet-B0 model ready for inference or fine-tuning.

    Args:
        weights_path: Optional path to .pth checkpoint.
        num_classes: Number of output categories (default: 38).
        device: Target device (CPU or CUDA).

    Returns:
        PlantDiseaseEfficientNetB0: Configured model in eval mode.
    """
    if device is None:
        device = get_device()

    model = create_efficientnet_b0(num_classes=num_classes, pretrained=False, device=device)

    if weights_path and Path(weights_path).exists():
        model.load_weights(weights_path, device=device)
    else:
        logger.info("Instantiated model without weights checkpoint (architecture only).")

    model.eval()
    return model


def get_eval_transforms() -> transforms.Compose:
    """
    Standard evaluation transform pipeline for EfficientNet-B0:
    - Resize to 224 x 224 pixels (Bilinear interpolation)
    - Convert to float tensor scaled to [0.0, 1.0]
    - Normalize with ImageNet mean and std
    """
    return transforms.Compose([
        transforms.Resize((224, 224), interpolation=transforms.InterpolationMode.BILINEAR),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD)
    ])


def load_class_mapping(
    mapping_path: Optional[Union[str, Path]] = None
) -> Tuple[Dict[str, int], Dict[int, str]]:
    """
    Loads class-to-index mapping from datasets/metadata/class_to_idx.json.

    Returns:
        Tuple[Dict[str, int], Dict[int, str]]: (class_to_idx, idx_to_class) mappings.
    """
    if mapping_path is None:
        # Default to project root metadata path
        project_root = Path(__file__).resolve().parents[2]
        mapping_path = project_root / "datasets" / "metadata" / "class_to_idx.json"

    mapping_path = Path(mapping_path)
    if not mapping_path.exists():
        raise FileNotFoundError(f"Class mapping file not found at: {mapping_path}")

    with open(mapping_path, "r", encoding="utf-8") as f:
        class_to_idx: Dict[str, int] = json.load(f)

    if len(class_to_idx) != NUM_PLANTVILLAGE_CLASSES:
        raise ValueError(
            f"Expected {NUM_PLANTVILLAGE_CLASSES} classes in mapping, got {len(class_to_idx)}"
        )

    idx_to_class: Dict[int, str] = {v: k for k, v in class_to_idx.items()}
    return class_to_idx, idx_to_class


def predict_tensor(
    model: PlantDiseaseEfficientNetB0,
    tensor: torch.Tensor,
    idx_to_class: Optional[Dict[int, str]] = None,
    topk: int = 5,
    device: Optional[torch.device] = None
) -> Dict[str, Any]:
    """
    Executes model inference on a normalized 4D image tensor and returns
    predicted class, confidence score, and top-5 ranked candidates.

    Args:
        model: PlantDiseaseEfficientNetB0 instance.
        tensor: Normalized input tensor of shape (1, 3, 224, 224) or (3, 224, 224).
        idx_to_class: Index to class name mapping dictionary.
        topk: Number of candidate predictions to return (default: 5).
        device: Target execution device.

    Returns:
        Dict[str, Any]: Prediction payload with top class, confidence, and top-k rankings.
    """
    if idx_to_class is None:
        _, idx_to_class = load_class_mapping()

    if device is None:
        device = next(model.parameters()).device

    if tensor.ndim == 3:
        tensor = tensor.unsqueeze(0)

    tensor = tensor.to(device)

    model.eval()
    with torch.no_grad():
        logits = model(tensor)
        probabilities = torch.softmax(logits, dim=1)[0]
        topk_probs, topk_indices = torch.topk(probabilities, k=min(topk, len(idx_to_class)))

    top_candidates: List[Dict[str, Any]] = []
    for prob, idx in zip(topk_probs.tolist(), topk_indices.tolist()):
        class_name = idx_to_class.get(idx, f"Class_{idx}")
        crop = class_name.split("___")[0].replace("_", " ") if "___" in class_name else "Unknown"
        disease = class_name.split("___")[1].replace("_", " ") if "___" in class_name else class_name
        is_healthy = "healthy" in class_name.lower()

        top_candidates.append({
            "class_index": idx,
            "class_name": class_name,
            "crop": crop,
            "disease_name": disease,
            "is_healthy": is_healthy,
            "confidence": round(prob, 4)
        })

    primary = top_candidates[0]
    return {
        "model_version": "EfficientNet-B0-PlantVillage-v1.0",
        "predicted_class": primary["class_name"],
        "plantvillage_label": primary["class_name"],
        "crop": primary["crop"],
        "disease_name": primary["disease_name"],
        "is_healthy": primary["is_healthy"],
        "confidence": primary["confidence"],
        "top_5_predictions": top_candidates,
        "top_candidates": top_candidates  # Backward compatibility alias
    }
