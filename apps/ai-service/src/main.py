from fastapi import FastAPI
from pydantic import BaseModel
import random
import uvicorn

app = FastAPI(title="EagleSpark Inference Service", version="1.0.0")

class InferRequest(BaseModel):
    imageKey: str

@app.get('/health')
def health():
    return {"status": "ok"}

@app.post('/infer')
def infer(payload: InferRequest):
    confidence = round(random.uniform(0.72, 0.99), 4)
    defect = random.choice(["scratch", "contamination", "edge-chip", "none"])
    return {
        "defectClass": defect,
        "confidence": confidence,
        "modelVersion": "wafernet-v2.3.1",
        "humanReview": confidence < 0.8
    }

if __name__ == '__main__':
    uvicorn.run(app, host='0.0.0.0', port=8000)
