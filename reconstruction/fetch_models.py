"""Fetch the exact MediaPipe model files used by the PNY worker."""
import hashlib
from pathlib import Path
from urllib.request import urlopen

FILES = {
    "pose.task": ("pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task", "5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1"),
    "segment.tflite": ("image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite", "c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0"),
}

if __name__ == "__main__":
    for filename, (path, expected) in FILES.items():
        target = Path(__file__).parent / filename
        if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == expected:
            continue
        with urlopen("https://storage.googleapis.com/mediapipe-models/" + path, timeout=90) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest() != expected:
            raise ValueError(f"Unexpected checksum for {filename}")
        target.write_bytes(data)
        print(f"Verified {filename}")
