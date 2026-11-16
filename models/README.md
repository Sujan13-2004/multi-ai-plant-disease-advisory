# Deep Learning Models (PRJ-17)

## Model Architecture: EfficientNet-B0

This directory manages the convolutional neural network architectures and weights for plant disease classification.

### Specifications
- **Base Architecture:** EfficientNet-B0 (Tan & Le, 2019)
- **Framework:** PyTorch (`torch`, `torchvision`)
- **Input Dimensions:** `3 x 224 x 224` (RGB)
- **Pretrained Weights:** Transfer learning initialized from ImageNet-1K
- **Output Classes:** 38 crop-disease categories from PlantVillage
- **Classifier Head:** Dropout (0.2) -> Linear(in_features=1280, out_features=38)

### Preprocessing Pipeline
1. Input image format: JPEG / PNG / WEBP
2. Resize to 224 x 224 px using Bilinear interpolation
3. Channel conversion: RGB
4. Tensor scaling: [0.0, 1.0]
5. Normalization: ImageNet mean `[0.485, 0.456, 0.406]` and std `[0.229, 0.224, 0.225]`

*Note: Phase 1 establishes the architecture contracts and preprocessing module. Full model training, hyperparameter tuning, and checkpoint export will be performed in Phase 2.*

