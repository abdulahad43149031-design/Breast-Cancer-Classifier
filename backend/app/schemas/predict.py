from pydantic import BaseModel, Field
from typing import List, Dict

class PredictionInput(BaseModel):
    # Mean features
    mean_radius: float = Field(14.12729, description="Mean of distances from center to points on the perimeter", ge=0.0)
    mean_texture: float = Field(19.28965, description="Standard deviation of gray-scale values", ge=0.0)
    mean_perimeter: float = Field(91.96903, description="Mean perimeter of the tumor", ge=0.0)
    mean_area: float = Field(654.88910, description="Mean area of the tumor", ge=0.0)
    mean_smoothness: float = Field(0.09636, description="Mean of local variation in radius lengths", ge=0.0)
    mean_compactness: float = Field(0.10434, description="Mean of perimeter^2 / area - 1.0", ge=0.0)
    mean_concavity: float = Field(0.08880, description="Mean of severity of concave portions of the contour", ge=0.0)
    mean_concave_points: float = Field(0.04892, description="Mean for number of concave portions of the contour", ge=0.0)
    mean_symmetry: float = Field(0.18116, description="Mean symmetry of the tumor", ge=0.0)
    mean_fractal_dimension: float = Field(0.06280, description="Mean for 'coastline approximation' - 1", ge=0.0)

    # Error features
    radius_error: float = Field(0.40517, description="Standard error of the radius", ge=0.0)
    texture_error: float = Field(1.21685, description="Standard error of the texture", ge=0.0)
    perimeter_error: float = Field(2.86600, description="Standard error of the perimeter", ge=0.0)
    area_error: float = Field(40.33708, description="Standard error of the area", ge=0.0)
    smoothness_error: float = Field(0.00704, description="Standard error of local variation", ge=0.0)
    compactness_error: float = Field(0.02548, description="Standard error of compactness", ge=0.0)
    concavity_error: float = Field(0.03189, description="Standard error of concavity", ge=0.0)
    concave_points_error: float = Field(0.01180, description="Standard error of concave points", ge=0.0)
    symmetry_error: float = Field(0.02054, description="Standard error of symmetry", ge=0.0)
    fractal_dimension_error: float = Field(0.00379, description="Standard error of coastline approximation", ge=0.0)

    # Worst features
    worst_radius: float = Field(16.26919, description="Worst or largest mean value for tumor radius", ge=0.0)
    worst_texture: float = Field(25.67722, description="Worst or largest mean value for tumor texture", ge=0.0)
    worst_perimeter: float = Field(107.26121, description="Worst or largest mean value for tumor perimeter", ge=0.0)
    worst_area: float = Field(880.58313, description="Worst or largest mean value for tumor area", ge=0.0)
    worst_smoothness: float = Field(0.13237, description="Worst or largest mean value for tumor smoothness", ge=0.0)
    worst_compactness: float = Field(0.25427, description="Worst or largest mean value for tumor compactness", ge=0.0)
    worst_concavity: float = Field(0.27219, description="Worst or largest mean value for tumor concavity", ge=0.0)
    worst_concave_points: float = Field(0.11461, description="Worst or largest mean value for tumor concave points", ge=0.0)
    worst_symmetry: float = Field(0.29008, description="Worst or largest mean value for tumor symmetry", ge=0.0)
    worst_fractal_dimension: float = Field(0.08395, description="Worst or largest mean value for tumor fractal dimension", ge=0.0)

    def to_features_list(self) -> List[float]:
        """
        Returns the features in the exact order scikit-learn expects them.
        The order is determined by the load_breast_cancer().feature_names.
        """
        return [
            self.mean_radius, self.mean_texture, self.mean_perimeter, self.mean_area, self.mean_smoothness,
            self.mean_compactness, self.mean_concavity, self.mean_concave_points, self.mean_symmetry, self.mean_fractal_dimension,
            self.radius_error, self.texture_error, self.perimeter_error, self.area_error, self.smoothness_error,
            self.compactness_error, self.concavity_error, self.concave_points_error, self.symmetry_error, self.fractal_dimension_error,
            self.worst_radius, self.worst_texture, self.worst_perimeter, self.worst_area, self.worst_smoothness,
            self.worst_compactness, self.worst_concavity, self.worst_concave_points, self.worst_symmetry, self.worst_fractal_dimension
        ]

class PredictionResponse(BaseModel):
    prediction: int = Field(..., description="0 for Malignant, 1 for Benign")
    class_name: str = Field(..., description="Malignant or Benign")
    probabilities: Dict[str, float] = Field(..., description="Probability scores for each class")
    confidence: float = Field(..., description="Confidence of the predicted class")
