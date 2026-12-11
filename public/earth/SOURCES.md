# Earth texture sources

Processed (resized, re-compressed, derived) from the example images shipped in the MIT-licensed npm package
`three-globe@2.45.7` (`example/img/earth-blue-marble.jpg`, `earth-night.jpg`, `earth-topology.png`, `earth-water.png`,
`example/clouds/clouds.png`). The package's code is MIT; it carries NO written statement about the image files.

Believed origin (NOT verified from a primary source): NASA Visible Earth, "Blue Marble" (day, bathymetry), "Earth at Night"
(night lights) and a NASA/USGS-style elevation map. NASA imagery is generally public domain, and NASA asks for credit
("Image courtesy of NASA Visible Earth / NASA Earth Observatory"). The sandbox used to build this could not reach nasa.gov,
so the originals were not re-downloaded. **Before launch, confirm the exact source and licence, or replace the files with
originals from https://visibleearth.nasa.gov (same filenames, same projection: equirectangular).**

| File | Derived from | Notes |
|---|---|---|
| earth-day-2048.jpg / -1024.jpg | Blue Marble (4096x2048) | desktop / mobile |
| earth-lights-2048.jpg / -1024.jpg | Earth at Night (4096x2048) | grayscale city-light mask, extracted from the red channel high-pass |
| earth-relief-1024.jpg | elevation + water map | R = elevation (bump), G = water mask (specular) |
| earth-clouds-1024.jpg | clouds.png (4096x2048) | grayscale cloud density |
