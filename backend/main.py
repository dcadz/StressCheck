import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MODEL_PATH = (
    Path(__file__).parent
    / "model"
    / "student_stress_final_model.joblib"
)
artifact = None


class StressInput(BaseModel):
    age: int = Field(ge=17, le=25)
    sex: Literal["Male", "Female"]
    units_enrolled: int = Field(ge=15, le=26)
    current_gwa: float = Field(ge=1.0, le=3.0)
    sleep_hours: float = Field(ge=2.5, le=10.0)
    resting_heart_rate: int | None = Field(
        default=None, ge=52, le=113
    )
    daily_screen_time_hrs: float = Field(ge=0.5, le=18.0)
    weekly_exercise_min: int | None = Field(
        default=None, ge=0, le=600
    )
    deadlines_this_week: int = Field(ge=0, le=12)
    caffeine_cups_per_day: int = Field(ge=0, le=7)
    social_support_1to5: int = Field(ge=1, le=5)
    financial_worry_1to5: int = Field(ge=1, le=5)


def clean_feature_name(transformed_name: str) -> str:
    name = transformed_name.split("__", 1)[-1]
    if name.startswith("sex_"):
        return "sex"
    return name


def calculate_top_factors(pipeline, frame: pd.DataFrame):
    """Approximate local factors using the fitted LR coefficients."""
    preprocessor = pipeline.named_steps["prep"]
    classifier = pipeline.named_steps["clf"]
    transformed = preprocessor.transform(frame)
    if hasattr(transformed, "toarray"):
        transformed = transformed.toarray()
    transformed = np.asarray(transformed)[0]
    feature_names = preprocessor.get_feature_names_out()
    classes = list(classifier.classes_)
    low_index = classes.index(0)
    high_index = classes.index(2)
    stress_direction = (
        classifier.coef_[high_index]
        - classifier.coef_[low_index]
    )
    contributions = transformed * stress_direction
    aggregated = {}
    for name, contribution in zip(feature_names, contributions):
        feature = clean_feature_name(str(name))
        aggregated[feature] = (
            aggregated.get(feature, 0.0) + float(contribution)
        )
    ranked = sorted(
        aggregated.items(),
        key=lambda item: abs(item[1]),
        reverse=True,
    )[:5]
    return [
        {
            "feature": feature,
            "effect": (
                "increases stress"
                if contribution >= 0
                else "decreases stress"
            ),
        }
        for feature, contribution in ranked
    ]


@asynccontextmanager
async def lifespan(app: FastAPI):
    global artifact
    if not MODEL_PATH.exists():
        raise RuntimeError("The model file was not found.")
    artifact = joblib.load(MODEL_PATH)
    yield


app = FastAPI(
    title="StressCheck Prediction API",
    description=(
        "Educational stress prediction using synthetic data."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Only the deployed frontend and local development may call the API.
# Override with a comma-separated ALLOWED_ORIGINS environment variable.
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "https://stress-check-coral.vercel.app,http://localhost:8443",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": artifact is not None,
    }


@app.post("/predict")
def predict(payload: StressInput):
    try:
        pipeline = artifact["pipeline"]
        inverse_mapping = artifact["inverse_target_mapping"]
        feature_columns = artifact["feature_columns"]
        values = payload.model_dump()
        frame = pd.DataFrame(
            [values],
            columns=feature_columns,
        ).replace({None: np.nan})
        prediction_number = int(pipeline.predict(frame)[0])
        raw_probabilities = pipeline.predict_proba(frame)[0]
        classifier = pipeline.named_steps["clf"]
        probabilities = {
            inverse_mapping[int(class_number)]: float(probability)
            for class_number, probability in zip(
                classifier.classes_,
                raw_probabilities,
            )
        }
        return {
            "prediction": inverse_mapping[prediction_number],
            "probabilities": {
                "Low": probabilities["Low"],
                "Moderate": probabilities["Moderate"],
                "High": probabilities["High"],
            },
            "top_factors": calculate_top_factors(
                pipeline, frame
            ),
            "error": None,
        }
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Prediction is temporarily unavailable.",
        )