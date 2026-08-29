from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.concurrency import run_in_threadpool
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
import torch
import io
import uvicorn

app = FastAPI(title="Content Moderation ML Service")

# Load Model (CLIP - ViT-Base-Patch32)
# This model is efficient and good at zero-shot classification for general concepts
MODEL_ID = "openai/clip-vit-base-patch32"
model = None
processor = None

@app.on_event("startup")
async def load_model():
    global model, processor
    print("Loading AI Models... this may take a moment.")
    try:
        model = CLIPModel.from_pretrained(MODEL_ID)
        processor = CLIPProcessor.from_pretrained(MODEL_ID)
        print("AI Models Loaded Successfully.")
    except Exception as e:
        print(f"Error loading model: {e}")

def analyze_image_zero_shot(image_bytes, labels):
    """
    Compares the image against a list of text labels and returns the best match.
    """
    if model is None or processor is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # Prepare inputs
        inputs = processor(text=labels, images=image, return_tensors="pt", padding=True)
        
        # Inference
        with torch.no_grad():
            outputs = model(**inputs)
        
        # Calculate probabilities (softmax)
        logits_per_image = outputs.logits_per_image
        probs = logits_per_image.softmax(dim=1)
        
        # Extract scores
        score_list = probs[0].tolist()
        max_score = max(score_list)
        max_index = score_list.index(max_score)
        
        return labels[max_index], max_score, {l: s for l, s in zip(labels, score_list)}
    except Exception as e:
        print(f"Analysis failed: {e}")
        raise HTTPException(status_code=500, detail="Image analysis failed")

@app.post("/nsfw")
async def check_nsfw(image: UploadFile = File(...)):
    # Define prompts to distinguish between safe, nude, and gore
    prompts = [
        "a photo of a nude person", 
        "sexual content", 
        "blood and gore", 
        "violent image", 
        "a normal safe photo"
    ]
    # Map prompts to backend labels
    mapping = {
        "a photo of a nude person": "nude",
        "sexual content": "sexual",
        "blood and gore": "blood",
        "violent image": "violence",
        "a normal safe photo": "safe"
    }
    
    content = await image.read()
    detected_prompt, score, all_scores = await run_in_threadpool(analyze_image_zero_shot, content, prompts)
    
    return {"label": mapping[detected_prompt], "score": score}

@app.post("/deepfake")
async def check_deepfake(image: UploadFile = File(...)):
    prompts = ["a deepfake artificial face", "a real authentic face"]
    content = await image.read()
    _, _, all_scores = await run_in_threadpool(analyze_image_zero_shot, content, prompts)
    
    # Score for deepfake
    fake_score = all_scores["a deepfake artificial face"]
    return {"isDeepfake": fake_score > 0.5, "score": fake_score}

@app.post("/ai-generated")
async def check_ai_generated(image: UploadFile = File(...)):
    prompts = ["an ai generated image", "a real photograph"]
    content = await image.read()
    _, _, all_scores = await run_in_threadpool(analyze_image_zero_shot, content, prompts)
    
    ai_score = all_scores["an ai generated image"]
    return {"isAiGenerated": ai_score > 0.6, "score": ai_score}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
