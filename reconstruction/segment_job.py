from pathlib import Path
import zipfile,numpy as np,cv2 as cv,mediapipe as mp,json
cv.setNumThreads(2)
from mediapipe.tasks.python import vision as V,BaseOptions
root=Path('fit-data')
root.mkdir(exist_ok=True)
(root/'frames').mkdir(exist_ok=True)
(root/'masks').mkdir(exist_ok=True)
z=zipfile.ZipFile('frames.zip')
pose=V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path='pose.task'),output_segmentation_masks=True))
seg=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path='segment.tflite'),output_category_mask=True,output_confidence_masks=False))
def main(i):
 name=f'{i:04d}.jpg'
 data=root/f'{i:04d}.npz'
 if data.exists():return
 raw=cv.imdecode(np.frombuffer(z.read(f'frame-{i:05d}.jpg'),np.uint8),1)
 h,w=raw.shape[:2]
 img=cv.resize(raw,(round(720*w/h),720),interpolation=cv.INTER_AREA)
 image=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv.cvtColor(img,cv.COLOR_BGR2RGB))
 p=pose.detect(image)
 cat=seg.segment(image).category_mask.numpy_view().copy()
 land=np.array([[v.x*img.shape[1],v.y*720,v.z*img.shape[1],v.visibility] for v in p.pose_landmarks[0]]) if p.pose_landmarks else np.zeros((33,4))
 pm=(p.segmentation_masks[0].numpy_view()*255).astype('uint8') if p.pose_landmarks else (cat>0).astype('uint8')*255
 np.savez_compressed(data,l=land,p=pm,c=cat)
 if True:
  cv.imwrite(str(root/'frames'/name),img)
  cv.imwrite(str(root/'masks'/(name+'.png')),255-cv.dilate(((cat>0)|(pm>100)).astype('uint8')*255,np.ones((17,17),'uint8')))
 if i%30==0:print(i,raw.shape,img.shape,cat.shape,land[23],flush=True)
for i in range(len(z.namelist())):main(i)
