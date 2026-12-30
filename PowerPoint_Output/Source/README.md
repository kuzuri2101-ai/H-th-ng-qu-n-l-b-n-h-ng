# Source files

- `build_presentation.ps1` builds the editable 16:9 presentation using the installed WPS/PowerPoint-compatible COM automation interface.
- `normalize_deck.py` fixes native DrawingML line breaks and restores intended text-box heights after saving.
- `make_previews.py` creates per-slide previews, the 2 × 2 contact sheet and a four-page PDF from exported slide PNGs.

## Rebuild

From the project root in Windows PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\PowerPoint_Output\Source\build_presentation.ps1
```

Python with Pillow and an installed WPS/PowerPoint-compatible presentation application are required. Slide text and diagrams are native editable PowerPoint elements.

