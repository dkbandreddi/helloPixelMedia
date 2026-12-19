Header logo, WebM (Chromium/Firefox): `hpm-animated-logo.master-480.webm` is the original 480x254, 30 fps, VP9+alpha master (1,127,438 B, 29.75 s).
The production file `public/brand/hpm-animated-logo-240.webm` was made from it:
ffmpeg -c:v libvpx-vp9 -i master.webm -an -vf "scale=240:-2:flags=lanczos,fps=20" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 48 -row-mt 1 -deadline good -cpu-used 1 -auto-alt-ref 0 out.webm
(The decoder flag `-c:v libvpx-vp9` before `-i` is required to keep the alpha channel.) Safari/iOS still use `public/brand/hpm-animated-logo.mov` (HEVC alpha, 351 KB).
