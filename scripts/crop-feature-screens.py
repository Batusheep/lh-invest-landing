"""Crop selected interface details for concept 02; coordinates are CSS pixels."""
from pathlib import Path
import tempfile
from PIL import Image

folder = Path(__file__).resolve().parents[1] / 'concepts/02-new-concept/assets/platform'
source_folder = Path(tempfile.gettempdir()) / 'dinamika-feature-captures'
crops = {
    'onb-mp-kind': ('profile-kind', (436, 389, 844, 567)),
    'inv-catalog': ('catalog', (280, 438, 920, 716)),
    'inv-ledger': ('operations', (298, 377, 1215, 776)),
    'inv-documents': ('documents', (280, 165, 940, 452)),
    'op-audit': ('audit', (880, 189, 1480, 450)),
}
for source, (name, box) in crops.items():
    with Image.open(source_folder / (source + '-full.png')) as image:
        image.crop(tuple(round(n * 2) for n in box)).save(folder / (name + '.webp'), quality=94)
