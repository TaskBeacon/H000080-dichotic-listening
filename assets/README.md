# Audio Assets

`source/*.wav` contains six generated adult-male CV tokens (`ba`, `da`, `ga`, `pa`, `ta`, `ka`). `pairs/*.wav` contains the 36 fixed-duration stereo pair assets used by the task. In every pair filename, the first syllable is isolated to the left channel and the second to the right channel.

The assets are generated with the locally installed adult male `Microsoft David Desktop` voice, trimmed and level-normalized, fitted within 360 ms, padded to exactly 400 ms, and stored as 44.1 kHz 16-bit PCM WAV. This reconstructs the acoustic structure documented by Westerhausen et al. (2008) without claiming access to the original Norwegian recordings.

Regenerate from the task root with:

```powershell
python assets/generate_dichotic_audio.py
```

`audio_manifest.csv` records the channel mapping, duration, format, and SHA-256 digest of every stereo asset. Human sessions require calibrated headphones; the digital amplitude does not itself guarantee a laboratory SPL.
