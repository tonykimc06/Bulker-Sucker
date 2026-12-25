# 헬창과 모기 3D 모델

[Viewer.html](Viewer.html)을 WebGL 지원 브라우저에서 열면 서버 없이 두 캐릭터를 살펴볼 수 있습니다. 모델과 Three.js가 파일에 포함되어 있습니다.

- 드래그로 회전하고 휠이나 두 손가락으로 확대합니다. Shift를 누른 채 드래그하면 화면이 이동하고 더블클릭하면 시점이 초기화됩니다.
- 헬창은 기본·중간·최대 체형을 선택하거나 팔, 어깨, 가슴, 등, 하체를 따로 조절할 수 있습니다.
- 모기는 날갯짓을 켤 수 있습니다. 위에서 보면 날개를 펼친 자세로 바뀝니다.

[함께 보기](Duo.png) · [헬창 성장 단계](Growth.png) · [헬창 정면·측면·후면](Bulker-views.png) · [모기 정면·측면·윗면](Sucker-views.png)

## 편집과 게임 적용

[Blender 원본](Bulker-Sucker.blend)에서 `BULKER`를 선택한 뒤 오브젝트 속성의 사용자 정의 속성에서 `Arms`, `Shoulders`, `Chest`, `Back`, `Legs` 값을 0~1 사이로 바꾸면 연결된 셰이프 키가 함께 움직입니다. 촬영용 장면에서는 모기를 1.49배로 키웠습니다.

개별 GLB는 각각 원점에 배치했고 위쪽은 +Y, 정면은 +Z입니다. 촬영용 위치와 확대 배율은 포함하지 않았습니다.

- [Bulker.glb](Bulker.glb)의 메시마다 영향을 받는 부위가 다릅니다. 같은 이름의 모프 타깃에 같은 값을 적용하세요.
- [Sucker.glb](Sucker.glb)는 날개 뿌리에 `Wing.L`과 `Wing.R`의 회전 중심이 있습니다. 날갯짓은 미리보기에서 계산합니다.

## 게임에서 보이는 모습

진영 선택 화면과 대전에서 같은 캐릭터 모델을 사용합니다. 헬창의 머리와 주먹, 신발, 모기의 머리와 몸통, 배는 Blender에서 줄인 메시를 사용합니다. 틈새의 은은한 그림자는 변환할 때 계산해 정점에 저장합니다. 구름 세 종류도 게임용으로 따로 줄입니다.

[게임 렌더러](../BULKER_SUCKER/source/world.js)에서 헬창의 팔다리와 운동복, 모기의 더듬이와 다리, 날개를 만듭니다. 근육의 성장과 운동 동작, 흡혈 부위의 부기, 날갯짓도 여기서 처리합니다. 자식 모기는 여러 마리가 동시에 나타나므로 몸통과 다리를 단순화했습니다.

[전체 트레일러 59초](gameplay/trailer.mp4) · [나무 투척부터 마지막 도약까지 19초](gameplay/trailer-finale.mp4)

메인 화면 왼쪽 아래에서 **트레일러 보기**를 선택하면 게임 엔진이 장면을 실시간으로 그립니다. 스페이스바로 일시정지하거나 이어 볼 수 있고, Esc를 누르면 로비로 돌아갑니다. 위 두 영상은 같은 장면을 1920×1080 해상도와 초당 24프레임으로 녹화한 파일입니다.

저사양 모드를 끄면 16:9 기준 최대 1080p로 플레이할 수 있습니다. 기기에 부하가 걸리면 해상도가 자동으로 낮아집니다.

[메인 화면](gameplay/home.png) · [두 캐릭터](gameplay/preview.png) · [커스터마이징 예시](gameplay/custom.png) · [짐박스 입구](gameplay/entrance.png) · [헬스장 내부](gameplay/gym.png) · [편의점과 카페](gameplay/storefronts.png) · [모기 시점의 밤거리](gameplay/street-m.png) · [김가네 골목](gameplay/night-street.png) · [한빛약국 사거리](gameplay/avenue.png)

상가 30채에 서로 다른 1층 매장이 있습니다. 25채에는 2층부터 최대 4층까지 매장과 사무실 45곳이 더 있습니다. 메가MGC커피 위 레코드숍의 음반 간판, 김가네의 기와 처마, 한빛약국의 십자 간판으로 방향을 찾을 수 있습니다. 옥상에 착지하는 높이는 건물마다 다릅니다. 물탱크와 간판 등 옥상 장식에는 별도의 충돌 판정이 없습니다.

게임 속 지점과 상가 배치는 가상입니다. [짐박스](https://gymboxx.com/), [GS25](https://www.gsretail.com/brand/gs25?uiel=Mobile), [메가MGC커피](https://www.mega-mgccoffee.com/) 등을 참고해 [shops.js](../BULKER_SUCKER/source/shops.js)에서 간판과 진열대를 그립니다. [sim.js](../BULKER_SUCKER/source/sim.js)의 `blocks`에 있는 상호가 매장 외관과 옥상 풀업 안내에 함께 쓰입니다. 간판과 진열대는 배경 소품이며 상점 안으로 들어가거나 물건을 구매할 수는 없습니다.

두 Blender 원본을 수정했다면 저장소 루트에서 다음 명령으로 게임용 `shapes.js`와 실행 파일을 갱신합니다. 게임 코드만 변경했다면 마지막 명령만 실행하면 됩니다.

```sh
"/Applications/Blender.app/Contents/MacOS/Blender" -b --factory-startup --python-exit-code 1 --python BULKER_SUCKER/source/bake_models.py
python3 BULKER_SUCKER/source/pack.py
```

## 원본에서 다시 만들기

Blender 3.6과 Python 3을 사용했습니다. 아래 명령을 저장소 루트에서 실행하면 기존 모델, 렌더 이미지, 미리보기 파일을 덮어씁니다. 직접 편집한 파일은 먼저 다른 이름으로 저장하세요.

```sh
"/Applications/Blender.app/Contents/MacOS/Blender" -b -t 6 --factory-startup --python-exit-code 1 --python models/source/sculpt.py -- export pair lineup
python3 models/source/pack.py
```
