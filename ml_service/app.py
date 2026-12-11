import os
import requests
from io import BytesIO
from flask import Flask, request, jsonify
import torch
import torchvision.models as models
import torchvision.transforms as transforms
from PIL import Image

app = Flask(__name__)

# Load pre-trained ResNet18 model
print("[ML Service] Loading PyTorch model (ResNet18)...")
weights = models.ResNet18_Weights.DEFAULT
model = models.resnet18(weights=weights)
# Remove the final classification layer to get the feature embeddings (512-d)
model = torch.nn.Sequential(*(list(model.children())[:-1]))
model.eval()
print("[ML Service] Model loaded.")

preprocess = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

@app.route('/extract_features', methods=['POST'])
def extract_features():
    data = request.json
    image_path = data.get('image_path')
    
    if not image_path:
        return jsonify({'error': 'Invalid or missing image path'}), 400
        
    try:
        # Load and preprocess image
        if image_path.startswith('http'):
            response = requests.get(image_path)
            image = Image.open(BytesIO(response.content)).convert('RGB')
        else:
            if not os.path.exists(image_path):
                return jsonify({'error': 'Image path does not exist on disk'}), 400
            image = Image.open(image_path).convert('RGB')
            
        input_tensor = preprocess(image)
        input_batch = input_tensor.unsqueeze(0) # Create a mini-batch as expected by the model
        
        # Move input and model to GPU for speed if available
        if torch.cuda.is_available():
            input_batch = input_batch.to('cuda')
            model.to('cuda')
            
        with torch.no_grad():
            output = model(input_batch)
            
        # Flatten the output to a 1D list
        embedding = output.squeeze().tolist()
        
        return jsonify({'embedding': embedding})
    except Exception as e:
        print("Error extracting features:", e)
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5001, debug=False)
