# 0.1.3 — Download and version notice

- Download in header directly after the WoT mod; single ZIP link, manifest/version/link coherent.
- Tested numerical comparison (older, current, newer, padded), legacy and invalid version, extension version handshake, and ZIP integrity. JavaScript parses.
- Existing invitation sender and worker identical to 0.1.2; live invite functionality confirmed by user on 0.1.2. No new invitation sent during this update.
- Unpacked extensions do not self-install updates. Replace files in the existing folder, reload extension, then reload SOLX. No extra permissions.
