import pandas as pd
from sklearn.datasets import load_breast_cancer
from typing import Tuple

def load_breast_cancer_data() -> Tuple[pd.DataFrame, pd.Series, list]:
    """
    Loads the breast cancer dataset from scikit-learn.
    Returns:
        X: pd.DataFrame containing the features.
        y: pd.Series containing the targets (0 = malignant, 1 = benign).
        feature_names: list of feature names.
    """
    data = load_breast_cancer()
    X = pd.DataFrame(data.data, columns=data.feature_names)
    y = pd.Series(data.target, name="target")
    feature_names = list(data.feature_names)
    return X, y, feature_names
