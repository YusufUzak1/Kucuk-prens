# Little Prince 3D — Kurulum

Bu paket, projenin dosya yapısını ve Adım 1-2 kodlarını içerir
(Sahne/Gezegen kurulumu + Karakterin küresel yerçekimi hizalaması).

## Kurulum

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Geliştirme sunucusunu başlat
npm run dev
```

Terminalde çıkan adresi (genelde http://localhost:5173) tarayıcıda aç.

## Ne görmelisin?

- Ortada, belirgin **basamaklı/toon gölgelendirmeli** yeşil bir küre (gezegen).
- Kürenin üstünde duran, dik hizalanmış küçük bej bir kapsül (karakter).

## Sırada ne var?

- `src/hooks/useSphericalMovement.ts` → Adım 3: WASD hareketi
- `src/components/CameraRig.tsx` → Adım 4: Karakteri takip eden kamera

Bu iki dosya şu an bilerek boş/placeholder bırakıldı.

## Step 3 & 4 — Movement & Camera

Added:
- `src/hooks/useSphericalMovement.ts` — WASD/arrow key state tracking.
- `src/types.ts` — shared `CharacterState` (position/forward/normal) passed
  between `Character` and `CameraRig` without React re-renders.
- `src/components/CameraRig.tsx` — smooth third-person follow camera with
  `camera.up` locked to the surface normal (prevents flipping near poles).
- `sphericalMath.ts` gained `buildSurfaceOrientation` and `rotateAroundSphere`.

Test: use W/A/S/D or arrow keys to walk the capsule around the planet. The
small red sphere on the capsule marks its facing direction. The camera should
follow smoothly and stay upright relative to the local surface no matter
where you walk — try circling all the way to the "far side" of the planet.

## Filled-in gaps

- **Jump (Space bar)** — adds outward radial velocity that gravity pulls back
  toward the surface. Works anywhere on the sphere since "down" is always
  toward the planet center. Logic lives in `Character.tsx` (`verticalVelocity`
  / `jumpOffset` refs) and tuning constants are in `constants.ts`
  (`JUMP_SPEED`, `GRAVITY`).
- **Toon outline** — inverted-hull technique (enlarged duplicate mesh, back
  faces only, unlit dark material) on both `Planet.tsx` and `Character.tsx`.
  This is what actually sells the "comic-book" look — flat toon shading alone
  reads as a video game, not an illustration.
- **Starfield backdrop** — `SpaceBackground.tsx` using drei's `<Stars>`, purely
  decorative.

Test: jump while walking, jump near the "far side" of the planet (gravity
should still pull you back down correctly), and check the outline renders
consistently as the camera orbits around both planet and character.

## GLTF karakter + yürüme animasyonu

- `public/models/Fox.glb` — Khronos'un açık kaynak "Fox" örnek modeli
  (Walk / Survey / Run klipleri içerir). Gerçek bir karakter modeli
  ekleyeceğin zaman sadece `constants.ts` içindeki `MODEL_PATH`'i
  değiştirmen yeterli — geri kalan her şey asset-agnostic yazıldı.
- `src/hooks/useToonGLTF.ts` — herhangi bir GLTF sahnesini otomatik olarak
  toon materyale çevirip inverted-hull outline ekleyen genel amaçlı hook
  (skinned mesh'ler dahil, animasyon sırasında outline de birlikte deforme
  olur).
- `src/components/CharacterModel.tsx` — hareket durumuna göre
  idle (`Survey`) ↔ walk (`Walk`) klipleri arasında yumuşak crossfade yapar.
  `Character.tsx` artık capsule yerine bu bileşeni render ediyor; hareket/
  fizik mantığı (spherical gravity, jump vb.) hiç değişmedi.

**Not:** Model başlangıçta yanlış yöne bakıyor gibi görünürse
`constants.ts` içindeki `MODEL_ROTATION_OFFSET`'i `0` ile `Math.PI` arasında
değiştir — bu, GLTF export'larında sık karşılaşılan bir "forward axis"
uyuşmazlığı, kod hatası değil.

Birden fazla NPC için aynı modeli kullanmak istersen, `useToonGLTF.ts`
içindeki yorumdaki uyarıyı oku: sahneyi olduğu gibi paylaşmak yerine
`three-stdlib`'in `SkeletonUtils.clone()` fonksiyonunu kullanman gerekir.
