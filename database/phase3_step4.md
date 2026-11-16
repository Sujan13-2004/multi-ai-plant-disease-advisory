We have successfully verified the trained EfficientNet-B0 checkpoint.

Checkpoint:
models/weights/efficientnet_b0_plantvillage_best.pth

Verification results:
- 38 output classes
- 360/360 state dictionary keys matched
- Forward pass successful
- Input size: 224x224 RGB
- Model parameters: 4,056,226

Now implement integration of this trained model with the existing FastAPI backend.

Requirements:

1. Inspect the existing backend structure and DiseaseDetectionModel wrapper.
2. Load the trained checkpoint using the existing PlantDiseaseEfficientNetB0 architecture.
3. Use CPU or CUDA automatically depending on availability.
4. Apply the same ImageNet normalization used during training.
5. Return:
   - Predicted disease class
   - Confidence score
   - Top-5 candidate predictions
6. Map predictions using the existing class_to_idx.json.
7. Add or update the disease prediction API endpoint.
8. Handle invalid images and model-loading errors safely.
9. Do not retrain the model.
10. Do not create additional agents or change the approved project architecture.
11. Add appropriate unit tests.
12. Preserve all existing functionality.

First inspect the project and propose the implementation plan. Do not modify files until the plan is presented.