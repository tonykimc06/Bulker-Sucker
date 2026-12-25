# 오전 하늘의 구름

[3D 미리보기](Viewer.html)를 WebGL 지원 브라우저에서 열면 인터넷 연결 없이 구름을 돌려 볼 수 있습니다. 구름을 선택하고 드래그하거나 방향키로 회전하세요. 휠과 두 손가락으로 확대할 수 있습니다. **밑에서 보기**는 거리에서 하늘을 올려다보는 각도입니다.

[세 모델 비교](Clouds.png) · [정면, 사선, 밑면](Views.png) · [모기와 함께 본 예시](Flight.png) · [Blender 원본](Clouds.blend)

| 모델 | 용도 | 삼각형 수 |
| --- | --- | ---: |
| [뭉게구름](Cumulus.glb) | 큰 덩어리로 하늘의 중심을 잡을 때 | 3,712 |
| [긴 구름](Breeze.glb) | 건물 위와 수평선에 낮게 놓을 때 | 2,440 |
| [꼬마 구름](Puff.glb) | 큰 구름 사이에 간격을 두고 띄울 때 | 1,392 |

각 GLB는 원점 중심의 메시 1개와 재질 1개로 구성됩니다. +Y가 위쪽이고 +Z가 정면입니다. 표면의 명암은 정점 색상에 저장했고 조명에 따라 색이 바뀌지 않도록 `KHR_materials_unlit`을 사용했습니다. 별도 텍스처가 필요 없습니다. 게임에 적용할 때는 하늘에 거리 안개가 덮이지 않도록 구름 재질의 `fog`를 꺼 주세요.

Blender 원본의 `Clouds` 컬렉션에는 세 모델만 있습니다. 렌더용 하늘은 뷰포트에서 숨겨 두었습니다. 게임에서는 [경량화한 세 모델](../README.md#편집과-게임-적용)을 하늘에 배치하고 화면 안에 들어오는 구름만 그립니다. 위 표의 삼각형 수는 원본 GLB 기준입니다.

## 다시 만들기

Blender 3.6과 Python 3을 사용했습니다. 저장소 루트에서 아래 명령을 실행하면 이 폴더의 모델과 렌더, 미리보기를 덮어씁니다. 직접 수정한 파일은 먼저 다른 이름으로 저장하세요.

```sh
"/Applications/Blender.app/Contents/MacOS/Blender" -b -t 6 --factory-startup --python-exit-code 1 --python models/clouds/source/clouds.py
python3 models/clouds/source/pack.py
```
