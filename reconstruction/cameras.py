import pycolmap as pc,os
from pathlib import Path
root=Path('fit-data').resolve()
db=root/'sfm.db'
out=root/'recon'
out.mkdir(exist_ok=True)
reader=pc.ImageReaderOptions()
reader.camera_model="SIMPLE_PINHOLE"
reader.default_focal_length_factor=.95
reader.mask_path=root/'masks'
ex=pc.FeatureExtractionOptions()
ex.num_threads=4
ex.sift.max_num_features=2400
ex.sift.peak_threshold=.008
pc.extract_features(db,root/'frames',camera_mode=pc.CameraMode.SINGLE,reader_options=reader,extraction_options=ex,device=pc.Device.cpu)
ma=pc.FeatureMatchingOptions()
ma.num_threads=4
pair=pc.SequentialPairingOptions()
pair.overlap=6
pair.quadratic_overlap=False
pc.match_sequential(db,matching_options=ma,pairing_options=pair,device=pc.Device.cpu)
opts=pc.IncrementalPipelineOptions()
opts.num_threads=4
opts.min_model_size=8
opts.ba_refine_extra_params=False
opts.mapper.init_min_num_inliers=40
opts.mapper.init_min_tri_angle=6
opts.mapper.abs_pose_min_num_inliers=18
r=pc.incremental_mapping(db,root/'frames',out,options=opts)
for k,v in r.items():print(k,v.summary())

